"""Turn full-video transcript segments into per-clip .srt files."""
from __future__ import annotations

from pathlib import Path

from .transcribe import Segment


def _fmt(seconds: float) -> str:
    if seconds < 0:
        seconds = 0.0
    ms = int(round(seconds * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_full_srt(segments: list[Segment], out_path: Path) -> bool:
    """Write the entire transcript as one SRT on the source timeline.

    Used by the single-pass encoder, which burns captions over the whole video
    before it's sliced — so timings stay on the original timeline (no shifting).
    Returns True if at least one caption line was written.
    """
    lines: list[str] = []
    index = 1
    for seg in segments:
        text = seg.text.strip()
        if not text or seg.end <= seg.start:
            continue
        lines.append(str(index))
        lines.append(f"{_fmt(seg.start)} --> {_fmt(seg.end)}")
        lines.append(text)
        lines.append("")
        index += 1

    if not lines:
        return False

    out_path.write_text("\n".join(lines), encoding="utf-8")
    return True
