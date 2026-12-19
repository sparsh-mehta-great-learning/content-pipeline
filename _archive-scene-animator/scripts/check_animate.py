#!/usr/bin/env python3
"""
check_animate.py: verify an animated segment before a human looks at it.

    python check_animate.py release14/segment2            # JSON report, exit 1 on any error
    python check_animate.py release14/segment2 --review   # also print the subtitle flow sheet (scene boundaries, questions)

Runs three families of checks on segment{N}/segment{N}.yaml and segment{N}/scenes/:

1. Narration, per scene (the Pulse rules, references/writing.md; same as pulse-module's check_segment.py):
   ERROR  em/en dash, contrastive construction, evaluative filler, hands-on in narration, a production artefact,
          a generic source reference, arc vocabulary, a numbered segment, eye-direction, two scenes that open with
          the same five words, segment over 8 minutes at 150 wpm
   WARN   label-like opener, self-correction, digits, scene under 60 s or over 150 s, missing first-person plural,
          second person three times or more
   (Pulse's "no digit in the first eight words" rule existed for Whisper alignment; the animated pipeline needs no
   alignment, so it is not checked.)
2. Subtitles (scene-animator's scripts/check_script.py over scenes/script.json): line length, timing, straight quotes,
   dashes, contrast, filler, logic flow of answers and questions. Its ERRORs are errors here. Its connector-variety
   WARNs stay warnings: Pulse narration opens scenes per references/writing.md, "Narration: openers".
3. The build: script.json in step with the yaml (rerun build_scenes.py if not), every line has a beat, scenes.js
   defines every scene and no stub is left, Segment{N}_video.html newer than scenes.js and script.json.

The visual checks (overlaps, bounds, scene errors at runtime) are scripts/verify.py; run them too.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build_scenes as B  # noqa: E402
from narrationrules import ARC, GENERIC_SOURCE, HANDS_ON, PRODUCTION, SEGMENT_NUMBER, label_opener, snippet  # noqa: E402
from textrules import CONTRASTIVE, EVALUATIVE, scan_deixis, scan_self_correction, voice_counts  # noqa: E402

WPM = 150


def narration_checks(spec, errors, warnings):
    no_we = 0
    nars = [s["narration"] for s in spec["slides"]]
    for i, nar in enumerate(nars, 1):
        low = nar.lower()
        if "—" in nar:
            errors.append(f"scene {i} narration: em dash")
        if "–" in nar:
            errors.append(f"scene {i} narration: en dash")
        for pat, name in CONTRASTIVE:
            m = re.search(pat, low)
            if m:
                errors.append(f"scene {i} narration: contrastive construction ({name}): \"{nar[max(0, m.start() - 10):m.end() + 10].strip()}\"")
        for w in EVALUATIVE:
            if re.search(rf"\b{re.escape(w)}\b", low):
                errors.append(f"scene {i} narration: evaluative filler '{w}'")
        for group, kind in ((HANDS_ON, "hands-on exercise"), (PRODUCTION, "production artefact"),
                            (GENERIC_SOURCE, "generic source reference"), (ARC, "arc vocabulary spoken"),
                            (SEGMENT_NUMBER, "numbered segment")):
            for pat, name in group:
                m = re.search(pat, low)
                if m:
                    errors.append(f"scene {i} narration: {kind} ({name}): \"{snippet(nar, m)}\"")
                    break
        for name, hit in scan_deixis(nar):
            errors.append(f"scene {i} narration: directs the eye ({name}): \"{hit}\"")
        for name, hit in scan_self_correction(nar):
            warnings.append(f"scene {i} narration: self-correction or filler ({name}): \"{hit}\"")
        op = label_opener(nar)
        if op:
            warnings.append(f"scene {i}: opener reads as a label ({op[1]}): \"{op[0]}\"")
        secs = len(nar.split()) / WPM * 60
        if secs < 60:
            warnings.append(f"scene {i}: {len(nar.split())} words, {secs:.0f}s, under the 60s floor")
        if secs > 150:
            warnings.append(f"scene {i}: {len(nar.split())} words, {secs:.0f}s, over the 150s ceiling")
        if re.search(r"\d", nar):
            warnings.append(f"scene {i}: digits in narration; spell numbers out (the subtitle shows what the voice says)")
        we, you = voice_counts(nar)
        no_we += we == 0
        if you >= 3:
            warnings.append(f"scene {i}: second person {you} times; the narration speaks as we")
    if nars and no_we * 2 >= len(nars):
        warnings.append(f"first-person plural absent from {no_we} of {len(nars)} scenes")
    seen = {}
    for i, nar in enumerate(nars, 1):
        key = " ".join(re.sub(r"[^\w\s]", "", nar.lower()).split()[:5])
        if key in seen:
            errors.append(f"scenes {seen[key]} and {i} open with the same five words: \"{key}\"")
        seen.setdefault(key, i)
    words = sum(len(n.split()) for n in nars)
    if words / WPM > 8:
        errors.append(f"segment runs {words / WPM:.1f} min at {WPM} wpm, cap is 8")
    return words


def subtitle_checks(proj, errors, warnings, review):
    import os
    env = dict(os.environ, PYTHONUTF8="1", PYTHONIOENCODING="utf-8")   # Windows: the child would print cp1252
    r = subprocess.run([sys.executable, str(HERE / "check_script.py"), str(proj)] + (["--review"] if review else []),
                       capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    sheet = []
    for line in r.stdout.splitlines():
        if line.startswith("ERROR "):
            errors.append("subtitles: " + line[6:].strip())
        elif line.startswith("WARN "):
            msg = line[5:].strip()
            if "no \"beat\"" in msg:
                continue                                  # reported once, below, as an error
            warnings.append("subtitles: " + msg)
        elif review:
            sheet.append(line)
    if r.returncode not in (0, 1):
        errors.append(f"check_script.py failed: {r.stderr.strip()[-400:]}")
    return sheet


def build_checks(spec, folder, proj, errors, warnings):
    sj, js = proj / "script.json", proj / "scenes.js"
    if not sj.is_file():
        errors.append(f"{sj} missing: run build_scenes.py")
        return None
    script = json.loads(sj.read_text(encoding="utf-8-sig"))
    want = B.to_script(spec)
    have_ids = [s["id"] for s in script["scenes"]]
    if have_ids != [s["id"] for s in want["scenes"]] or \
            [[q["text"] for q in s["cues"]] for s in script["scenes"]] != [[q["text"] for q in s["cues"]] for s in want["scenes"]] or \
            [(s["title"], s["tagline"]) for s in script["scenes"]] != [(s["title"], s["tagline"]) for s in want["scenes"]]:
        errors.append("scenes/script.json is out of step with the yaml (or was edited by hand): rerun build_scenes.py. "
                      "Edits made in the page come back as a saved script.json; copy their text into the yaml cues, never into script.json")
    nob = [f"{s['id']}:{k}" for s in script["scenes"] for k, q in enumerate(s["cues"], 1) if not (q.get("beat") or "").strip()]
    if nob:
        errors.append(f"{len(nob)} lines without a beat (first: {', '.join(nob[:5])}): write a `cues:` block per slide in the yaml")
    if not js.is_file():
        errors.append(f"{js} missing")
        return script
    src = js.read_text(encoding="utf-8")
    for i in have_ids:
        if f"SCENES.{i}" not in src and f'SCENES["{i}"]' not in src:
            errors.append(f"scenes.js has no SCENES.{i}")
    stubs = re.findall(r"SCENES\.(\w+) = \{ build\(h\) \{ return \{\}; \}, update\(h, s\) \{ \} \};", src)
    if stubs:
        errors.append(f"scenes.js still has {len(stubs)} stub scene(s): {', '.join(stubs[:8])}")
    if "Date.now" in src or "requestAnimationFrame" in src or "setTimeout" in src:
        errors.append("scenes.js uses Date.now / requestAnimationFrame / setTimeout; update() must be a pure function of h.t")
    vf = proj / "voice.json"
    if not vf.is_file():
        warnings.append("scenes/voice.json missing: the page has no voice. Run build_scenes.py without --no-voice before the gate")
    else:
        v = json.loads(vf.read_text(encoding="utf-8"))
        stale = [s["id"] for s in script["scenes"] if (v.get("scenes", {}).get(s["id"], {}).get("texts") != [q["text"] for q in s["cues"]])]
        if stale:
            errors.append(f"the voice is out of date for scene(s) {', '.join(stale)}: rerun build_scenes.py")
    html = folder / f"Segment{spec['segment']}_video.html"
    if not html.is_file():
        errors.append(f"{html.name} missing: run build_scenes.py")
    elif html.stat().st_mtime + 1 < max(js.stat().st_mtime, sj.stat().st_mtime):
        errors.append(f"{html.name} is older than scenes.js or script.json: rerun build_scenes.py")
    return script


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    review = "--review" in sys.argv[1:]
    if len(args) != 1:
        sys.exit(__doc__)
    try:
        spec, path = B.load_spec(args[0])
        spec = B.validate(spec)
    except B.SpecError as e:
        print(json.dumps({"errors": [f"SPEC ERROR: {e}"], "warnings": [], "info": {}}, indent=2))
        sys.exit(1)
    folder = path.parent
    proj = folder / "scenes"
    errors, warnings = [], []
    words = narration_checks(spec, errors, warnings)
    script = build_checks(spec, folder, proj, errors, warnings)
    sheet = subtitle_checks(proj, errors, warnings, review) if script else []
    info = {"scenes": len(spec["slides"]), "narration_words": words, "runtime_minutes_at_150wpm": round(words / WPM, 2)}
    if script:
        info["subtitle_lines"] = sum(len(s["cues"]) for s in script["scenes"])
        info["longest_line"] = max((len(q["text"]) for s in script["scenes"] for q in s["cues"]), default=0)
    print(json.dumps({"errors": errors, "warnings": warnings, "info": info}, indent=2, ensure_ascii=False))
    if review and sheet:
        print("\n".join(sheet))
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
