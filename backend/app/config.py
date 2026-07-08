"""Application configuration, loaded from environment / .env."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    storage_dir: Path = Path("./storage")
    ffmpeg_bin: str = "ffmpeg"
    ffprobe_bin: str = "ffprobe"
    cors_origins: str = "http://localhost:5173,http://localhost:5174"
    max_upload_mb: int = 10240
    job_ttl_seconds: int = 3600

    # Captions / transcription
    whisper_model: str = "tiny"          # tiny | base | small | medium | large-v3
    whisper_compute_type: str = "int8"   # int8 is fast + light on CPU
    captions_enabled: bool = True        # master switch for the feature

    # URL import (yt-dlp)
    url_import_enabled: bool = True      # master switch for importing from a URL

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024

    @property
    def uploads_dir(self) -> Path:
        return self.storage_dir / "uploads"

    @property
    def clips_dir(self) -> Path:
        return self.storage_dir / "clips"

    def ensure_dirs(self) -> None:
        self.uploads_dir.mkdir(parents=True, exist_ok=True)
        self.clips_dir.mkdir(parents=True, exist_ok=True)


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    settings.ensure_dirs()
    return settings
