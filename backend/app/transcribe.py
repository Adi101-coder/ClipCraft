"""AI transcription via faster-whisper.

The model is heavy to load, so it's created once, lazily, and reused.
Everything here is capability-detected: if faster-whisper (or its model)
isn't available, `is_available()` returns False and the rest of the app
simply skips captions instead of failing.
"""
from __future__ import annotations

import asyncio
from dataclasses import dataclass
from pathlib import Path

from .config import get_settings

try:  # pragma: no cover - import guard
    from faster_whisper import WhisperModel

    _IMPORT_OK = True
except Exception:  # noqa: BLE001
    WhisperModel = None  # type: ignore[assignment]
    _IMPORT_OK = False

_model: "WhisperModel | None" = None
_model_lock = asyncio.Lock()


@dataclass
class Segment:
    start: float
    end: float
    text: str


def is_available() -> bool:
    return _IMPORT_OK and get_settings().captions_enabled


async def _get_model() -> "WhisperModel":
    global _model
    async with _model_lock:
        if _model is None:
            settings = get_settings()
            # Loading blocks; keep the event loop responsive.
            _model = await asyncio.to_thread(
                WhisperModel,
                settings.whisper_model,
                device="cpu",
                compute_type=settings.whisper_compute_type,
            )
        return _model


def _run_transcription(model: "WhisperModel", path: str) -> list[Segment]:
    segments, _info = model.transcribe(path, vad_filter=True, beam_size=1)
    return [Segment(start=s.start, end=s.end, text=s.text.strip()) for s in segments]


async def transcribe(input_path: Path) -> list[Segment]:
    """Return timed transcript segments for the full source video."""
    if not is_available():
        return []
    model = await _get_model()
    return await asyncio.to_thread(_run_transcription, model, str(input_path))
