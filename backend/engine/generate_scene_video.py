#!/usr/bin/env python3
"""
generate_scene_video.py: the animated segment (Segment{N}_video.html) to a narrated MP4 plus SRT, with no browser to
click through.

    python module-animator/pipelines/generate_scene_video.py module5/animated-video/segment2                 # free Edge voice, 1080p60
    python module-animator/pipelines/generate_scene_video.py module5/animated-video/segment2 --voice en-GB-RyanNeural --rate +5%
    python module-animator/pipelines/generate_scene_video.py module5/animated-video/segment2 --engine openai # OpenAI voice (paid, needs a key)
    python module-animator/pipelines/generate_scene_video.py module5/animated-video/segment2 --clean         # discard cached voice and renders
    python module-animator/pipelines/generate_scene_video.py module5/animated-video/segment2 --fake-voice    # no network: stand-in voice, for tests
    python module-animator/pipelines/generate_scene_video.py --list-voices en-                  # Edge voices whose name starts so

Steps
  1. One TTS call per scene. The text is each subtitle line as spoken: the spec's `pronounce` map is applied, the
     subtitle keeps the written form. Lines are joined into one paragraph, so the voice reads the scene as one
     continuous thought.
       edge (default)  Microsoft Edge neural voices through the free `edge-tts` package: no key, no account. Voice from
                       --voice, else the spec's `edge_voice`, else en-US-AndrewMultilingualNeural. The scene text is
                       sent to Microsoft's speech service. Edge takes no instructions: pronunciation comes from the
                       `pronounce` map only, so every name the voice notes respell must be in it.
       openai          gpt-4o-mini-tts, voice cedar, the tone instructions of tts_common.py plus the voice notes.
  2. Word timestamps for each scene's audio (edge: the service's own word boundaries; openai: Whisper); each subtitle
     line starts at its first word.
  3. Each line's length in script.json becomes (next line's start - this start - 0.3 s gap), so the player's own timeline
     (0.5 s lead-in, 0.3 s between lines, 0.5 s tail) puts every line exactly where the voice says it.
  4. The page is rebuilt with those timings into _build/ and rendered headless by the page's own exporter
     (module-animator/scripts/render_mp4.py): silent 1080p60 MP4.
  5. The scene audio is laid onto one track at each scene's start, normalised to -16 LUFS, and muxed (AAC 192k).
     The SRT is written from the same timings.

Output, next to the spec: Segment{N}_video.mp4 and Segment{N}_video.srt. The working files are in _build/scenes/.
Rendering takes about 4 s of wall time per second of video: an 8-minute segment needs about half an hour.

Dependencies: pip install edge-tts playwright && python -m playwright install chromium; ffmpeg on PATH.
For --engine openai also pip install openai python-dotenv, and .env at the repository root with OPENAI_API_KEY.
"""
import argparse
import difflib
import hashlib
import json
import math
import re
import shutil
import subprocess
import sys
import wave
from array import array
from pathlib import Path

import sys as _sys; _sys.path.insert(0, str(Path(__file__).resolve().parent))
import engine_paths as EP  # noqa: E402
REPO = EP.ROOT  # repository root (holds .env for --engine openai)
SKILL = EP.BACKEND
sys.path.insert(0, str(Path(__file__).resolve().parent))
from tts_common import TONE_INSTRUCTIONS, TTS_MODEL, VOICE, find_tool  # noqa: E402

PAD_BEFORE, PAD_AFTER, GAP = 0.5, 1.0, 0.3       # keep in sync with player/player.js
# Voiced pacing (keep in sync with player.js pauseAfter): a breath after each subtitle line, longer at a sentence end,
# so the listener has time to read the line and watch what it built.
PAUSE_SENTENCE, PAUSE_CLAUSE, PAUSE_RUN_ON = 0.35, 0.18, 0.06
LEAD = 0.06          # cut each line this much before its first word, so the attack is not clipped
EDGE_RATE = "+0%"     # Edge's natural pace (about 200 words a minute spoken, about 170 with pauses and scene padding). A negative rate stretches the audio and sounds slowed down.
SR = 44100
MAX_INPUT = 4096
WPS = 2.4
EDGE_VOICE = "en-US-AndrewMultilingualNeural"   # warm, conversational US male; pick per module with --voice


def pause_after(text):
    """Silence after a voiced subtitle line: a sentence end, a clause break, or a line that runs on."""
    t = text.rstrip().rstrip("”’\"')]")
    if t.endswith((".", "!", "?")):
        return PAUSE_SENTENCE
    if t.endswith((",", ";", ":", "—", "–")):
        return PAUSE_CLAUSE
    return PAUSE_RUN_ON


def log(*a):
    print(*a, flush=True)


# ---------------------------------------------------------------------------
# Text as spoken (mirror of player/voiceover.js `spoken`)
# ---------------------------------------------------------------------------
def make_spoken(pronounce):
    pairs = [(re.compile(r"(^|[^\w])" + re.escape(k) + r"(?!\w)"), v)
             for k, v in sorted(pronounce.items(), key=lambda kv: -len(kv[0]))]

    def spoken(t):
        for rx, v in pairs:
            t = rx.sub(lambda m: m.group(1) + v, t)
        return t
    return spoken


def tokens(t):
    t = t.lower().replace("’", "'").replace("‘", "'")
    return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", t)


# ---------------------------------------------------------------------------
# Audio helpers
# ---------------------------------------------------------------------------
def to_wav(ffmpeg, src, dst):
    subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", str(src), "-ac", "1", "-ar", str(SR),
                    "-sample_fmt", "s16", str(dst)], check=True)


def read_pcm(path):
    with wave.open(str(path), "rb") as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2 and w.getframerate() == SR, path
        a = array("h")
        a.frombytes(w.readframes(w.getnframes()))
        return a


def write_pcm(path, a):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(a.tobytes())


def seconds(path):
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / w.getframerate()


# ---------------------------------------------------------------------------
# Voice
# ---------------------------------------------------------------------------
def openai_client():
    try:
        from dotenv import load_dotenv
        load_dotenv(REPO / ".env")
    except ImportError:
        pass
    try:
        from openai import OpenAI
    except ImportError:
        sys.exit("pip install openai python-dotenv (or use --fake-voice)")
    return OpenAI()


def tts_scene(client, text, instructions, out_raw):
    for attempt in range(4):
        try:
            with client.audio.speech.with_streaming_response.create(
                    model=TTS_MODEL, voice=VOICE, input=text, instructions=instructions, response_format="wav") as r:
                r.stream_to_file(str(out_raw))
            return
        except Exception as e:                             # network, 429, 5xx
            if attempt == 3:
                raise
            log(f"    TTS retry {attempt + 1}: {e}")
            import time
            time.sleep(2 ** (attempt + 1))


def whisper_words(client, wav):
    with open(wav, "rb") as f:
        r = client.audio.transcriptions.create(model="whisper-1", file=f, response_format="verbose_json",
                                               timestamp_granularities=["word"])
    words = getattr(r, "words", None) or (r.get("words") if isinstance(r, dict) else None) or []
    return [{"word": (w.word if hasattr(w, "word") else w["word"]),
             "start": float(w.start if hasattr(w, "start") else w["start"])} for w in words]


def edge_scene(text, voice, rate, out_mp3):
    """One Edge TTS call for the whole scene; returns the word timings Microsoft reports while it speaks."""
    try:
        import edge_tts
    except ImportError:
        sys.exit("pip install edge-tts (or use --engine openai / --fake-voice)")
    import asyncio
    import time

    async def run():
        words = []
        c = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
        with open(out_mp3, "wb") as f:
            async for ch in c.stream():
                if ch["type"] == "audio":
                    f.write(ch["data"])
                elif ch["type"] == "WordBoundary":
                    words.append({"word": ch["text"], "start": round(ch["offset"] / 1e7, 3)})
        return words

    # Microsoft throttles bursts ("No audio was received"), most of all when several builds voice at once: retry
    # patiently, with growing pauses (2, 4, 8, 16, 30, 30, 30 s), before giving up.
    tries = 8
    for attempt in range(tries):
        try:
            words = asyncio.run(run())
            if not words:
                raise RuntimeError("no word timings came back")
            return words
        except Exception as e:                                # network, throttling, a dropped socket
            if attempt == tries - 1:
                sys.exit(f"Edge TTS failed after {tries} attempts: {e}. Check internet access to Microsoft's speech "
                         f"service, or wait a few minutes and build again (scenes already voiced are cached).")
            wait = min(30, 2 ** (attempt + 1))
            log(f"    Edge retry {attempt + 1} in {wait} s: {e}")
            time.sleep(wait)


def list_edge_voices(prefix):
    import asyncio
    import edge_tts
    for v in sorted(asyncio.run(edge_tts.list_voices()), key=lambda v: v["ShortName"]):
        if v["ShortName"].lower().startswith(prefix.lower()):
            tags = ", ".join(v.get("VoiceTag", {}).get("VoicePersonalities", []))
            log(f"{v['ShortName']:40} {v['Gender']:7} {tags}")


def fake_scene(ffmpeg, line_texts, out_wav, words_json):
    """A stand-in voice: a quiet tone per line at reading speed, with exact word times. Tests the pipeline, not the voice."""
    parts, words, t = [], [], 0.25
    for text in line_texts:
        toks = tokens(text)
        d = max(1.0, len(toks) / WPS)
        for k, w in enumerate(toks):
            words.append({"word": w, "start": round(t + d * k / max(1, len(toks)), 3)})
        parts.append((t, d))
        t += d + 0.35
    total = t + 0.25
    a = array("h", bytes(2 * int(total * SR)))
    for st, d in parts:
        s0 = int(st * SR)
        for i in range(int(d * SR)):
            a[s0 + i] = int(1500 * math.sin(2 * math.pi * 220 * i / SR))
    write_pcm(out_wav, a)
    words_json.write_text(json.dumps(words), encoding="utf-8")


# ---------------------------------------------------------------------------
# Alignment: first word of each line -> time in the scene audio
# ---------------------------------------------------------------------------
def line_starts(line_tokens, words, audio_len):
    script = [t for toks in line_tokens for t in toks]
    heard = [(tokens(w["word"]) or [""])[0] for w in words]
    sm = difflib.SequenceMatcher(a=script, b=heard, autojunk=False)
    m = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            m[blk.a + k] = blk.b + k
    starts, idx = [], 0
    for li, toks in enumerate(line_tokens):
        t = None
        for j in range(idx, idx + len(toks)):               # first matched word of the line, minus the words before it
            if j in m:
                t = words[m[j]]["start"] - 0.25 * (j - idx)
                break
        starts.append(t)
        idx += len(toks)
    # fill lines Whisper did not match by spreading them between their neighbours by word count
    for i, t in enumerate(starts):
        if t is None:
            prev = next((k for k in range(i - 1, -1, -1) if starts[k] is not None), None)
            nxt = next((k for k in range(i + 1, len(starts)) if starts[k] is not None), None)
            a_t = starts[prev] if prev is not None else 0.0
            b_t = starts[nxt] if nxt is not None else audio_len
            a_i = prev if prev is not None else -1
            b_i = nxt if nxt is not None else len(starts)
            starts[i] = a_t + (b_t - a_t) * (i - a_i) / (b_i - a_i)
    starts[0] = 0.0                                          # the scene audio starts with its first line
    for i in range(1, len(starts)):                         # monotonic, at least 0.8 s per line
        starts[i] = max(starts[i], starts[i - 1] + 0.8)
    return starts


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def srt_time(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("segment", nargs="?", help="segment folder, e.g. module5/animated-video/segment2")
    ap.add_argument("--engine", choices=["edge", "openai"], default="edge", help="voice engine (default: edge, free)")
    ap.add_argument("--voice", help=f"Edge voice (default: the spec's edge_voice, else {EDGE_VOICE})")
    ap.add_argument("--rate", help="Edge speaking rate, e.g. -5%% or +10%% (default: the spec's edge_rate, else " + EDGE_RATE.replace("%", "%%") + ")")
    ap.add_argument("--list-voices", metavar="PREFIX", help="list Edge voices starting with PREFIX (e.g. en-) and exit")
    ap.add_argument("--clean", action="store_true", help="discard cached voice and renders")
    ap.add_argument("--fake-voice", action="store_true", help="stand-in voice, no API calls")
    ap.add_argument("--audio-only", action="store_true", help="stop after the voice track and SRT (skip the render)")
    ap.add_argument("--timeout", type=int, default=4 * 3600, help="seconds to wait for the render")
    a = ap.parse_args()
    if a.list_voices is not None:
        list_edge_voices(a.list_voices)
        return
    if not a.segment:
        ap.error("the segment folder is required")

    folder = Path(a.segment).resolve()
    proj = folder / "scenes"
    if not (proj / "script.json").is_file() or not (proj / "scenes.js").is_file():
        sys.exit(f"{proj} needs script.json and scenes.js: run build_scenes.py first")
    script = json.loads((proj / "script.json").read_text(encoding="utf-8-sig"))
    n = script.get("segment") or re.sub(r"\D", "", folder.name)
    ffmpeg = find_tool("ffmpeg")
    if not ffmpeg:
        sys.exit("ffmpeg not found on PATH")

    build = folder / "_build" / "scenes"
    if a.clean and build.exists():
        shutil.rmtree(build)
    engine = "fake" if a.fake_voice else a.engine
    voice_dir = build / f"voice-{engine}"
    voice_dir.mkdir(parents=True, exist_ok=True)

    spoken = make_spoken(script.get("pronounce") or {})
    notes = " ".join(script.get("voice_notes") or [])
    instructions = TONE_INSTRUCTIONS + (" Voice notes: " + notes if notes else "")
    client = openai_client() if engine == "openai" else None
    edge_voice = a.voice or script.get("edge_voice") or EDGE_VOICE
    a.rate = a.rate or script.get("edge_rate") or EDGE_RATE
    if not re.fullmatch(r"[+-]\d{1,2}%", a.rate):
        sys.exit("--rate / edge_rate looks like +5% or -10%")
    log(f"voice: {engine}" + (f" ({edge_voice}, rate {a.rate})" if engine == "edge"
                              else f" ({TTS_MODEL}, {VOICE})" if engine == "openai" else ""))

    # 1-3: voice per scene, align, new line lengths
    scene_audio = []
    for si, sc in enumerate(script["scenes"], 1):
        lines = [spoken(q["text"]) for q in sc["cues"]]
        text = " ".join(lines)
        if not lines:                                   # the blank intro: silent
            scene_audio.append((None, []))
            continue
        if engine == "openai" and len(text) > MAX_INPUT:          # edge-tts splits long text itself
            sys.exit(f"scene {si} is {len(text)} characters spoken; the TTS limit is {MAX_INPUT}. Split the slide.")
        vkey = [edge_voice, a.rate] if engine == "edge" else [TTS_MODEL, VOICE, instructions] if engine == "openai" else []
        key = hashlib.sha256(json.dumps([engine, vkey, text]).encode()).hexdigest()[:16]
        wav, wj = voice_dir / f"scene{si:02d}-{key}.wav", voice_dir / f"scene{si:02d}-{key}.words.json"
        if not (wav.is_file() and wj.is_file()):
            log(f"scene {si}/{len(script['scenes'])} ({sc['id']}): voicing {len(text)} characters")
            if engine == "fake":
                fake_scene(ffmpeg, lines, wav, wj)
            elif engine == "edge":
                mp3 = voice_dir / f"scene{si:02d}-{key}.mp3"
                words = edge_scene(text, edge_voice, a.rate, mp3)
                to_wav(ffmpeg, mp3, wav)
                mp3.unlink(missing_ok=True)
                wj.write_text(json.dumps(words), encoding="utf-8")
            else:
                raw = voice_dir / f"scene{si:02d}-{key}.raw.wav"
                tts_scene(client, text, instructions, raw)
                to_wav(ffmpeg, raw, wav)
                raw.unlink(missing_ok=True)
                wj.write_text(json.dumps(whisper_words(client, wav)), encoding="utf-8")
        else:
            log(f"scene {si}: cached voice")
        length = seconds(wav)
        starts = line_starts([tokens(t) for t in lines], json.loads(wj.read_text(encoding="utf-8")), length)
        for k in range(1, len(starts)):
            starts[k] = max(starts[k - 1] + 0.3, starts[k] - LEAD)
        pcm = read_pcm(wav)
        clips = []
        for k, q in enumerate(sc["cues"]):
            a0 = int(starts[k] * SR) if k else 0
            a1 = int(starts[k + 1] * SR) if k + 1 < len(starts) else len(pcm)
            clips.append(pcm[a0:a1])
            q["dur"] = round(max(0.3, (a1 - a0) / SR), 3)
            q["gap"] = pause_after(q["text"])
        scene_audio.append((wav, clips))

    # timeline exactly as player.js layout() computes it
    timeline, at = [], 0.0
    for sc, (wav, clips) in zip(script["scenes"], scene_audio):
        c, cues = PAD_BEFORE, []
        for q, clip in zip(sc["cues"], clips):
            cues.append((at + c, at + c + q["dur"], q["text"], clip))
            last = c + q["dur"]
            c = last + q["gap"]
        dur = max(sc.get("minDuration") or 0, (last if sc["cues"] else PAD_BEFORE) + PAD_AFTER)
        timeline.append((at, wav, cues))
        at += dur
    total = at

    # 5a: one voice track + SRT
    track = array("h", bytes(2 * (int(total * SR) + SR)))
    for _, _, cues in timeline:
        for s, _, _, clip in cues:
            s0 = int(s * SR)
            end = min(len(track), s0 + len(clip))
            track[s0:end] = clip[:end - s0]
    raw_track = build / "voice_track.wav"
    write_pcm(raw_track, track)
    norm_track = build / "voice_track_norm.wav"
    subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", str(raw_track), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ar", str(SR), "-ac", "1", str(norm_track)], check=True)
    srt = folder / f"Segment{n}_video.srt"
    k, L = 0, []
    for _, _, cues in timeline:
        for s, e, t, _ in cues:
            k += 1
            L += [str(k), f"{srt_time(s)} --> {srt_time(e)}", t, ""]
    srt.write_text("\n".join(L), encoding="utf-8")
    log(f"voice track {total / 60:.1f} min, {k} subtitle lines; wrote {srt.name}")
    if a.audio_only:
        return

    # 4: rebuild the page with the voice's timings and render it silent
    rproj = build / "project"
    rproj.mkdir(parents=True, exist_ok=True)
    (rproj / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=2), encoding="utf-8")
    shutil.copy(proj / "scenes.js", rproj / "scenes.js")
    if (proj / "intro_outro.js").is_file():
        shutil.copy(proj / "intro_outro.js", rproj / "intro_outro.js")
    else:
        (rproj / "intro_outro.js").unlink(missing_ok=True)
    html = build / "render.html"
    subprocess.run([sys.executable, str(EP.ENGINE / "build_preview.py"), str(rproj), "--out", str(html)], check=True)
    out = build / "render"
    if out.exists():
        shutil.rmtree(out)
    log(f"rendering {total / 60:.1f} min of video at 1080p60 (about {total * 4 / 60:.0f} min of wall time)")
    subprocess.run([sys.executable, str(EP.ENGINE / "render_mp4.py"), str(html), "--out", str(out),
                    "--timeout", str(a.timeout)], check=True)
    silent = next(out.glob("*.mp4"), None)
    if not silent:
        sys.exit("render produced no MP4; see the log above")

    # 5b: mux
    final = folder / f"Segment{n}_video.mp4"
    subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", str(silent), "-i", str(norm_track), "-map", "0:v:0",
                    "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(final)], check=True)
    log(f"wrote {final} ({final.stat().st_size / 1e6:.1f} MB). Watch it before it goes to the content team.")


if __name__ == "__main__":
    main()
