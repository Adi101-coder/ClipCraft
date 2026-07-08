"""Negative-path checks: unsupported file type, bad params, missing job."""
import io
import json
import urllib.error
import urllib.request
import uuid

API = "http://localhost:8000"


def post_upload(filename: str, content_type: str, clip_length: str, data: bytes):
    b = uuid.uuid4().hex
    nl = b"\r\n"
    body = io.BytesIO()
    body.write(f"--{b}".encode() + nl)
    body.write(b'Content-Disposition: form-data; name="clip_length"' + nl + nl)
    body.write(clip_length.encode() + nl)
    body.write(f"--{b}".encode() + nl)
    body.write(f'Content-Disposition: form-data; name="file"; filename="{filename}"'.encode() + nl)
    body.write(f"Content-Type: {content_type}".encode() + nl + nl)
    body.write(data + nl)
    body.write(f"--{b}--".encode() + nl)
    req = urllib.request.Request(
        f"{API}/api/upload",
        data=body.getvalue(),
        headers={"Content-Type": f"multipart/form-data; boundary={b}"},
        method="POST",
    )
    return urllib.request.urlopen(req)


def expect_error(label: str, fn, expected_code: int):
    try:
        fn()
        print(f"[{label}] FAIL: expected {expected_code}, got success")
        return False
    except urllib.error.HTTPError as e:
        detail = ""
        try:
            detail = json.loads(e.read()).get("detail", "")
        except Exception:
            pass
        ok = e.code == expected_code
        print(f"[{label}] {'OK' if ok else 'FAIL'}: {e.code} {detail}")
        return ok


results = []
results.append(
    expect_error(
        "unsupported-ext",
        lambda: post_upload("notes.txt", "text/plain", "30", b"hello"),
        415,
    )
)
results.append(
    expect_error(
        "bad-clip-length",
        lambda: post_upload("clip.mp4", "video/mp4", "9999", b"\x00\x00\x00\x18ftyp"),
        422,
    )
)
results.append(
    expect_error(
        "missing-job",
        lambda: urllib.request.urlopen(f"{API}/api/jobs/nope"),
        404,
    )
)

print("\nRESULT:", "PASS" if all(results) else "FAIL")
