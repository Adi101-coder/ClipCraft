"""In-memory job store.

Kept behind a tiny interface so it can be swapped for Redis/PostgreSQL
(via Celery result backend) without touching the routes or pipeline.
"""
from __future__ import annotations

import time
from dataclasses import dataclass, field
from pathlib import Path

from .schemas import ClipInfo, JobStatus, Orientation, Phase


@dataclass
class Job:
    job_id: str
    source_name: str
    source_path: Path | None
    clip_length: int
    source_url: str | None = None
    orientation: Orientation = Orientation.PORTRAIT
    captions: bool = False
    phase: Phase = Phase.QUEUED
    progress: int = 0
    status_text: str = "Queued"
    source_duration: float | None = None
    clips: list[ClipInfo] = field(default_factory=list)
    error: str | None = None
    created_at: float = field(default_factory=time.time)

    def to_status(self) -> JobStatus:
        return JobStatus(
            job_id=self.job_id,
            phase=self.phase,
            progress=self.progress,
            status_text=self.status_text,
            source_name=self.source_name,
            source_duration=self.source_duration,
            clip_length=self.clip_length,
            orientation=self.orientation,
            captions=self.captions,
            clips=self.clips,
            error=self.error,
        )


class JobStore:
    def __init__(self) -> None:
        self._jobs: dict[str, Job] = {}

    def add(self, job: Job) -> None:
        self._jobs[job.job_id] = job

    def get(self, job_id: str) -> Job | None:
        return self._jobs.get(job_id)

    def remove(self, job_id: str) -> None:
        self._jobs.pop(job_id, None)

    def purge_expired(self, ttl_seconds: int) -> None:
        now = time.time()
        expired = [
            jid
            for jid, job in self._jobs.items()
            if now - job.created_at > ttl_seconds
            and job.phase in (Phase.COMPLETE, Phase.FAILED)
        ]
        for jid in expired:
            self._jobs.pop(jid, None)


store = JobStore()
