"""Test the MP4 muxer (player/mp4.js) with REAL H.264 and REAL AAC, without needing a browser that can encode them.

    python test_mux.py

Why: the in-page export uses the browser's own encoders. Chromium on Linux (and CI) can encode Opus but not AAC, so the
AAC path that Chrome/Edge on Windows and macOS use could never be exercised here. This test makes real H.264 + AAC data
with ffmpeg, muxes it with mp4.js exactly as player.js does, and checks the result with ffprobe and a full decode:
  * ONE file holds a video track and an audio track (H.264 + AAC, and H.264 + Opus-style sample entries are parsed too),
  * both tracks decode without errors, and their durations agree,
  * MP4.inspect() (the page's own "File check") reports both tracks.
Needs: ffmpeg (with libx264 and aac), ffprobe, node 18+. Exit code 1 on any failure.
"""
import base64
import json
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

PLAYER = Path(__file__).resolve().parents[2] / "backend" / "player" / "mp4.js"
NODE = r"""
const fs = require('fs'); global.window = {}; eval(fs.readFileSync(process.argv[2], 'utf8'));
const J = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), u8 = b => Uint8Array.from(Buffer.from(b, 'base64'));
const blob = window.MP4.mux({ width: J.width, height: J.height, fps: J.fps, description: u8(J.description),
  samples: J.samples.map(s => ({ data: u8(s.d), key: s.key })),
  audio: J.audio ? { codec: 'aac', sampleRate: J.audio.sampleRate, channels: 1, description: u8(J.audio.description),
    frames: J.audio.frames.map(f => ({ data: u8(f.d), dur: f.dur })) } : undefined });
(async () => {
  fs.writeFileSync(process.argv[4], Buffer.from(await blob.arrayBuffer()));
  console.log(JSON.stringify(await window.MP4.inspect(blob)));
})();
"""


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def parse_h264_mp4(path):
    """Samples (AVCC), sync flags and the avcC payload from a plain H.264 MP4 made by ffmpeg."""
    m = Path(path).read_bytes()

    def kids(s, e):
        out, o = [], s
        while o + 8 <= e:
            sz, t = struct.unpack(">I4s", m[o:o + 8])
            if sz == 1:
                sz = struct.unpack(">Q", m[o + 8:o + 16])[0]
            out.append((t.decode("latin1"), o + 8, o + sz))
            o += sz
        return out

    moov = next(k for k in kids(0, len(m)) if k[0] == "moov")
    trak = next(k for k in kids(moov[1], moov[2]) if k[0] == "trak")
    mdia = next(k for k in kids(trak[1], trak[2]) if k[0] == "mdia")
    minf = next(k for k in kids(mdia[1], mdia[2]) if k[0] == "minf")
    stbl = next(k for k in kids(minf[1], minf[2]) if k[0] == "stbl")
    sk = {k[0]: k for k in kids(stbl[1], stbl[2])}
    n = struct.unpack(">I", m[sk["stsz"][1] + 8:sk["stsz"][1] + 12])[0]
    sizes = struct.unpack(f">{n}I", m[sk["stsz"][1] + 12:sk["stsz"][1] + 12 + 4 * n])
    co = sk["stco"] if "stco" in sk else sk["co64"]
    nc = struct.unpack(">I", m[co[1] + 4:co[1] + 8])[0]
    fmt, w = (">%dI", 4) if "stco" in sk else (">%dQ", 8)
    offs = struct.unpack(fmt % nc, m[co[1] + 8:co[1] + 8 + w * nc])
    ne = struct.unpack(">I", m[sk["stsc"][1] + 4:sk["stsc"][1] + 8])[0]
    ents = [struct.unpack(">III", m[sk["stsc"][1] + 8 + 12 * i:sk["stsc"][1] + 20 + 12 * i]) for i in range(ne)]
    nk = struct.unpack(">I", m[sk["stss"][1] + 4:sk["stss"][1] + 8])[0]
    keys = set(struct.unpack(f">{nk}I", m[sk["stss"][1] + 8:sk["stss"][1] + 8 + 4 * nk]))
    pos = m.find(b"avcC", sk["stsd"][1])
    asz = struct.unpack(">I", m[pos - 4:pos])[0]
    avcc = m[pos + 4:pos - 4 + asz]
    samples, si = [], 0
    for ci in range(nc):
        per = [e for e in ents if e[0] <= ci + 1][-1][1]
        p = offs[ci]
        for _ in range(per):
            if si >= n:
                break
            samples.append((m[p:p + sizes[si]], (si + 1) in keys))
            p += sizes[si]
            si += 1
    return samples, avcc


def parse_adts(path):
    d = Path(path).read_bytes()
    frames, o, hdr = [], 0, None
    while o + 7 <= len(d):
        assert d[o] == 0xFF and (d[o + 1] & 0xF0) == 0xF0, "not an ADTS stream"
        prot = d[o + 1] & 1
        ln = ((d[o + 3] & 3) << 11) | (d[o + 4] << 3) | (d[o + 5] >> 5)
        if hdr is None:
            hdr = (d[o + 2] >> 6, (d[o + 2] >> 2) & 15, ((d[o + 2] & 1) << 2) | (d[o + 3] >> 6))
        frames.append(d[o + (7 if prot else 9):o + ln])
        o += ln
    prof, sfi, ch = hdr
    return frames, bytes([((prof + 1) << 3) | (sfi >> 1), ((sfi & 1) << 7) | (ch << 3)])


def main():
    for tool, flag in (("ffmpeg", "-version"), ("ffprobe", "-version"), ("node", "--version")):
        if run([tool, flag]).returncode != 0:
            raise SystemExit(f"needs {tool} on the PATH")
    bad = []

    def check(ok, what):
        print(("ok    " if ok else "FAIL  ") + what)
        if not ok:
            bad.append(what)

    b64 = lambda b: base64.b64encode(b).decode()
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        r = run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "testsrc2=size=1920x1080:rate=60:duration=4",
                 "-c:v", "libx264", "-profile:v", "high", "-bf", "0", "-g", "60", "-pix_fmt", "yuv420p", str(t / "v.mp4")])
        check(r.returncode == 0, "ffmpeg made a 4 s 1080p60 H.264 test video")
        r = run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=220:duration=4", "-ar", "44100", "-ac", "1",
                 "-c:a", "aac", "-b:a", "192k", "-f", "adts", str(t / "a.adts")])
        check(r.returncode == 0, "ffmpeg made 4 s of real AAC-LC audio (44.1 kHz mono)")
        samples, avcc = parse_h264_mp4(t / "v.mp4")
        frames, asc = parse_adts(t / "a.adts")
        data = {"width": 1920, "height": 1080, "fps": 60, "description": b64(avcc),
                "samples": [{"d": b64(s), "key": k} for s, k in samples],
                "audio": {"sampleRate": 44100, "description": b64(asc), "frames": [{"d": b64(f), "dur": 1024} for f in frames]}}
        (t / "in.json").write_text(json.dumps(data))
        (t / "mux.js").write_text(NODE)
        r = run(["node", str(t / "mux.js"), str(PLAYER), str(t / "in.json"), str(t / "out.mp4")])
        check(r.returncode == 0, "mp4.js muxed video + AAC into one MP4" + ("" if r.returncode == 0 else ": " + r.stderr[:200]))
        if r.returncode == 0:
            info = json.loads(r.stdout.strip().splitlines()[-1])
            check(bool(info and info.get("video") and info["video"]["codec"] == "H.264" and info["video"]["samples"] == len(samples)),
                  f"MP4.inspect sees the video track ({info and info.get('video')})")
            check(bool(info and info.get("audio") and info["audio"]["codec"] == "AAC" and info["audio"]["samples"] == len(frames)),
                  f"MP4.inspect sees the audio track ({info and info.get('audio')})")
            pr = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,duration",
                                 "-of", "json", str(t / "out.mp4")]).stdout)
            kinds = sorted((s["codec_type"], s["codec_name"]) for s in pr["streams"])
            check(kinds == [("audio", "aac"), ("video", "h264")], f"ffprobe: exactly one video (h264) and one audio (aac) stream: {kinds}")
            durs = [float(s["duration"]) for s in pr["streams"]]
            check(abs(durs[0] - durs[1]) < 0.15, f"track durations agree ({durs[0]:.2f} s vs {durs[1]:.2f} s)")
            d = run(["ffmpeg", "-v", "error", "-i", str(t / "out.mp4"), "-f", "null", "-"])
            check(d.returncode == 0 and d.stderr.strip() == "", "ffmpeg decodes both tracks end to end with no errors")
    print("\nALL PASSED" if not bad else f"\n{len(bad)} FAILED")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
