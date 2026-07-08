"""Pydantic response/request schemas and shared enums."""
from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field


class Phase(str, Enum):
    QUEUED = "queued"
    DOWNLOADING = "downloading"
    EXTRACTING = "extracting"
    TRANSCRIBING = "transcribing"
    GENERATING = "generating"
    COMPLETE = "complete"
    FAILED = "failed"


class Orientation(str, Enum):
    PORTRAIT = "portrait"    # 9:16 (1080x1920)
    LANDSCAPE = "landscape"  # 16:9 (1920x1080)
    ORIGINAL = "original"    # keep source aspect ratio


class ClipInfo(BaseModel):
    id: str
    index: int
    filename: str
    duration: float = Field(description="Clip length in seconds")
    start: float = Field(description="Start offset in the source, seconds")
    end: float = Field(description="End offset in the source, seconds")
    size_bytes: int
    download_url: str
    stream_url: str
    thumb_url: str = ""
    has_captions: bool = False


class JobStatus(BaseModel):
    job_id: str
    phase: Phase
    progress: int = Field(ge=0, le=100)
    status_text: str
    source_name: str
    source_duration: float | None = None
    clip_length: int
    orientation: Orientation = Orientation.PORTRAIT
    captions: bool = False
    clips: list[ClipInfo] = []
    error: str | None = None


class UploadResponse(BaseModel):
    job_id: str
    phase: Phase
    status_text: str


class ImportUrlRequest(BaseModel):
    url: str = Field(min_length=1, description="Video URL to import (e.g. YouTube)")
    clip_length: int = 30
    orientation: Orientation = Orientation.PORTRAIT
    captions: bool = False
