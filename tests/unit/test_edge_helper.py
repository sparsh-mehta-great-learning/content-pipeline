"""Test of backend/engine/edge_tts_helper.py with a STAND-IN for Microsoft's speech service (no network, no account).

    python test_edge_helper.py        (needs: pip install edge-tts ; ffmpeg on the PATH to make a sample MP3)

Starts the helper on a free port in this process, replaces edge_tts.Communicate / list_voices with fakes, and checks what a
page would see: the CORS and private-network headers a page opened from a file needs, /ping, /voices, /tts returning the
audio the service produced with the voice, rate and text the page asked for, a 400 for every bad request (so a typo never
reaches Microsoft), and a 502 with a readable message when the service fails.
It does NOT call Microsoft: whether the real service accepts a request cannot be tested offline.
"""
import json
import shutil
import subprocess
import sys
import threading
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parents[2] / "backend" / "engine"
sys.path.insert(0, str(HERE))
import edge_tts  # noqa: E402
import edge_tts_helper as H  # noqa: E402

bad = []


def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok:
        bad.append(what)


if shutil.which("ffmpeg") is None:
    raise SystemExit("needs ffmpeg on the PATH (to make a sample MP3)")
MP3 = subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=220:duration=1", "-ac", "1", "-ar", "24000",
                      "-b:a", "48k", "-f", "mp3", "-"], capture_output=True).stdout
seen = []
fail_next = []


class FakeCommunicate:
    def __init__(self, text, voice="x", *, rate="+0%", **kw):
        seen.append({"text": text, "voice": voice, "rate": rate})

    async def stream(self):
        if fail_next:
            raise RuntimeError(fail_next.pop())
        yield {"type": "WordBoundary", "offset": 0, "duration": 1, "text": "x"}
        half = len(MP3) // 2
        yield {"type": "audio", "data": MP3[:half]}
        yield {"type": "audio", "data": MP3[half:]}


async def fake_list_voices(**kw):
    return [{"ShortName": "en-US-AriaNeural", "Locale": "en-US", "Gender": "Female", "FriendlyName": "Microsoft Aria Online (Natural)"},
            {"ShortName": "en-GB-RyanNeural", "Locale": "en-GB", "Gender": "Male", "FriendlyName": "Microsoft Ryan Online (Natural)"}]


edge_tts.Communicate = FakeCommunicate
edge_tts.list_voices = fake_list_voices
H.edge_tts = edge_tts

srv = H.make_server("127.0.0.1", 0)
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{port}"


def call(method, path, body=None, raw=None):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(BASE + path, data=data, method=method, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


st, hd, _ = call("OPTIONS", "/tts")
check(st == 204 and hd.get("Access-Control-Allow-Origin") == "*" and "POST" in hd.get("Access-Control-Allow-Methods", "")
      and "Content-Type" in hd.get("Access-Control-Allow-Headers", ""), "preflight (OPTIONS) answers 204 with the CORS headers a file:// page needs")
check(hd.get("Access-Control-Allow-Private-Network") == "true", "preflight allows a page to reach a local address (Private Network Access)")

st, hd, b = call("GET", "/ping")
check(st == 200 and json.loads(b).get("ok") is True and hd.get("Access-Control-Allow-Origin") == "*", "GET /ping answers ok with CORS")

st, hd, b = call("GET", "/voices")
v = json.loads(b)
check(st == 200 and [x["name"] for x in v] == ["en-GB-RyanNeural", "en-US-AriaNeural"] and v[0]["gender"] == "Male",
      "GET /voices lists name, locale, gender, friendly, sorted by locale")

st, hd, b = call("POST", "/tts", {"text": "Emily wants a loan.", "voice": "en-GB-RyanNeural", "rate": "-10%"})
check(st == 200 and hd.get("Content-Type") == "audio/mpeg" and b == MP3, "POST /tts returns the service's audio as audio/mpeg, all chunks joined")
check(seen and seen[-1] == {"text": "Emily wants a loan.", "voice": "en-GB-RyanNeural", "rate": "-10%"}, "the service got the text, voice and rate the page sent")
check(hd.get("Access-Control-Allow-Origin") == "*", "the audio response carries the CORS header")

st, _, b = call("POST", "/tts", {"text": "Hello."})
check(st == 200 and seen[-1]["voice"] == "en-US-AriaNeural" and seen[-1]["rate"] == "+0%", "voice and rate default to Aria and +0%")

n_before = len(seen)
for name, body, raw, want in [
    ("empty text", {"text": "  "}, None, "empty"),
    ("text too long", {"text": "x" * 3001}, None, "limit"),
    ("bad voice name", {"text": "Hi.", "voice": "en US; rm -rf"}, None, "voice"),
    ("bad rate", {"text": "Hi.", "rate": "fast"}, None, "rate"),
    ("body is not JSON", None, b"not json", "JSON"),
]:
    st, _, b = call("POST", "/tts", body, raw)
    check(st == 400 and want in json.loads(b)["error"], f"{name}: 400 with a readable reason")
check(len(seen) == n_before, "none of the bad requests reached the speech service")

fail_next.append("connection reset")
st, _, b = call("POST", "/tts", {"text": "Hello."})
check(st == 502 and "did not answer" in json.loads(b)["error"] and "connection reset" in json.loads(b)["error"],
      "when the service fails the helper answers 502 and says why")

st, _, b = call("GET", "/nothing")
check(st == 404, "unknown path: 404")
st, _, b = call("POST", "/voices", {"text": "x"})
check(st == 404, "POST to a path other than /tts: 404")

srv.shutdown()
print("\nALL PASSED" if not bad else f"\n{len(bad)} FAILED")
sys.exit(1 if bad else 0)
