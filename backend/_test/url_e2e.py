"""E2E for URL import: POST a YouTube link, poll to completion, validate clips."""
from __future__ import annotations

import json
import sys
import time
import urllib.request

API = "http://localhost:8000"
URL = sys.argv[1] if len(sys.argv) > 1 else "https://www.youtube.com/watch?v=jNQXAC9IVRw"
CLIP = sys.argv[2] if len(sys.argv) > 2 else "10"
ORIENT = sys.argv[3] if len(sys.argv) > 3 else "original"
CAPS = sys.argv[4] if len(sys.argv) > 4 else "false"


def main() -> int:
    body = json.dumps(
        {"url": URL, "clip_length": int(CLIP), "orientation": ORIENT, "captions": CAPS == "true"}
    ).encode()
    req = urllib.request.Request(
        f"{API}/api/import-url", data=body,
        headers={"Content-Type": "application/json"}, method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        up = json.loads(resp.read())
    job_id = up["job_id"]
    print(f"imported -> job_id={job_id}  orientation={ORIENT} captions={CAPS}")

    status = {}
    deadline = time.time() + 300
    last = None
    while time.time() < deadline:
        with urllib.request.urlopen(f"{API}/api/jobs/{job_id}", timeout=30) as r:
            status = json.loads(r.read())
        line = f"  phase={status['phase']:<11} progress={status['progress']:>3}%  {status['status_text']}"
        if line != last:
            print(line)
            last = line
        if status["phase"] in ("complete", "failed"):
            break
        time.sleep(1.0)

    if status.get("phase") != "complete":
        print(f"FAIL: {status.get('phase')} / {status.get('error')}")
        return 1

    clips = status["clips"]
    print(f"source_name={status['source_name']!r}  duration={status['source_duration']}s  clips={len(clips)}")
    for c in clips:
        print(f"  {c['id']}: {c['start']}-{c['end']}s  {c['size_bytes']:,} bytes  cc={c['has_captions']}")

    ok = len(clips) > 0
    print("\nRESULT:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
