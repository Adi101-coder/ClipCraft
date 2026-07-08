"""ClipCraft AI — FastAPI application entrypoint.

Single responsibility service: accept a long video, split it into
fixed-length clips with FFmpeg, and expose the results for download.
Live progress is streamed over WebSockets.
"""
from __future__ import annotations

import asyncio
import logging
import tempfile
import uuid
import zipfile
from contextlib import asynccontextmanager
from pathlib import Path

import aiofiles
from fastapi import (
    FastAPI,
    File,
    Form,
    HTTPException,
    UploadFile,
    WebSocket,
    WebSocketDisconnect,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

from urllib.parse import urlparse

from . import ffmpeg, transcribe, ytdl
from .config import get_settings
from .pipeline import process_job
from .schemas import ImportUrlRequest, JobStatus, Orientation, Phase, UploadResponse
from .store import Job, store
from .ws import manager

logger = logging.getLogger("clipcraft")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

ALLOWED_EXTENSIONS = {".mp4", ".mov", ".avi", ".mkv"}
CHUNK_SIZE = 1024 * 1024  # 1 MB

# Restrict URL import to YouTube to keep the server-side fetch surface small.
ALLOWED_URL_HOSTS = ("youtube.com", "youtu.be", "youtube-nocookie.com")


def _is_allowed_url(url: str) -> bool:
    try:
        parsed = urlparse(url)
    except ValueError:
        return False
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return False
    host = parsed.hostname.lower()
    return any(host == h or host.endswith(f".{h}") for h in ALLOWED_URL_HOSTS)


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    settings.ensure_dirs()
    try:
        ffmpeg.ensure_available()
        logger.info("FFmpeg detected — ready to process videos.")
        encoder = await ffmpeg.detect_encoder()
        if encoder == "libx264":
            logger.info("Video encoder: libx264 (software).")
        else:
            logger.info("Video encoder: %s (hardware accelerated).", encoder)
    except ffmpeg.FFmpegError as exc:
        # Boot anyway so the API is inspectable; per-job processing will report the error.
        logger.warning("%s", exc)
    yield


app = FastAPI(title="ClipCraft AI", version="0.1.0", lifespan=lifespan)

_settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=_settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health() -> dict:
    ffmpeg_ok = True
    try:
        ffmpeg.ensure_available()
    except ffmpeg.FFmpegError:
        ffmpeg_ok = False
    return {
        "status": "ok",
        "ffmpeg": ffmpeg_ok,
        "captions": transcribe.is_available(),
        "encoder": ffmpeg.video_encoder_name(),
        "url_import": ytdl.is_available(),
    }


@app.post("/api/upload", response_model=UploadResponse)
async def upload(
    file: UploadFile = File(...),
    clip_length: int = Form(30),
    orientation: str = Form("portrait"),
    captions: bool = Form(False),
) -> UploadResponse:
    settings = get_settings()
    store.purge_expired(settings.job_ttl_seconds)

    if clip_length < 1 or clip_length > 600:
        raise HTTPException(status_code=422, detail="clip_length must be between 1 and 600 seconds.")

    try:
        orientation_enum = Orientation(orientation)
    except ValueError:
        raise HTTPException(
            status_code=422,
            detail=f"orientation must be one of: {', '.join(o.value for o in Orientation)}.",
        )

    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported format '{ext}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}.",
        )

    job_id = uuid.uuid4().hex
    dest = settings.uploads_dir / f"{job_id}{ext}"

    written = 0
    async with aiofiles.open(dest, "wb") as out:
        while chunk := await file.read(CHUNK_SIZE):
            written += len(chunk)
            if written > settings.max_upload_bytes:
                await out.close()
                dest.unlink(missing_ok=True)
                raise HTTPException(status_code=413, detail="Upload exceeds maximum allowed size.")
            await out.write(chunk)

    if written == 0:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    job = Job(
        job_id=job_id,
        source_name=file.filename or dest.name,
        source_path=dest,
        clip_length=clip_length,
        orientation=orientation_enum,
        captions=captions and transcribe.is_available(),
        phase=Phase.QUEUED,
        status_text="Queued",
    )
    store.add(job)

    # Fire-and-forget: the pipeline drives progress over the WebSocket.
    asyncio.create_task(process_job(job_id))

    return UploadResponse(job_id=job_id, phase=job.phase, status_text=job.status_text)


@app.post("/api/import-url", response_model=UploadResponse)
async def import_url(req: ImportUrlRequest) -> UploadResponse:
    settings = get_settings()
    store.purge_expired(settings.job_ttl_seconds)

    if not ytdl.is_available():
        raise HTTPException(status_code=503, detail="URL import is not available on this server.")

    if req.clip_length < 1 or req.clip_length > 600:
        raise HTTPException(status_code=422, detail="clip_length must be between 1 and 600 seconds.")

    url = req.url.strip()
    if not _is_allowed_url(url):
        raise HTTPException(
            status_code=422,
            detail="Only YouTube links are supported (youtube.com or youtu.be).",
        )

    job_id = uuid.uuid4().hex
    job = Job(
        job_id=job_id,
        source_name=url,
        source_path=None,
        source_url=url,
        clip_length=req.clip_length,
        orientation=req.orientation,
        captions=req.captions and transcribe.is_available(),
        phase=Phase.QUEUED,
        status_text="Queued",
    )
    store.add(job)

    asyncio.create_task(process_job(job_id))
    return UploadResponse(job_id=job_id, phase=job.phase, status_text=job.status_text)


@app.get("/api/jobs/{job_id}", response_model=JobStatus)
async def get_job(job_id: str) -> JobStatus:
    job = store.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    return job.to_status()


@app.get("/api/jobs/{job_id}/clips/{clip_id}/download")
async def download_clip(job_id: str, clip_id: str) -> FileResponse:
    job = store.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")

    clip = next((c for c in job.clips if c.id == clip_id), None)
    if clip is None:
        raise HTTPException(status_code=404, detail="Clip not found.")

    path = get_settings().clips_dir / job_id / clip.filename
    if not path.exists():
        raise HTTPException(status_code=410, detail="Clip file no longer available.")

    return FileResponse(path, media_type="video/mp4", filename=f"{clip.id}.mp4")


@app.get("/api/jobs/{job_id}/clips/{clip_id}/stream")
async def stream_clip(job_id: str, clip_id: str) -> FileResponse:
    """Serve a clip inline (no attachment disposition) for in-app playback.

    Starlette's FileResponse handles HTTP Range requests, so <video> seeking works.
    """
    job = store.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")

    clip = next((c for c in job.clips if c.id == clip_id), None)
    if clip is None:
        raise HTTPException(status_code=404, detail="Clip not found.")

    path = get_settings().clips_dir / job_id / clip.filename
    if not path.exists():
        raise HTTPException(status_code=410, detail="Clip file no longer available.")

    return FileResponse(path, media_type="video/mp4")


@app.get("/api/jobs/{job_id}/clips/{clip_id}/thumb")
async def clip_thumb(job_id: str, clip_id: str) -> FileResponse:
    """Serve the clip's poster frame (JPEG) for the results grid."""
    job = store.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")

    clip = next((c for c in job.clips if c.id == clip_id), None)
    if clip is None:
        raise HTTPException(status_code=404, detail="Clip not found.")

    path = (get_settings().clips_dir / job_id / clip.filename).with_suffix(".jpg")
    if not path.exists():
        raise HTTPException(status_code=404, detail="Thumbnail not available.")

    return FileResponse(path, media_type="image/jpeg")


@app.get("/api/jobs/{job_id}/download-all")
async def download_all(job_id: str) -> FileResponse:
    job = store.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    if not job.clips:
        raise HTTPException(status_code=409, detail="No clips are ready for this job yet.")

    clips_dir = get_settings().clips_dir / job_id
    tmp = tempfile.NamedTemporaryFile(prefix=f"clipcraft_{job_id}_", suffix=".zip", delete=False)
    tmp.close()

    with zipfile.ZipFile(tmp.name, "w", zipfile.ZIP_STORED) as archive:
        for clip in job.clips:
            path = clips_dir / clip.filename
            if path.exists():
                archive.write(path, arcname=f"{clip.id}.mp4")

    def _cleanup(p: str = tmp.name) -> None:
        Path(p).unlink(missing_ok=True)

    return FileResponse(
        tmp.name,
        media_type="application/zip",
        filename=f"clipcraft-{job_id}.zip",
        background=BackgroundTask(_cleanup),
    )


@app.delete("/api/jobs/{job_id}")
async def delete_job(job_id: str) -> dict:
    job = store.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")

    settings = get_settings()
    if job.source_path is not None:
        job.source_path.unlink(missing_ok=True)
    clips_dir = settings.clips_dir / job_id
    if clips_dir.exists():
        for f in clips_dir.glob("*"):
            f.unlink(missing_ok=True)
        clips_dir.rmdir()

    store.remove(job_id)
    return {"deleted": job_id}


@app.websocket("/ws/jobs/{job_id}")
async def job_updates(websocket: WebSocket, job_id: str) -> None:
    await manager.connect(job_id, websocket)
    try:
        job = store.get(job_id)
        if job is not None:
            await websocket.send_json(job.to_status().model_dump(mode="json"))
        # Keep the socket open; updates are pushed by the pipeline.
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        await manager.disconnect(job_id, websocket)
