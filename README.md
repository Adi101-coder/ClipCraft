# ClipCraft AI

Upload a long video, pick a clip length, and get back a grid of downloadable
short clips — with optional AI-burned subtitles and portrait/landscape
reframing. One screen, no clutter.

- **Frontend** — React + TypeScript + Vite + Tailwind + Framer Motion
- **Backend** — FastAPI + FFmpeg + `faster-whisper` (AI captions)

## Run with Docker (recommended)

The whole stack builds and runs with one command. Requires
[Docker](https://docs.docker.com/get-docker/) with Compose.

```bash
docker compose up --build
```

- Frontend → http://localhost:8080
- Backend  → http://localhost:8000 (docs at `/docs`, health at `/api/health`)

The backend image bundles FFmpeg and **pre-downloads the Whisper `tiny` model**
at build time, so the first build is slow but transcription works instantly and
offline afterwards. Generated clips persist in the `clip-data` named volume.

To stop and remove everything (including clips):

```bash
docker compose down -v
```

### Configuration

Compose sets sensible defaults; override in `docker-compose.yml` or via env:

| Variable                | Service  | Default                               | Purpose                              |
| ----------------------- | -------- | ------------------------------------- | ------------------------------------ |
| `CORS_ORIGINS`          | backend  | `http://localhost:8080,…`             | Allowed browser origins              |
| `WHISPER_MODEL`         | backend  | `tiny`                                | `tiny`/`base`/`small`/`medium`/`large-v3` (bigger = slower, more accurate) |
| `WHISPER_COMPUTE_TYPE`  | backend  | `int8`                                | Whisper precision (CPU-friendly)     |
| `CAPTIONS_ENABLED`      | backend  | `true`                                | Master switch for subtitles          |
| `URL_IMPORT_ENABLED`    | backend  | `true`                                | Master switch for YouTube URL import |
| `VITE_API_BASE`         | frontend (build arg) | `http://localhost:8000`   | Backend URL baked into the frontend  |

> If you change `WHISPER_MODEL`, remember to update the pre-download line in
> `backend/Dockerfile` so the new model is cached in the image.

## Run locally (without Docker)

**Backend** — see [`backend/README.md`](backend/README.md) for full details:

```bash
cd backend
python -m venv .venv && .venv\Scripts\Activate.ps1   # (or: source .venv/bin/activate)
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**

```bash
npm install
npm run dev        # http://localhost:5173
```

Requires FFmpeg on your `PATH` for the backend to process video.

## Features

- Import from a **YouTube link** (yt-dlp) or upload a local file
- Fixed-length clip splitting with real, keyframe-accurate durations
- AI-generated subtitles burned into each clip (`faster-whisper`)
- Portrait / landscape / original reframing
- In-app clip playback (HTTP Range streaming) before you download
- Live progress over WebSockets: `uploading → extracting → transcribing → generating`
- Download individual clips or all at once as a ZIP
