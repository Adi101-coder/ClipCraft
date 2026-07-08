"""Import source videos from a URL (YouTube etc.) via yt-dlp.

Capability-detected like transcription: if yt-dlp isn't importable, `is_available()`
returns False and the URL-import feature is simply disabled instead of erroring.
Downloads run as a subprocess so we can stream real progress from stdout.
"""
from __future__ import annotations

import asyncio
import re
import sys
from pathlib import Path
from typing import Awaitable, Callable

from .config import get_settings

try:  # pragma: no cover - import guard
    import yt_dlp  # noqa: F401

    _IMPORT_OK = True
except Exception:  # noqa: BLE001
    _IMPORT_OK = False


class YtdlError(RuntimeError):
    pass


ProgressCallback = Callable[[float], Awaitable[None]]

# Prefer an MP4 video + M4A audio (cleanly muxes into MP4); fall back to any
# progressive MP4, then anything. Capped at 1080p to keep downloads reasonable.
_FORMAT = (
    "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/"
    "b[ext=mp4][height<=1080]/b[ext=mp4]/b[height<=1080]/b"
)

_PROGRESS_RE = re.compile(r"\[download\]\s+([0-9.]+)%")


def is_available() -> bool:
    return _IMPORT_OK and get_settings().url_import_enabled


# Strips a leading "[youtube] VIDEOID:" (or similar) extractor prefix.
_EXTRACTOR_PREFIX_RE = re.compile(r"^\[[^\]]+\]\s*[\w-]+:\s*")


def _friendly(msg: str) -> str:
    low = msg.lower()
    if "not a bot" in low or "sign in to confirm" in low:
        return (
            "YouTube is temporarily rate-limiting downloads from this server. "
            "Please try again in a little while."
        )
    if "age" in low and "restrict" in low:
        return "This video is age-restricted and can't be downloaded without signing in."
    if "copyright" in low or "blocked it" in low:
        return "This video is blocked (likely copyright) and can't be downloaded."
    if any(s in low for s in ("video unavailable", "private video", "not available", "removed")):
        return (
            "This video isn't available to download — it may be private, "
            "age-restricted, region-locked, or removed. Try a different public video."
        )
    if "unsupported url" in low or "is not a valid url" in low:
        return "That doesn't look like a valid YouTube link."
    return msg


def _clean_error(raw: bytes) -> str:
    text = raw.decode(errors="ignore").strip()
    err_line = ""
    for line in reversed(text.splitlines()):
        if "ERROR" in line:
            err_line = line.split("ERROR:", 1)[-1].strip()
            break
    if not err_line:
        err_line = text.splitlines()[-1].strip() if text else "Download failed."
    err_line = _EXTRACTOR_PREFIX_RE.sub("", err_line).strip()
    return _friendly(err_line)[:300]


async def _get_title(url: str) -> str:
    proc = await asyncio.create_subprocess_exec(
        sys.executable, "-m", "yt_dlp",
        "--no-playlist", "--skip-download", "--no-warnings",
        "--print", "%(title)s",
        url,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    out, err = await proc.communicate()
    if proc.returncode != 0:
        raise YtdlError(_clean_error(err))
    lines = out.decode(errors="ignore").strip().splitlines()
    return (lines[0].strip() if lines else "") or "Imported video"


async def fetch(
    url: str,
    dest_base: Path,
    on_progress: ProgressCallback | None = None,
) -> tuple[Path, str]:
    """Download `url` to `<dest_base>.mp4`, returning (path, title).

    Streams download progress as a 0..1 fraction to `on_progress`.
    """
    settings = get_settings()
    title = await _get_title(url)

    args = [
        sys.executable, "-m", "yt_dlp",
        "--no-playlist", "--newline", "--no-warnings", "--no-part",
        "-f", _FORMAT,
        "--merge-output-format", "mp4",
        "--max-filesize", f"{settings.max_upload_mb}M",
        "-o", f"{dest_base}.%(ext)s",
        url,
    ]
    proc = await asyncio.create_subprocess_exec(
        *args,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    assert proc.stdout is not None
    while True:
        line = await proc.stdout.readline()
        if not line:
            break
        match = _PROGRESS_RE.search(line.decode(errors="ignore"))
        if match and on_progress:
            try:
                await on_progress(min(1.0, float(match.group(1)) / 100.0))
            except ValueError:
                pass

    _, err = await proc.communicate()
    if proc.returncode != 0:
        raise YtdlError(_clean_error(err))

    parent, stem = dest_base.parent, dest_base.name
    mp4 = parent / f"{stem}.mp4"
    if mp4.exists():
        return mp4, title
    candidates = sorted(parent.glob(f"{stem}.*"))
    if candidates:
        return candidates[0], title
    raise YtdlError("Download completed but produced no output file.")
