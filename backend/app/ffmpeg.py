"""Thin async wrappers around ffprobe / ffmpeg.

Uses stream-copy segmenting so splitting a long video is fast and lossless.
Progress is parsed from ffmpeg's `-progress pipe:1` machine-readable output.
"""
from __future__ import annotations

import asyncio
import logging
import shutil
from pathlib import Path
from typing import AsyncIterator, Awaitable, Callable

from .config import get_settings

logger = logging.getLogger("clipcraft")


class FFmpegError(RuntimeError):
    pass


def ensure_available() -> None:
    """Raise if ffmpeg/ffprobe binaries can't be found — fail loud at startup."""
    settings = get_settings()
    for name, binary in (("ffmpeg", settings.ffmpeg_bin), ("ffprobe", settings.ffprobe_bin)):
        if shutil.which(binary) is None and not Path(binary).exists():
            raise FFmpegError(
                f"'{name}' binary not found (looked for '{binary}'). "
                f"Install FFmpeg and/or set {name.upper()}_BIN in your .env."
            )


async def probe_duration(input_path: Path) -> float:
    """Return the source video duration in seconds."""
    settings = get_settings()
    proc = await asyncio.create_subprocess_exec(
        settings.ffprobe_bin,
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(input_path),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    stdout, stderr = await proc.communicate()
    if proc.returncode != 0:
        raise FFmpegError(f"ffprobe failed: {stderr.decode(errors='ignore').strip()}")
    try:
        return float(stdout.decode().strip())
    except ValueError as exc:  # pragma: no cover - defensive
        raise FFmpegError("Could not parse video duration") from exc


ProgressCallback = Callable[[float], Awaitable[None]]


async def extract_thumbnail(input_path: Path, out_path: Path, at: float = 0.0) -> bool:
    """Grab a single frame at `at` seconds as a JPEG poster. Best-effort."""
    settings = get_settings()
    args = [
        settings.ffmpeg_bin, "-hide_banner", "-loglevel", "error", "-y",
        "-ss", f"{at:.2f}", "-i", str(input_path),
        "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "4",
        str(out_path),
    ]
    try:
        proc = await asyncio.create_subprocess_exec(
            *args,
            stdout=asyncio.subprocess.DEVNULL,
            stderr=asyncio.subprocess.DEVNULL,
        )
        await proc.communicate()
        return proc.returncode == 0 and out_path.exists()
    except Exception:  # noqa: BLE001 - thumbnails are non-critical
        return False


async def probe_dimensions(input_path: Path) -> tuple[int, int]:
    """Return the source video's (width, height) in pixels."""
    settings = get_settings()
    proc = await asyncio.create_subprocess_exec(
        settings.ffprobe_bin,
        "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=width,height",
        "-of", "csv=s=x:p=0",
        str(input_path),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    stdout, stderr = await proc.communicate()
    if proc.returncode != 0:
        raise FFmpegError(f"ffprobe failed: {stderr.decode(errors='ignore').strip()}")
    try:
        w, h = stdout.decode().strip().split("x")[:2]
        return int(w), int(h)
    except ValueError as exc:  # pragma: no cover - defensive
        raise FFmpegError("Could not parse video dimensions") from exc


# --- Hardware acceleration detection -------------------------------------
# The only place hardware helps is when the whole pipeline (decode -> scale ->
# encode) stays on the GPU; a GPU encode fed by a CPU scale is no faster (the
# scale dominates). We currently implement a full GPU pipeline for Intel Quick
# Sync (QSV) only, and fall back to software libx264 everywhere else.
_qsv_ok: bool = False


async def _test_qsv() -> bool:
    """Prove the QSV H.264 encoder actually initializes on this machine."""
    settings = get_settings()
    args = [
        settings.ffmpeg_bin, "-hide_banner", "-loglevel", "error",
        "-f", "lavfi", "-i", "color=c=black:s=256x256:d=0.3:r=15",
        "-c:v", "h264_qsv", "-preset", "veryfast", "-forced_idr", "1",
        "-frames:v", "5", "-f", "null", "-",
    ]
    try:
        proc = await asyncio.create_subprocess_exec(
            *args,
            stdout=asyncio.subprocess.DEVNULL,
            stderr=asyncio.subprocess.DEVNULL,
        )
        await proc.communicate()
        return proc.returncode == 0
    except Exception:  # noqa: BLE001 - any failure just means "not usable"
        return False


async def detect_encoder() -> str:
    """Detect GPU acceleration; cache and return the pipeline name in use."""
    global _qsv_ok
    _qsv_ok = await _test_qsv()
    return video_encoder_name()


def video_encoder_name() -> str:
    return "h264_qsv" if _qsv_ok else "libx264"


async def segment_video(
    input_path: Path,
    output_dir: Path,
    clip_length: int,
    duration: float,
    on_progress: ProgressCallback | None = None,
) -> list[Path]:
    """Split `input_path` into `clip_length`-second clips inside `output_dir`.

    Calls `on_progress(fraction)` with 0..1 as ffmpeg advances.
    Returns the produced clip paths, sorted by index.
    """
    settings = get_settings()
    output_dir.mkdir(parents=True, exist_ok=True)
    pattern = str(output_dir / "clip_%03d.mp4")

    proc = await asyncio.create_subprocess_exec(
        settings.ffmpeg_bin,
        "-hide_banner",
        "-y",
        "-i", str(input_path),
        "-c", "copy",
        # Only carry video + (optional) audio into MP4 segments. Subtitle and
        # data streams (e.g. subrip) aren't valid in MP4 and would abort the mux.
        "-map", "0:v",
        "-map", "0:a?",
        "-sn",
        "-dn",
        "-f", "segment",
        "-segment_time", str(clip_length),
        "-reset_timestamps", "1",
        "-progress", "pipe:1",
        "-nostats",
        pattern,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )

    assert proc.stdout is not None
    async for out_time_us in _read_progress(proc.stdout):
        if on_progress and duration > 0:
            fraction = min(1.0, (out_time_us / 1_000_000) / duration)
            await on_progress(fraction)

    _, stderr = await proc.communicate()
    if proc.returncode != 0:
        raise FFmpegError(f"ffmpeg failed: {stderr.decode(errors='ignore').strip()[-500:]}")

    if on_progress:
        await on_progress(1.0)

    return sorted(output_dir.glob("clip_*.mp4"))


# Standard short-form targets. Output is *clamped* to these — we never upscale
# past the source, since upscaling adds no real detail (just cost and file size).
_TARGETS: dict[str, tuple[int, int]] = {
    "portrait": (1080, 1920),
    "landscape": (1920, 1080),
}

# ASS style for burned-in captions: bottom-centered, white text, soft box.
_SUBTITLE_STYLE = (
    "FontName=Arial,FontSize=18,Bold=1,PrimaryColour=&H00FFFFFF,"
    "OutlineColour=&H90000000,BorderStyle=3,Outline=2,Shadow=0,"
    "Alignment=2,MarginV=70"
)


class _Reframe:
    """Center-crop-to-fill geometry for an orientation change, clamped to never
    upscale beyond the source crop."""

    __slots__ = ("cw", "ch", "cx", "cy", "ow", "oh")

    def __init__(self, src_w: int, src_h: int, target_w: int, target_h: int) -> None:
        target_ar = target_w / target_h
        src_ar = src_w / src_h
        if src_ar > target_ar:  # source too wide -> crop width
            ch = src_h
            cw = round(src_h * target_ar)
        else:  # source too tall -> crop height
            cw = src_w
            ch = round(src_w / target_ar)
        cw -= cw % 2
        ch -= ch % 2
        scale = min(1.0, target_w / cw)  # <=1: downscale only, never upscale
        ow = round(cw * scale)
        oh = round(ch * scale)
        self.cw, self.ch = cw, ch
        self.cx, self.cy = (src_w - cw) // 2, (src_h - ch) // 2
        self.ow, self.oh = ow - ow % 2, oh - oh % 2

    @property
    def needs_scale(self) -> bool:
        return (self.ow, self.oh) != (self.cw, self.ch)


def _segment_tail(clip_length: int) -> list[str]:
    return [
        "-c:a", "aac",
        # Drop subtitle/data streams — they can't mux into MP4.
        "-sn", "-dn",
        # Force a keyframe at every boundary so clip lengths are exact.
        "-force_key_frames", f"expr:gte(t,n_forced*{clip_length})",
        "-f", "segment",
        "-segment_time", str(clip_length),
        "-reset_timestamps", "1",
        "-progress", "pipe:1",
        "-nostats",
        "clip_%03d.mp4",
    ]


def _qsv_args(input_path: Path, rf: _Reframe, clip_length: int) -> list[str]:
    """Full GPU pipeline: hardware decode -> vpp_qsv crop+scale -> QSV encode."""
    settings = get_settings()
    vf = f"vpp_qsv=cw={rf.cw}:ch={rf.ch}:cx={rf.cx}:cy={rf.cy}:w={rf.ow}:h={rf.oh}"
    return [
        settings.ffmpeg_bin, "-hide_banner", "-y",
        "-hwaccel", "qsv", "-hwaccel_output_format", "qsv",
        "-i", str(input_path.resolve()),
        "-vf", vf,
        "-c:v", "h264_qsv", "-preset", "veryfast", "-forced_idr", "1",
        *_segment_tail(clip_length),
    ]


def _software_args(
    input_path: Path, rf: _Reframe | None, srt_name: str | None, clip_length: int
) -> list[str]:
    """Software pipeline: libx264 with optional crop/scale reframe + captions."""
    settings = get_settings()
    filters: list[str] = []
    if rf is not None:
        filters.append(f"crop={rf.cw}:{rf.ch}:{rf.cx}:{rf.cy}")
        if rf.needs_scale:
            filters.append(f"scale={rf.ow}:{rf.oh}")
    if srt_name:
        filters.append(f"subtitles={srt_name}:force_style='{_SUBTITLE_STYLE}'")

    args = [settings.ffmpeg_bin, "-hide_banner", "-y", "-i", str(input_path.resolve())]
    if filters:
        args += ["-vf", ",".join(filters)]
    args += [
        "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p",
        *_segment_tail(clip_length),
    ]
    return args


async def _run_segment(
    args: list[str],
    output_dir: Path,
    duration: float,
    on_progress: ProgressCallback | None,
) -> tuple[int, str]:
    """Run a segmenting ffmpeg command, streaming progress. Returns (rc, stderr)."""
    proc = await asyncio.create_subprocess_exec(
        *args,
        cwd=str(output_dir),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    assert proc.stdout is not None
    async for out_time_us in _read_progress(proc.stdout):
        if on_progress and duration > 0:
            await on_progress(min(1.0, (out_time_us / 1_000_000) / duration))

    _, stderr = await proc.communicate()
    if proc.returncode == 0 and on_progress:
        await on_progress(1.0)
    return proc.returncode, stderr.decode(errors="ignore").strip()[-500:]


async def segment_reencode(
    input_path: Path,
    output_dir: Path,
    clip_length: int,
    duration: float,
    orientation: str,
    srt_name: str | None = None,
    on_progress: ProgressCallback | None = None,
) -> list[Path]:
    """Re-encode + split the whole video into clips in a *single* ffmpeg pass.

    Picks a full GPU pipeline (QSV) when available and no captions are needed,
    otherwise software libx264. Either way the reframe never upscales past the
    source. Runs with cwd=output_dir so the subtitles filter can reference the
    .srt by bare filename (avoids Windows path-escaping pain in libavfilter).
    """
    output_dir.mkdir(parents=True, exist_ok=True)

    rf: _Reframe | None = None
    if orientation in _TARGETS:
        src_w, src_h = await probe_dimensions(input_path)
        rf = _Reframe(src_w, src_h, *_TARGETS[orientation])

    # GPU pipeline only helps when the whole chain stays on-device; the software
    # subtitles filter would force a round-trip, so captions use the CPU path.
    use_qsv = _qsv_ok and rf is not None and srt_name is None

    if use_qsv:
        rc, err = await _run_segment(
            _qsv_args(input_path, rf, clip_length), output_dir, duration, on_progress
        )
        if rc == 0:
            return sorted(output_dir.glob("clip_*.mp4"))
        for stale in output_dir.glob("clip_*.mp4"):
            stale.unlink(missing_ok=True)
        logger.warning("QSV pipeline failed (rc=%s), falling back to libx264: %s", rc, err)

    rc, err = await _run_segment(
        _software_args(input_path, rf, srt_name, clip_length), output_dir, duration, on_progress
    )
    if rc != 0:
        raise FFmpegError(f"ffmpeg render failed: {err}")
    return sorted(output_dir.glob("clip_*.mp4"))


async def _read_progress(stream: asyncio.StreamReader) -> AsyncIterator[int]:
    """Yield `out_time_us` values from ffmpeg's -progress stream."""
    while True:
        line = await stream.readline()
        if not line:
            break
        text = line.decode(errors="ignore").strip()
        if text.startswith("out_time_us=") or text.startswith("out_time_ms="):
            _, _, value = text.partition("=")
            try:
                raw = int(value)
            except ValueError:
                continue
            # out_time_ms is actually microseconds in older builds; normalize both.
            yield raw if text.startswith("out_time_us=") else raw
