#!/usr/bin/env python3
"""
generate_video.py

Single-script pipeline: takes a folder containing a <name>_narration.md and
one or more .pptx files, produces an MP4 per deck with continuous voice and
Whisper-aligned slide changes.

Approach:
  - One TTS call per deck (not per slide) → consistent voice, no warm-up seams.
  - Whisper word-level timestamps used to find where each slide's narration
    starts in the audio, so slides switch at the right moment.

Usage:
  python module-animator/pipelines/generate_video.py r1/segment1

Dependencies:
  pip install openai
  brew install libreoffice ffmpeg poppler   # macOS
"""

import argparse
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
TTS_MODEL = "gpt-4o-mini-tts"
VOICE = "cedar"
TONE_INSTRUCTIONS = (
    "Speak like a podcast host thinking out loud with a colleague. Warm, "
    "conversational, unhurried. Use natural micro-pauses between phrases. "
    "Let sentences breathe. Avoid announcer cadence or formal narration. "
    "Emphasize the idea, not the word. "
    "Open every narration as if continuing a conversation already in "
    "progress, not announcing the start of one. Keep your voice consistent "
    "across the entire narration. Do not shift register, pitch, or pace "
    "when the text shifts between statements, invitations, and questions. "
    "Treat the whole narration as ONE CONTINUOUS THOUGHT, delivered at a "
    "steady, even, relaxed pace."
)
SLIDE_SEPARATOR = "\n\n"

VIDEO_WIDTH = 1920
VIDEO_HEIGHT = 1080
VIDEO_FPS = 30
SLIDE_RASTER_DPI = 200

TTS_MAX_ATTEMPTS = 4
TTS_BACKOFF_BASE = 2


# ---------------------------------------------------------------------------
# Tool discovery
# ---------------------------------------------------------------------------
def find_tool(name, extra=None):
    if os.name == "nt":
        shim = Path.home() / "scoop" / "shims" / f"{name}.exe"
        if shim.exists():
            return str(shim)
    found = shutil.which(name)
    if found:
        return found
    for c in extra or []:
        if Path(c).exists():
            return c
    sys.exit(
        f"ERROR: '{name}' not found on PATH.\n"
        f"  macOS:  brew install libreoffice ffmpeg poppler\n"
        f"  Ubuntu: sudo apt install libreoffice ffmpeg poppler-utils"
    )


def find_libreoffice():
    return find_tool("soffice", extra=[
        "/Applications/LibreOffice.app/Contents/MacOS/soffice",
        r"C:\Program Files\LibreOffice\program\soffice.exe",
    ])


# ---------------------------------------------------------------------------
# Narration parsing
# ---------------------------------------------------------------------------
def parse_narration(md_path):
    text = md_path.read_text(encoding="utf-8")

    voice_notes = ""
    vn = re.search(r"Voice notes for TTS:\s*\n(.*?)\n---", text, re.DOTALL)
    if vn:
        lines = []
        for line in vn.group(1).split("\n"):
            line = line.strip().lstrip("- ").strip()
            if line:
                lines.append(line)
        voice_notes = " ".join(lines)

    decks = []
    for block in re.split(r"\n## ", text)[1:]:
        nl = block.find("\n")
        if nl < 0:
            continue
        title = block[:nl].strip()
        body = block[nl + 1:]

        src = re.search(r"Source:\s*`([^`]+)`", body)
        if not src:
            continue
        filename = src.group(1).strip()

        slides = []
        for m in re.finditer(
            r"###\s*Slide\s*\d+\s*\n+([\s\S]*?)(?=\n###\s*Slide\s*\d+|\n---|\Z)", body
        ):
            narration = m.group(1).strip()
            if narration == "_(no narration)_":
                narration = ""
            slides.append(narration)

        decks.append({"title": title, "filename": filename, "slides": slides})

    return decks, voice_notes


# ---------------------------------------------------------------------------
# Slide rasterization
# ---------------------------------------------------------------------------
def rasterize_slides(pptx_path, out_dir, soffice):
    out_dir.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [soffice, "--headless", "--convert-to", "pdf",
         "--outdir", str(out_dir), str(pptx_path)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
    )
    pdf_path = out_dir / f"{pptx_path.stem}.pdf"
    if not pdf_path.exists():
        raise RuntimeError(f"LibreOffice did not produce {pdf_path}")
    subprocess.run(
        ["pdftoppm", "-png", "-r", str(SLIDE_RASTER_DPI),
         str(pdf_path), str(out_dir / "slide")],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
    )
    images = sorted(out_dir.glob("slide-*.png"))
    if not images:
        raise RuntimeError(f"No slide images produced for {pptx_path.name}")
    return images


# ---------------------------------------------------------------------------
# TTS
# ---------------------------------------------------------------------------
def generate_tts(client, text, output_path, instructions):
    last_exc = None
    for attempt in range(1, TTS_MAX_ATTEMPTS + 1):
        try:
            with client.audio.speech.with_streaming_response.create(
                model=TTS_MODEL, voice=VOICE, input=text,
                response_format="mp3", instructions=instructions,
            ) as resp:
                resp.stream_to_file(output_path)
            return
        except Exception as exc:
            last_exc = exc
            if attempt == TTS_MAX_ATTEMPTS:
                break
            wait = TTS_BACKOFF_BASE ** attempt
            print(f"      TTS failed ({exc}); retrying in {wait}s...", flush=True)
            time.sleep(wait)
    raise RuntimeError(f"TTS failed after {TTS_MAX_ATTEMPTS} attempts: {last_exc}")


# ---------------------------------------------------------------------------
# Whisper alignment
# ---------------------------------------------------------------------------
def normalize(word):
    return re.sub(r"[^\w]", "", word).lower()


# Narration word B that Whisper folds into the preceding word A as a solid
# contraction: "what is" -> "whats", "you are" -> "youre", "do not" -> "dont".
_CONTRACTION_SUFFIX = {
    "is": "s", "has": "s", "us": "s", "are": "re", "will": "ll",
    "am": "m", "have": "ve", "would": "d", "had": "d", "did": "d", "not": "nt",
}


# Spoken-number vocabulary that narration_tokens can produce. Whisper rewrites
# spoken numbers as digits in many shapes ("seven hundred" -> "700", "the tenth
# of July" -> "10th of july", "twenty twenty-six" -> "2026", "twenty-three point
# six percent" -> "23 6"), so when the ordinary passes fail we retry with all
# numeric content removed from both sides and match on the words around it.
_NUMBER_WORDS = set("""
zero one two three four five six seven eight nine ten eleven twelve thirteen
fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty
sixty seventy eighty ninety hundred thousand million billion
first second third fourth fifth sixth seventh eighth ninth tenth eleventh
twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth
nineteenth twentieth thirtieth point percent oh
""".split())

_HAS_DIGIT = re.compile(r"\d")


def _target_merge(whisper_tok, a, b):
    """True if two narration tokens a, b map to one Whisper token — either run
    together (a+b) or written as a solid contraction ("what is" -> "whats")."""
    if a + b == whisper_tok:
        return True
    suffix = _CONTRACTION_SUFFIX.get(b)
    return suffix is not None and whisper_tok == a + suffix


def narration_tokens(text):
    tokens = []
    for raw in text.replace("-", " ").split():
        n = normalize(raw)
        if n:
            tokens.append(n)
    return tokens


def transcribe(audio_path, client):
    with open(audio_path, "rb") as f:
        resp = client.audio.transcriptions.create(
            model="whisper-1", file=f,
            response_format="verbose_json",
            timestamp_granularities=["word"],
        )
    words = []
    for w in getattr(resp, "words", None) or []:
        txt = w.get("word") if isinstance(w, dict) else getattr(w, "word", None)
        start = w.get("start") if isinstance(w, dict) else getattr(w, "start", None)
        if txt is None or start is None:
            continue
        n = normalize(txt)
        if n:
            words.append((n, float(start)))
    return words


def find_slide_start(whisper_words, narration, search_from=0,
                     min_match=5, max_match=8):
    target_all = narration_tokens(narration)
    if not target_all or not whisper_words:
        return None, None

    lo = min(min_match, len(target_all))
    hi = min(max_match, len(target_all))

    for match_len in range(hi, lo - 1, -1):
        target = target_all[:match_len]

        # Pass 1: exact
        for i in range(search_from, len(whisper_words) - match_len + 1):
            if [w for w, _ in whisper_words[i:i + match_len]] == target:
                return whisper_words[i][1], i + match_len

        # Pass 2: one substitution, first word must anchor
        for i in range(search_from, len(whisper_words) - match_len + 1):
            if whisper_words[i][0] != target[0]:
                continue
            if sum(a != b for a, b in zip(
                [w for w, _ in whisper_words[i:i + match_len]], target
            )) <= 1:
                return whisper_words[i][1], i + match_len

        # Pass 2.5: token-count drift — Whisper splits one word into two
        # ("prework" → "pre"+"work") or folds two into one, including solid
        # contractions ("what is" → "whats", "you are" → "youre").
        for i in range(search_from, len(whisper_words)):
            first_ok = (
                whisper_words[i][0] == target[0]
                or (i + 1 < len(whisper_words)
                    and whisper_words[i][0] + whisper_words[i + 1][0] == target[0])
                or (len(target) > 1
                    and _target_merge(whisper_words[i][0], target[0], target[1]))
            )
            if not first_ok:
                continue
            wi, ti, last_wi, ok = i, 0, i, True
            while ti < match_len and wi < len(whisper_words):
                if whisper_words[wi][0] == target[ti]:
                    last_wi = wi; wi += 1; ti += 1
                elif (wi + 1 < len(whisper_words)
                      and whisper_words[wi][0] + whisper_words[wi + 1][0] == target[ti]):
                    last_wi = wi + 1; wi += 2; ti += 1
                elif (ti + 1 < match_len
                      and _target_merge(whisper_words[wi][0], target[ti], target[ti + 1])):
                    last_wi = wi; wi += 1; ti += 2
                else:
                    ok = False; break
            if ok and ti == match_len:
                return whisper_words[i][1], last_wi + 1

        # Pass 3: edit-tolerant (one insertion or deletion)
        for i in range(search_from, len(whisper_words) - 1):
            if whisper_words[i][0] != target[0]:
                continue
            window = [w for w, _ in whisper_words[i:i + match_len + 2]]
            wi, ti, edits, last_wi = 0, 0, 0, -1
            while wi < len(window) and ti < len(target):
                if window[wi] == target[ti]:
                    last_wi = wi; wi += 1; ti += 1
                elif edits < 1:
                    if wi + 1 < len(window) and window[wi + 1] == target[ti]:
                        wi += 1; edits += 1
                    elif ti + 1 < len(target) and window[wi] == target[ti + 1]:
                        ti += 1; edits += 1
                    else:
                        break
                else:
                    break
            if ti >= match_len - 1 and last_wi >= 0:
                return whisper_words[i][1], i + last_wi + 1

    return None, None


def find_slide_start_ignoring_numbers(whisper_words, narration, search_from=0):
    """Fallback for slide openings that contain a number. Drops digit tokens
    from the Whisper stream and number words from the narration, runs the
    ordinary passes on what remains, then maps the hit back to the original
    stream. Returns (timestamp, next_search_index) like find_slide_start."""
    idx = [i for i, (tok, _) in enumerate(whisper_words) if not _HAS_DIGIT.search(tok)]
    kept = [whisper_words[i] for i in idx]
    kept_from = sum(1 for i in idx if i < search_from)

    tokens = narration_tokens(narration)
    leading = 0
    while leading < len(tokens) and tokens[leading] in _NUMBER_WORDS:
        leading += 1
    stripped = " ".join(t for t in tokens if t not in _NUMBER_WORDS)
    if not stripped:
        return None, None

    ts, kept_end = find_slide_start(kept, stripped, search_from=kept_from)
    if ts is None:
        return None, None

    first_kept = next(k for k in range(kept_from, len(kept)) if kept[k][1] == ts)
    first = idx[first_kept]
    if leading:
        # The slide opens with a spoken number; land on Whisper's digit token(s).
        while first > 0 and _HAS_DIGIT.search(whisper_words[first - 1][0]):
            first -= 1
    return whisper_words[first][1], idx[kept_end - 1] + 1


def compute_boundaries(whisper_words, narrations, audio_duration):
    boundaries = [0.0]
    search_idx = 0
    for i in range(1, len(narrations)):
        if not narrations[i].strip():
            boundaries.append(boundaries[-1])
            continue
        ts, end_idx = find_slide_start(whisper_words, narrations[i], search_from=search_idx)
        if ts is None:
            ts, end_idx = find_slide_start_ignoring_numbers(
                whisper_words, narrations[i], search_from=search_idx)
        if ts is None:
            wanted = " ".join(narration_tokens(narrations[i])[:8])
            heard = " ".join(w for w, _ in whisper_words[search_idx:search_idx + 12])
            raise RuntimeError(
                f"Could not locate slide {i + 1} in Whisper transcription.\n"
                f"  narration opens: {wanted}\n"
                f"  whisper from token {search_idx}: {heard}"
            )
        if ts <= boundaries[-1]:
            raise RuntimeError(
                f"Slide {i + 1} boundary ({ts:.2f}s) is not after slide {i} "
                f"({boundaries[-1]:.2f}s) — alignment drifted."
            )
        boundaries.append(ts)
        search_idx = end_idx
    for i, b in enumerate(boundaries):
        if b >= audio_duration:
            raise RuntimeError(
                f"Slide {i + 1} boundary ({b:.2f}s) is at or past audio end "
                f"({audio_duration:.2f}s)."
            )
    return boundaries


def audio_duration(path, ffmpeg):
    probe = "ffprobe"
    if os.name == "nt":
        probe = str(Path(ffmpeg).parent / "ffprobe.exe")
    cmd = [probe, "-v", "error", "-show_entries", "format=duration",
           "-of", "default=noprint_wrappers=1:nokey=1", str(path)]
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode == 0:
        return float(r.stdout.decode().strip())
    r2 = subprocess.run([ffmpeg, "-i", str(path), "-f", "null", "-"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)",
                  r2.stderr.decode(errors="replace"))
    if m:
        h, mi, s = m.groups()
        return int(h) * 3600 + int(mi) * 60 + float(s)
    raise RuntimeError(f"Could not determine duration of {path}")


# ---------------------------------------------------------------------------
# Video assembly
# ---------------------------------------------------------------------------
def build_video(images, audio_path, boundaries, dur, output, ffmpeg, tail=0.7):
    durations = []
    for i in range(len(boundaries)):
        end = boundaries[i + 1] if i + 1 < len(boundaries) else dur
        durations.append(end - boundaries[i])
    durations[-1] += tail

    seq_file = output.parent / "_image_sequence.txt"
    with seq_file.open("w", encoding="utf-8") as f:
        for img, d in zip(images, durations):
            safe = str(img.resolve()).replace("\\", "/").replace("'", r"'\''")
            f.write(f"file '{safe}'\nduration {d:.3f}\n")
        last = str(images[-1].resolve()).replace("\\", "/").replace("'", r"'\''")
        f.write(f"file '{last}'\n")

    total = dur + tail
    vf = (
        f"scale={VIDEO_WIDTH}:{VIDEO_HEIGHT}:force_original_aspect_ratio=decrease,"
        f"pad={VIDEO_WIDTH}:{VIDEO_HEIGHT}:(ow-iw)/2:(oh-ih)/2:color=white,"
        f"format=yuv420p,fps={VIDEO_FPS}"
    )
    cmd = [
        ffmpeg, "-y",
        "-f", "concat", "-safe", "0", "-i", str(seq_file),
        "-i", str(audio_path),
        "-vf", vf,
        "-af", f"apad=pad_dur={tail}",
        "-t", f"{total:.3f}",
        "-c:v", "libx264", "-tune", "stillimage", "-preset", "medium", "-crf", "20",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
        str(output),
    ]
    r = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    if r.returncode != 0:
        sys.stderr.write(r.stderr.decode(errors="replace"))
        raise RuntimeError(f"ffmpeg failed building {output.name}")
    seq_file.unlink(missing_ok=True)


# ---------------------------------------------------------------------------
# Per-deck driver
# ---------------------------------------------------------------------------
def process_deck(deck, folder, instructions, clean, client, soffice, ffmpeg):
    import json

    pptx_path = folder / deck["filename"]
    stem = pptx_path.stem
    print(f"\n=== {deck['title']} ({pptx_path.name}) ===", flush=True)

    build_dir = folder / "_build" / stem
    if clean and build_dir.exists():
        shutil.rmtree(build_dir)
    (build_dir / "images").mkdir(parents=True, exist_ok=True)
    (build_dir / "audio").mkdir(parents=True, exist_ok=True)

    # 1. Rasterize slides (cached if images already exist).
    images = sorted((build_dir / "images").glob("slide-*.png"))
    if images:
        print(f"  [1/5] Using cached slide images ({len(images)}).", flush=True)
    else:
        print("  [1/5] Rasterizing slides...", flush=True)
        images = rasterize_slides(pptx_path, build_dir / "images", soffice)

    narrations = deck["slides"]
    count = min(len(images), len(narrations))
    if len(images) != len(narrations):
        print(f"  WARNING: {len(images)} images vs {len(narrations)} narration blocks; "
              f"using first {count}.", flush=True)
    images, narrations = images[:count], narrations[:count]

    # 2. TTS (cached if audio already exists and looks healthy).
    deck_text = SLIDE_SEPARATOR.join(n.strip() for n in narrations if n.strip())
    word_count = len(deck_text.split())
    char_count = len(deck_text)
    min_expected = word_count / 200 * 60  # seconds, assuming 200 wpm max

    audio_path = build_dir / "audio" / "deck.mp3"
    if audio_path.exists() and not clean:
        dur = audio_duration(audio_path, ffmpeg)
        print(f"  [2/5] Using cached audio ({dur:.2f}s).", flush=True)
        if dur < min_expected * 0.5:
            print(f"  WARNING: Cached audio ({dur:.2f}s) looks short for {word_count} words "
                  f"({char_count} chars). Run with --clean to regenerate.", flush=True)
    else:
        print(f"  [2/5] Generating TTS ({count} slides, {word_count} words, "
              f"{char_count} chars, ~{min_expected:.0f}s expected)...", flush=True)
        generate_tts(client, deck_text, audio_path, instructions)
        dur = audio_duration(audio_path, ffmpeg)
        if dur < min_expected * 0.5:
            print(f"  WARNING: TTS produced {dur:.2f}s but expected ~{min_expected:.0f}s "
                  f"for {word_count} words ({char_count} chars). Input may be truncated.",
                  flush=True)
        print(f"         Duration: {dur:.2f}s", flush=True)

    # 3. Whisper (cached).
    whisper_cache = build_dir / "audio" / "whisper.json"
    if whisper_cache.exists() and not clean:
        words = [(w, t) for w, t in json.loads(whisper_cache.read_text())]
        print(f"  [3/5] Using cached Whisper transcription ({len(words)} words).", flush=True)
    else:
        print("  [3/5] Transcribing with Whisper...", flush=True)
        words = transcribe(audio_path, client)
        whisper_cache.write_text(json.dumps(words))
        print(f"         {len(words)} words detected.", flush=True)

    print("  [4/5] Computing slide boundaries...", flush=True)
    boundaries = compute_boundaries(words, narrations, dur)
    for i, b in enumerate(boundaries):
        print(f"         Slide {i + 1}: {b:.2f}s", flush=True)

    print("  [5/5] Building video...", flush=True)
    output = folder / f"{stem}.mp4"
    build_video(images, audio_path, boundaries, dur, output, ffmpeg)
    print(f"  ✓ {output}  ({output.stat().st_size / 1e6:.1f} MB)", flush=True)
    return output


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
def main():
    parser = argparse.ArgumentParser(
        description="Generate slide video from a folder containing *_narration.md and .pptx files."
    )
    parser.add_argument("folder", type=Path, help="Folder with assets (e.g. r1/)")
    parser.add_argument("--clean", action="store_true",
                        help="Delete cached build artifacts and regenerate everything")
    args = parser.parse_args()

    folder = args.folder.resolve()
    if not folder.is_dir():
        sys.exit(f"ERROR: {folder} is not a directory.")

    if not os.environ.get("OPENAI_API_KEY"):
        sys.exit("ERROR: OPENAI_API_KEY is not set.")

    narration_files = list(folder.glob("*_narration.md"))
    if not narration_files:
        sys.exit(f"ERROR: No *_narration.md file found in {folder}.")
    if len(narration_files) > 1:
        sys.exit(
            f"ERROR: Multiple *_narration.md files found in {folder}:\n"
            + "\n".join(f"  {f.name}" for f in narration_files)
            + "\nKeep only one."
        )

    try:
        from openai import OpenAI
    except ImportError:
        sys.exit("ERROR: openai not installed. Run: pip install 'openai>=1.12'")

    soffice = find_libreoffice()
    ffmpeg = find_tool("ffmpeg")
    find_tool("pdftoppm")

    narration_path = narration_files[0]
    decks, voice_notes = parse_narration(narration_path)
    if not decks:
        sys.exit(f"ERROR: No decks parsed from {narration_path.name}.")

    missing = [d["filename"] for d in decks if not (folder / d["filename"]).exists()]
    if missing:
        sys.exit(f"ERROR: Missing PPTX file(s) in {folder}: {', '.join(missing)}")

    instructions = TONE_INSTRUCTIONS
    if voice_notes:
        instructions = f"{TONE_INSTRUCTIONS} {voice_notes}"

    print(f"Folder:     {folder}")
    print(f"Narration:  {narration_path.name}")
    print(f"Decks:      {len(decks)}")

    client = OpenAI()
    outputs = []
    for deck in decks:
        out = process_deck(deck, folder, instructions, args.clean, client, soffice, ffmpeg)
        outputs.append(out)

    print("\nDone:")
    for out in outputs:
        print(f"  {out}")
    print(f"\nBuild files in {folder / '_build'} — safe to delete.")


if __name__ == "__main__":
    main()
