#!/usr/bin/env python3
"""edge_tts_helper.py: lets the Scene Animator page use the free Microsoft Edge neural voices.

    pip install edge-tts
    python edge_tts_helper.py                 # listens on http://127.0.0.1:8765 ; press Ctrl+C to stop

Why this exists: Microsoft's speech service refuses connections made from a web page (it wants headers that a page is not
allowed to set), so the page cannot call it itself. Instead the page asks this small program, which runs on YOUR computer
and listens on 127.0.0.1 only, and this program asks Microsoft through the free `edge-tts` package.

No API key, no account, no paid service. It does need internet access to Microsoft's speech service, and the text of each
subtitle line is sent there to be spoken. While the helper runs, any web page open in your browser can ask it for speech
(it only returns audio); stop it with Ctrl+C when you are done.

Endpoints (all CORS-enabled, so a page opened from a file can call them):
    GET  /ping     -> {"ok": true, "edge_tts": "<version>"}
    GET  /voices   -> [{"name": "en-US-AriaNeural", "locale": "en-US", "gender": "Female", "friendly": "..."}, ...]
    POST /tts      {"text": "...", "voice": "en-US-AriaNeural", "rate": "+0%"}  ->  audio/mpeg (24 kHz mono MP3)
"""
import argparse
import asyncio
import json
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

try:
    import edge_tts
except ImportError:                                   # pragma: no cover (message for people who skipped the install)
    edge_tts = None

DEFAULT_PORT = 8765
MAX_TEXT = 3000
VOICE_RE = re.compile(r"^[A-Za-z0-9-]{5,80}$")
RATE_RE = re.compile(r"^[+-]\d{1,3}%$")
_voices_cache = None


async def synth(text, voice, rate):
    """One request to the Edge speech service. Returns the MP3 bytes."""
    com = edge_tts.Communicate(text, voice, rate=rate)
    out = bytearray()
    async for chunk in com.stream():
        if chunk.get("type") == "audio":
            out += chunk["data"]
    if not out:
        raise RuntimeError("the service returned no audio")
    return bytes(out)


def voices():
    global _voices_cache
    if _voices_cache is None:
        raw = asyncio.run(edge_tts.list_voices())
        _voices_cache = sorted(
            ({"name": v.get("ShortName", ""), "locale": v.get("Locale", ""), "gender": v.get("Gender", ""),
              "friendly": v.get("FriendlyName", "")} for v in raw),
            key=lambda v: (v["locale"], v["name"]))
    return _voices_cache


class Handler(BaseHTTPRequestHandler):
    server_version = "EdgeTTSHelper/1.0"

    def log_message(self, fmt, *args):                # keep the console readable; /tts logs its own line
        pass

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")   # Chrome asks this when a page reaches localhost
        self.send_header("Access-Control-Max-Age", "600")

    def _send(self, code, body, ctype="application/json"):
        if not isinstance(body, (bytes, bytearray)):
            body = json.dumps(body).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?")[0]
        try:
            if path == "/ping":
                self._send(200, {"ok": True, "edge_tts": getattr(edge_tts, "__version__", "unknown")})
            elif path == "/voices":
                self._send(200, voices())
            else:
                self._send(404, {"error": "not found"})
        except Exception as e:                        # the voice list also comes from Microsoft
            self._send(502, {"error": f"could not get the voice list from the Edge speech service: {e}"})

    def do_POST(self):
        if self.path.split("?")[0] != "/tts":
            return self._send(404, {"error": "not found"})
        try:
            n = int(self.headers.get("Content-Length") or 0)
            req = json.loads(self.rfile.read(n).decode("utf-8") or "{}")
        except Exception:
            return self._send(400, {"error": "the request body must be JSON"})
        text = str(req.get("text") or "").strip()
        voice = str(req.get("voice") or "en-US-AriaNeural")
        rate = str(req.get("rate") or "+0%")
        if not text:
            return self._send(400, {"error": "text is empty"})
        if len(text) > MAX_TEXT:
            return self._send(400, {"error": f"text is {len(text)} characters; the limit is {MAX_TEXT}"})
        if not VOICE_RE.match(voice):
            return self._send(400, {"error": f"not a voice name: {voice!r}"})
        if not RATE_RE.match(rate):
            return self._send(400, {"error": f"rate must look like +10% or -20%, not {rate!r}"})
        try:
            audio = asyncio.run(synth(text, voice, rate))
        except Exception as e:
            print(f"  failed ({voice}): {e}", file=sys.stderr)
            return self._send(502, {"error": f"the Edge speech service did not answer: {type(e).__name__}: {e}"})
        print(f"  spoke {len(text)} characters with {voice} ({len(audio) / 1000:.0f} KB)")
        self._send(200, audio, "audio/mpeg")


def make_server(host="127.0.0.1", port=DEFAULT_PORT):
    return ThreadingHTTPServer((host, port), Handler)


def main():
    ap = argparse.ArgumentParser(description="Local helper for free Microsoft Edge neural voices (edge-tts).")
    ap.add_argument("--port", type=int, default=DEFAULT_PORT)
    ap.add_argument("--host", default="127.0.0.1", help="leave this alone unless you know why (127.0.0.1 keeps it on this computer)")
    a = ap.parse_args()
    if edge_tts is None:
        raise SystemExit("The edge-tts package is missing. Install it with:\n    pip install edge-tts\nthen run this file again.")
    try:
        srv = make_server(a.host, a.port)
    except OSError as e:
        raise SystemExit(f"Could not listen on {a.host}:{a.port} ({e}). Is the helper already running? Try --port 8766 "
                         f"(and put http://127.0.0.1:8766 in the page's Helper address box).")
    print(f"Edge voice helper running at http://{a.host}:{a.port}  (edge-tts {getattr(edge_tts, '__version__', '?')})")
    print("Leave this window open while the page makes the voice-over. Press Ctrl+C to stop.")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped")


if __name__ == "__main__":
    main()
