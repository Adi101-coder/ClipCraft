# ClipCraft AI — Backend

A focused **FastAPI + FFmpeg** service that does exactly one thing well: take a
long video, split it into fixed-length clips, and stream live progress while it
works.

## Architecture

```
backend/
├── app/
│   ├── main.py       # FastAPI app: routes + WebSocket
│   ├── config.py     # env-driven settings (pydantic-settings)
│   ├── schemas.py    # request/response models + Phase enum
│   ├── ffmpeg.py     # async ffprobe/ffmpeg wrappers w/ real progress
│   ├── pipeline.py   # extract -> generate -> complete state machine
│   ├── store.py      # in-memory job store (swap for Redis/PostgreSQL later)
│   └── ws.py         # WebSocket connection manager
├── requirements.txt
└── .env.example
```

The design intentionally keeps the job store and queue **in-process** so it runs
with zero infrastructure. Every seam (store, queue, storage) is isolated so it can
be promoted to **Celery + Redis + PostgreSQL + S3** without rewriting the routes.

## Prerequisites

- Python 3.11+
- **FFmpeg** (provides `ffmpeg` and `ffprobe` on your `PATH`)
  - Windows: `winget install Gyan.FFmpeg` or `choco install ffmpeg`
  - macOS: `brew install ffmpeg`
  - Linux: `sudo apt install ffmpeg`

## Setup

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env      # or: cp .env.example .env
```

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

- Interactive docs: http://localhost:8000/docs
- Health check: http://localhost:8000/api/health

## Docker

Build and run just the backend (FFmpeg + Whisper `tiny` model baked in):

```bash
docker build -t clipcraft-backend .
docker run -p 8000:8000 -v clip-data:/data clipcraft-backend
```

Or run the full stack (frontend + backend) from the repo root with
`docker compose up --build`. Config is env-driven — see the root `README.md`.
The `.env` file is intentionally ignored by the image; set values via `-e`
flags or Compose `environment:` instead.

## API

| Method | Path                                          | Description                          |
| ------ | --------------------------------------------- | ------------------------------------ |
| POST   | `/api/upload`                                 | Upload a video + `clip_length`; returns `job_id` |
| POST   | `/api/import-url`                             | Import a YouTube link (JSON body); returns `job_id` |
| GET    | `/api/jobs/{job_id}`                           | Current job status + clips           |
| GET    | `/api/jobs/{job_id}/clips/{clip_id}/download`  | Download a single clip               |
| GET    | `/api/jobs/{job_id}/download-all`              | Download all clips as a ZIP          |
| DELETE | `/api/jobs/{job_id}`                           | Delete a job and its files           |
| WS     | `/ws/jobs/{job_id}`                            | Live progress stream (JSON `JobStatus`) |

### Processing phases

`queued → [downloading] → extracting → [transcribing] → generating → complete`
(or `failed`), each carrying a `0–100` progress value. `downloading` only runs
for URL imports; `transcribing` only when captions are requested.

### Example

```bash
curl -F "file=@talk.mp4" -F "clip_length=30" http://localhost:8000/api/upload
# -> { "job_id": "…", "phase": "queued", "status_text": "Queued" }

# then open a WebSocket to /ws/jobs/{job_id} for live updates,
# or poll GET /api/jobs/{job_id}
```

## Future-ready extension points

- **AI captions** — add a transcription step in `pipeline.py` using OpenAI Whisper.
- **Auto-crop / speaker detection / face tracking** — additional FFmpeg filter passes.
- **Cloud processing** — replace `asyncio.create_task` with a Celery task; swap
  `store.py` for a Redis/PostgreSQL-backed implementation and write clips to S3.
