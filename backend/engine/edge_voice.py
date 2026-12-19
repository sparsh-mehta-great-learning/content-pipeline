#!/usr/bin/env python3
"""
edge_voice.py: make the segment's voice with Microsoft Edge TTS at build time, for the page to carry.

    python edge_voice.py module5/animated-video/segment2 [--voice en-US-AndrewMultilingualNeural] [--rate -10%]

Called by build_scenes.py (every build, unless --no-voice). For each scene: one Edge call with the scene's lines as
spoken (the spec's `pronounce` map applied), so the scene is read as one continuous thought; Edge's word timestamps give
the start of every subtitle line. The audio is levelled to -16 LUFS, encoded as MP3 and written with the line starts to
`scenes/voice.json`, which build_preview.py embeds in the page as window.__VOICE__. The page then plays the voice in
step with the animation and exports it into the MP4, with no helper, no key and no voice settings.

A scene whose text has not changed is not voiced again (cache in `_build/scenes/voice-edge/`, shared with
module-animator/pipelines/generate_scene_video.py). Needs: pip install edge-tts; ffmpeg on PATH; internet access to Microsoft's
speech service (the scene text is sent there).
"""
import argparse
import base64
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import sys as _sys; _sys.path.insert(0, str(Path(__file__).resolve().parent))
import engine_paths as EP  # noqa: E402
SKILL_ROOT = EP.BACKEND
import generate_scene_video as G  # noqa: E402

EDGE_VOICE = G.EDGE_VOICE
LEAD = G.LEAD
BITRATE = "32k"      # speech, mono, 24 kHz: half the size of 64k with no audible loss for a voice


def voice_project(folder, script, voice=None, rate=None, log=print):
    folder = Path(folder)
    proj = folder / "scenes"
    ffmpeg = G.find_tool("ffmpeg")
    if not ffmpeg:
        raise SystemExit("ffmpeg not found on PATH (needed to make the voice)")
    voice = voice or script.get("edge_voice") or EDGE_VOICE
    rate = rate or script.get("edge_rate") or G.EDGE_RATE
    cache = folder / "_build" / "scenes" / "voice-edge"
    cache.mkdir(parents=True, exist_ok=True)
    spoken = G.make_spoken(script.get("pronounce") or {})
    out = {"voice": voice, "rate": rate, "pad": [G.PAD_BEFORE, G.PAD_AFTER], "scenes": {}}
    made = 0
    for si, sc in enumerate(script["scenes"], 1):
        lines = [spoken(q["text"]) for q in sc["cues"]]
        text = " ".join(lines)
        if not lines:                                   # the blank intro: silent, nothing to voice
            out["scenes"][sc["id"]] = {"audio": "", "starts": [], "texts": [], "gaps": [], "seconds": 0}
            continue
        key = hashlib.sha256(json.dumps(["edge", [voice, rate], text]).encode()).hexdigest()[:16]
        wav, wj = cache / f"scene{si:02d}-{key}.wav", cache / f"scene{si:02d}-{key}.words.json"
        if not (wav.is_file() and wj.is_file()):
            log(f"  voice: scene {si}/{len(script['scenes'])} ({sc['id']}), {len(text)} characters")
            mp3 = cache / f"scene{si:02d}-{key}.mp3"
            words = G.edge_scene(text, voice, rate, mp3)
            G.to_wav(ffmpeg, mp3, wav)
            mp3.unlink(missing_ok=True)
            wj.write_text(json.dumps(words), encoding="utf-8")
            made += 1
        length = G.seconds(wav)
        starts = G.line_starts([G.tokens(t) for t in lines], json.loads(wj.read_text(encoding="utf-8")), length)
        for k in range(1, len(starts)):
            starts[k] = max(starts[k - 1] + 0.3, starts[k] - LEAD)
        enc = cache / f"scene{si:02d}-{key}.norm{BITRATE}.mp3"
        if not enc.is_file():
            subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                            "-ar", "24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", BITRATE, str(enc)], check=True)
        out["scenes"][sc["id"]] = {"audio": base64.b64encode(enc.read_bytes()).decode(),
                                   "starts": [round(x, 3) for x in starts],
                                   "texts": [q["text"] for q in sc["cues"]],
                                   "gaps": [G.pause_after(q["text"]) for q in sc["cues"]],
                                   "seconds": round(length, 3)}
    (proj / "voice.json").write_text(json.dumps(out), encoding="utf-8")
    secs = sum(max(sc.get("minDuration", 0), v["seconds"] + sum(v["gaps"]) + G.PAD_BEFORE + G.PAD_AFTER)
               for sc in script["scenes"] for v in [out["scenes"][sc["id"]]])
    log(f"voice: {voice}, {len(out['scenes'])} scenes, {secs / 60:.1f} min with pauses, rate {rate}"
        + (f" ({made} scene(s) voiced now, the rest from cache)" if made else " (all from cache)"))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("segment")
    ap.add_argument("--voice")
    ap.add_argument("--rate")
    a = ap.parse_args()
    folder = Path(a.segment).resolve()
    script = json.loads((folder / "scenes" / "script.json").read_text(encoding="utf-8-sig"))
    voice_project(folder, script, a.voice, a.rate)


if __name__ == "__main__":
    main()
