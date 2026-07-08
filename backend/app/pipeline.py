"""The core processing pipeline.

Two paths:
  * fast path  — orientation=original & no captions -> lossless stream-copy segmenting
  * transform  — orientation change and/or burned captions -> per-clip re-encode

Every state change is persisted to the job store and pushed to WebSocket clients.
"""
from __future__ import annotations

from pathlib import Path

from . import ffmpeg, subtitles, transcribe, ytdl
from .config import get_settings
from .schemas import ClipInfo, Orientation, Phase
from .store import Job, store
from .ws import manager


async def _publish(job: Job, phase: Phase, progress: int, status_text: str) -> None:
    job.phase = phase
    job.progress = max(0, min(100, progress))
    job.status_text = status_text
    await manager.broadcast(job.job_id, job.to_status().model_dump(mode="json"))


def _clip_urls(job_id: str, clip_id: str) -> tuple[str, str, str]:
    base = f"/api/jobs/{job_id}/clips/{clip_id}"
    return f"{base}/download", f"{base}/stream", f"{base}/thumb"


async def process_job(job_id: str) -> None:
    job = store.get(job_id)
    if job is None:
        return

    settings = get_settings()
    output_dir = settings.clips_dir / job_id

    want_captions = job.captions and transcribe.is_available()
    needs_transform = job.orientation != Orientation.ORIGINAL or want_captions

    try:
        # --- Phase 0: download from URL (if this is a URL import) ---
        if job.source_url and job.source_path is None:
            await _publish(job, Phase.DOWNLOADING, 0, "Fetching video…")

            async def on_download(fraction: float) -> None:
                await _publish(job, Phase.DOWNLOADING, int(fraction * 100), "Downloading video…")

            dest_base = settings.uploads_dir / job_id
            path, title = await ytdl.fetch(job.source_url, dest_base, on_download)
            job.source_path = path
            job.source_name = title
            await _publish(job, Phase.DOWNLOADING, 100, "Download complete")

        if job.source_path is None:
            raise ffmpeg.FFmpegError("No source video available for this job.")

        # --- Phase 1: extract / probe ---
        await _publish(job, Phase.EXTRACTING, 5, "Analyzing video…")
        duration = await ffmpeg.probe_duration(job.source_path)
        job.source_duration = duration
        await _publish(job, Phase.EXTRACTING, 30, "Preparing frames…")

        # --- Optional Phase 2: transcribe ---
        segments: list[transcribe.Segment] = []
        if want_captions:
            await _publish(job, Phase.TRANSCRIBING, 0, "Transcribing audio…")
            segments = await transcribe.transcribe(job.source_path)
            await _publish(job, Phase.TRANSCRIBING, 100, "Captions ready")

        # --- Phase 3: generate clips ---
        await _publish(job, Phase.GENERATING, 0, "Splitting into clips…")

        if not needs_transform:
            job.clips = await _generate_copy(job, output_dir, duration)
        else:
            job.clips = await _generate_transform(job, output_dir, duration, segments)

        await _publish(job, Phase.COMPLETE, 100, f"{len(job.clips)} clips ready")

    except ytdl.YtdlError as exc:
        job.error = str(exc)
        await _publish(job, Phase.FAILED, job.progress, "Download failed")
    except ffmpeg.FFmpegError as exc:
        job.error = str(exc)
        await _publish(job, Phase.FAILED, job.progress, "Processing failed")
    except Exception as exc:  # noqa: BLE001
        job.error = f"Unexpected error: {exc}"
        await _publish(job, Phase.FAILED, job.progress, "Processing failed")


def _clip_has_captions(segments: list[transcribe.Segment], start: float, end: float) -> bool:
    """True if any non-empty transcript segment overlaps [start, end)."""
    return any(
        s.text.strip() and not (s.end <= start or s.start >= end) for s in segments
    )


async def _clips_from_paths(
    job: Job,
    clip_paths: list[Path],
    segments: list[transcribe.Segment],
) -> list[ClipInfo]:
    """Build ClipInfo records from produced files, probing each for real length.

    Cutting is keyframe-accurate but never perfectly exact, so we probe each
    output file rather than trusting the requested clip length.
    """
    clips: list[ClipInfo] = []
    cursor = 0.0
    for i, path in enumerate(clip_paths):
        try:
            clip_duration = await ffmpeg.probe_duration(path)
        except ffmpeg.FFmpegError:
            clip_duration = 0.0
        start, end = cursor, cursor + clip_duration
        clip_id = f"clip-{i + 1}"
        download_url, stream_url, thumb_url = _clip_urls(job.job_id, clip_id)
        # Best-effort poster frame from the start of the clip.
        await ffmpeg.extract_thumbnail(path, path.with_suffix(".jpg"))
        clips.append(
            ClipInfo(
                id=clip_id,
                index=i + 1,
                filename=path.name,
                duration=round(clip_duration, 2),
                start=round(start, 2),
                end=round(end, 2),
                size_bytes=path.stat().st_size,
                download_url=download_url,
                stream_url=stream_url,
                thumb_url=thumb_url,
                has_captions=_clip_has_captions(segments, start, end),
            )
        )
        cursor = end
    return clips


async def _generate_copy(job: Job, output_dir: Path, duration: float) -> list[ClipInfo]:
    """Fast path: lossless stream-copy segmenting (no reframe, no captions)."""
    async def on_progress(fraction: float) -> None:
        await _publish(job, Phase.GENERATING, int(fraction * 100), "Splitting into clips…")

    clip_paths = await ffmpeg.segment_video(
        input_path=job.source_path,
        output_dir=output_dir,
        clip_length=job.clip_length,
        duration=duration,
        on_progress=on_progress,
    )
    return await _clips_from_paths(job, clip_paths, segments=[])


async def _generate_transform(
    job: Job,
    output_dir: Path,
    duration: float,
    segments: list[transcribe.Segment],
) -> list[ClipInfo]:
    """Transform path: single-pass re-encode with orientation and/or captions."""
    output_dir.mkdir(parents=True, exist_ok=True)

    srt_name: str | None = None
    if segments:
        srt_path = output_dir / "captions.srt"
        if subtitles.write_full_srt(segments, srt_path):
            srt_name = srt_path.name

    async def on_progress(fraction: float) -> None:
        await _publish(job, Phase.GENERATING, int(fraction * 100), "Rendering clips…")

    clip_paths = await ffmpeg.segment_reencode(
        input_path=job.source_path,
        output_dir=output_dir,
        clip_length=job.clip_length,
        duration=duration,
        orientation=job.orientation.value,
        srt_name=srt_name,
        on_progress=on_progress,
    )
    return await _clips_from_paths(job, clip_paths, segments if srt_name else [])
