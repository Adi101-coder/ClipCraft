"""End-to-end test against a running ClipCraft backend on :8000.

- uploads _test/sample.mp4
- polls job status to completion
- downloads clip-1 and the full ZIP
- validates the outputs are real, non-empty MP4/ZIP files
"""
from __future__ import annotations

import io
import json
import os
import sys
import time
import urllib.request
import uuid
import zipfile

API = "http://localhost:8000"
HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "sample.mp4")
if not os.path.isabs(SAMPLE):
    SAMPLE = os.path.join(HERE, SAMPLE)
OUT = os.path.join(HERE, "out")


def multipart(fields: dict[str, str], file_field: str, path: str) -> tuple[bytes, str]:
    boundary = uuid.uuid4().hex
    nl = b"\r\n"
    body = io.BytesIO()
    for k, v in fields.items():
        body.write(f"--{boundary}".encode() + nl)
        body.write(f'Content-Disposition: form-data; name="{k}"'.encode() + nl + nl)
        body.write(str(v).encode() + nl)
    fname = os.path.basename(path)
    with open(path, "rb") as f:
        data = f.read()
    body.write(f"--{boundary}".encode() + nl)
    body.write(
        f'Content-Disposition: form-data; name="{file_field}"; filename="{fname}"'.encode()
        + nl
    )
    body.write(b"Content-Type: video/mp4" + nl + nl)
    body.write(data + nl)
    body.write(f"--{boundary}--".encode() + nl)
    return body.getvalue(), boundary


def main() -> int:
    if not os.path.exists(SAMPLE):
        print(f"FAIL: sample video missing at {SAMPLE}")
        return 1
    print(f"sample.mp4 = {os.path.getsize(SAMPLE):,} bytes")

    os.makedirs(OUT, exist_ok=True)

    orientation = sys.argv[2] if len(sys.argv) > 2 else "original"
    captions = sys.argv[3] if len(sys.argv) > 3 else "false"
    print(f"orientation={orientation}  captions={captions}")

    # 1) upload
    payload, boundary = multipart(
        {"clip_length": "30", "orientation": orientation, "captions": captions},
        "file",
        SAMPLE,
    )
    req = urllib.request.Request(
        f"{API}/api/upload",
        data=payload,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        up = json.loads(resp.read())
    job_id = up["job_id"]
    print(f"uploaded -> job_id={job_id} phase={up['phase']}")

    # 2) poll
    status = {}
    deadline = time.time() + 400
    while time.time() < deadline:
        with urllib.request.urlopen(f"{API}/api/jobs/{job_id}", timeout=30) as r:
            status = json.loads(r.read())
        print(f"  phase={status['phase']:<11} progress={status['progress']:>3}%  {status['status_text']}")
        if status["phase"] in ("complete", "failed"):
            break
        time.sleep(1.0)

    if status.get("phase") != "complete":
        print(f"FAIL: job did not complete -> {status.get('phase')} / {status.get('error')}")
        return 1

    clips = status["clips"]
    print(f"source_duration={status['source_duration']}s  clips={len(clips)}")
    for c in clips:
        print(
            f"  {c['id']}: {c['start']}-{c['end']}s  {c['size_bytes']:,} bytes  cc={c['has_captions']}"
        )

    if len(clips) == 0:
        print("FAIL: no clips produced")
        return 1

    # 3) download a single clip
    first = clips[0]
    clip_path = os.path.join(OUT, f"{first['id']}.mp4")
    with urllib.request.urlopen(f"{API}{first['download_url']}", timeout=60) as r:
        clip_bytes = r.read()
    with open(clip_path, "wb") as f:
        f.write(clip_bytes)
    ok_clip = clip_bytes[4:8] == b"ftyp" and len(clip_bytes) > 1000
    print(f"downloaded {first['id']}.mp4 = {len(clip_bytes):,} bytes  valid_mp4={ok_clip}")

    # 4) download all as zip
    zip_path = os.path.join(OUT, "all.zip")
    with urllib.request.urlopen(f"{API}/api/jobs/{job_id}/download-all", timeout=120) as r:
        zip_bytes = r.read()
    with open(zip_path, "wb") as f:
        f.write(zip_bytes)
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as z:
        names = z.namelist()
    print(f"downloaded all.zip = {len(zip_bytes):,} bytes  entries={len(names)} -> {names}")

    ok = ok_clip and len(names) == len(clips)
    print("\nRESULT:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
