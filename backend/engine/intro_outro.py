#!/usr/bin/env python3
"""intro_outro.py: the speaker intro (text) and the outro slide (animated, voiced) for any video.

USUAL WAY: they are part of the segment's own video. Put Segment{N}_intro.txt and outro.yaml in <segment>/intro_outro/
and run build_scenes.py on the segment: the video becomes blank intro slot + segment + outro (with the gray avatar
PIP box). build_scenes.py calls check_intro(), intro_script(), outro_parts() and outro_js() below.

The commands below are for checking an intro on its own, or for a STAND-ALONE outro video:

Design principles and the full method: references/intro-outro.md. Read it before writing either.

    python backend/engine/intro_outro.py check-intro  <video>/intro_outro/Segment7_intro.txt
    python backend/engine/intro_outro.py outro        <video>/intro_outro/outro_slide            # writes spec + scenes.js
    python backend/engine/intro_outro.py outro        <video>/intro_outro/outro_slide --build    # + voice, HTML, checks, copy

`outro` reads <folder>/outro.yaml (template: knowledge/templates/outro-example.yaml) and writes, in the same folder:
    segment{N}.yaml        the pipeline spec (one numbered_list scene, scene id "outro")
    scenes/scenes.js       the animation: principle cards left, known -> unknown top right, gray PIP box bottom right
With --build it then runs build_scenes.py (Edge voice), check_animate.py and verify.py check, and copies the player
to ../Segment{N}_outro_video.html. For the MP4: python backend/engine/generate_scene_video.py <folder> (needs ffmpeg).

Exit code 1 on any ERROR. WARNs are printed and must be read.
"""
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import yaml

import sys as _sys; _sys.path.insert(0, str(Path(__file__).resolve().parent))
import engine_paths as EP  # noqa: E402
from textrules import EVALUATIVE, scan_deixis, straight, word_hits  # noqa: E402
from narrationrules import ARC, GENERIC_SOURCE, HANDS_ON, PRODUCTION, SEGMENT_NUMBER, scan_craft  # noqa: E402
from check_script import META, META_RE  # noqa: E402
SKILL = EP.BACKEND

WORDS_MIN, WORDS_MAX = 65, 88          # about 30 s at the pipeline's pace
FORWARD = r"\b(next video|next segment|next module|next lesson|up next|in the next|coming up|previous video|last video|earlier video)\b"
CONTRAST = r"\bnot just\b|\brather than just\b|\bisn'?t\b[^.]*,\s*it'?s\b|\bnot about\b[^.]*\bbut\b"
# Intro and outro tells on top of the shared narration rules (WARN). Machine words such as "leverage" and "delve" are
# ERRORs through narrationrules.scan_craft; "harness" is allowed there, because a harness is a subject this skill teaches.
AI_TELLS = r"\b(the way through|let's dive|dive in|in today's|journey|unlock|game plan)\b"
BAD_OPENER = r"^(so|but|and|yes|no|now|then|that|this|it|that's|it's|here's)\b"


class Report:
    def __init__(self):
        self.errors, self.warns = [], []

    def err(self, m): self.errors.append(m)
    def warn(self, m): self.warns.append(m)

    def done(self, what):
        for m in self.errors: print("ERROR", m)
        for m in self.warns: print("WARN ", m)
        print(f"{what}: {len(self.errors)} error(s), {len(self.warns)} warning(s)")
        return 1 if self.errors else 0


def lint_spoken(text, r, kind):
    """Rules shared by the intro script and the outro voice-over (references/intro-outro.md, "Shared by both"): the
    narration rules the segment's scenes get from check_animate.py, plus the length and stand-alone rules."""
    text = straight(text)                  # "isn’t" is checked like "isn't"
    words = len(text.split())
    if not WORDS_MIN <= words <= WORDS_MAX:
        r.warn(f"{kind}: {words} words; aim for {WORDS_MIN}-{WORDS_MAX} (about 30 s)")
    if re.search(r"[—–]| - ", text): r.err(f"{kind}: dash; use a comma, colon or full stop")
    if re.search(r"\d", text): r.err(f"{kind}: digit; spell numbers as spoken")
    if re.search(FORWARD, text, re.I): r.err(f"{kind}: points to another video; intros and outros must stand alone")
    for w in word_hits(text, EVALUATIVE):
        r.err(f"{kind}: evaluative filler \"{w}\"")
    m = re.search(CONTRAST, text, re.I)
    if m: r.err(f"{kind}: contrastive construction \"{m.group(0)}\"")
    # the narration rules the segment's own scenes get (check_animate.py): eye direction, production and source
    # vocabulary, first person, machine words, generated-sounding phrases, passive voice, sentence length
    for name, hit in scan_deixis(text):
        r.err(f"{kind}: directs the eye ({name}): \"{hit}\"")
    low = text.lower()
    for m in [m for m in META if m in low] + [name for rx, name in META_RE if rx.search(low)]:
        r.err(f"{kind}: meta-commentary \"{m}\": say what happens instead")
    for group, what in ((HANDS_ON, "hands-on exercise"), (PRODUCTION, "production vocabulary"),
                        (GENERIC_SOURCE, "generic source reference"), (ARC, "arc vocabulary spoken"),
                        (SEGMENT_NUMBER, "numbered segment")):
        for pat, name in group:
            m = re.search(pat, low)
            if m:
                r.err(f"{kind}: {what} ({name}): \"{text[max(0, m.start() - 12):m.end() + 12].strip()}\"")
                break
    for level, msg in scan_craft(text):
        (r.err if level == "error" else r.warn)(f"{kind}: {msg}")
    m = re.search(AI_TELLS, text, re.I)
    if m: r.warn(f"{kind}: stock phrase \"{m.group(0)}\" reads as machine-written; say it plainly")
    you = len(re.findall(r"\byour?\b", text, re.I))
    if you > 2: r.warn(f"{kind}: 'you/your' {you} times; speak as we, with at most two asides to the viewer")
    if not re.search(r"\b(we|we'?ll|we'?ve|we'?re|us|our|let'?s)\b", text, re.I):
        r.warn(f"{kind}: no 'we'; the narration speaks as we")
    return words


# --------------------------------------------------------------------------------------------- intro
def check_intro(path):
    r = Report()
    t = Path(path).read_text(encoding="utf-8")
    m = re.search(r"SCRIPT[^\n]*\n(.+?)(\n\s*\n|\Z)", t, re.S)
    if not m:
        r.err("no 'SCRIPT (as spoken)' block; use knowledge/templates/intro-template.txt")
        return r.done("intro")
    script = " ".join(m.group(1).split())
    for part in ("Hello", "Why it matters", "The easy way through"):
        if not re.search(rf"^\s*\d\.\s*{part}:", t, re.M):
            r.err(f"STRUCTURE is missing the part '{part}'")
    first = re.split(r"(?<=[.!?])\s+", script)
    if not re.match(r"^(hi|hello|hey)\b", script, re.I):
        r.warn("the intro should open with a short greeting (Hello part)")
    if len(first) > 1 and len(first[0].split()) > 6:
        r.warn("keep the greeting to one short sentence; the stakes come straight after it")
    lint_spoken(script, r, "intro")
    return r.done(f"intro {Path(path).name}")


# --------------------------------------------------------------------------------------------- outro
SCENES_JS = r"""/* Outro: Key principles. Generated by backend/engine/intro_outro.py from outro.yaml: edit that file, not this one.
 * Bottom-right corner: a gray PIP placeholder box, x 1450-1920, y 820-1080 (470 x 260, flush with the frame edges,
 * black at 20% opacity = #CCCCCC on white, as in the slide template). The speaker's avatar PIP is laid over it later. */
(function () {
  const C = GL.C;
  const CFG = __CFG__;
  const N = CFG.points.length;
  const ROW_X = 100, ROW_W = 1190, ROW_H = 140, GAP = 32;
  const ROW_Y0 = 225 + (4 - N) * (ROW_H + GAP) / 2;   // a three-card list sits centred on the same band
  const PX = 1585;                                     // right panel centre, above the PIP corner
  const PIP = { x: 1450, y: 820, w: 470, h: 260 };     // the avatar PIP placeholder (matches the slide template)

  function fileCard(h, cx, cy, w, hh, text, o = {}) {
    const g = h.group();
    h.card(cx, cy, w, hh, { r: 16, fill: o.fill || C.white, stroke: o.stroke || C.tint2, sw: 2, parent: g });
    h.el('rect', { x: cx - w / 2 + 16, y: cy - hh / 2 + 16, width: 10, height: hh - 32, rx: 5, fill: o.accent || C.blue }, g);
    if (text) h.label(text, cx + 12, cy, { size: o.size || 26, weight: 600, color: o.color || C.ink, parent: g });
    return g;
  }

  SCENES.outro = {
    build(h) {
      // gray PIP placeholder, on screen for the whole outro; data-pip exempts it from verify.py's frame-area check
      h.el('rect', { x: PIP.x, y: PIP.y, width: PIP.w, height: PIP.h, fill: '#000000', 'fill-opacity': 0.2, 'data-pip': '1' });
      const rows = CFG.points.map(([head, body], i) => {
        const cy = ROW_Y0 + ROW_H / 2 + i * (ROW_H + GAP), cx = ROW_X + ROW_W / 2;
        const g = h.group();
        h.card(cx, cy, ROW_W, ROW_H, { r: 22, parent: g });
        h.circle(ROW_X + 70, cy, 34, { fill: C.navy, parent: g });
        h.label(String(i + 1), ROW_X + 70, cy + 1, { size: 32, weight: 700, color: C.white, parent: g });
        h.label(head, ROW_X + 130, cy - 25, { size: 34, weight: 700, color: C.navy, anchor: 'start', parent: g });
        h.label(body, ROW_X + 130, cy + 27, { size: 25, weight: 500, color: C.ink, anchor: 'start', parent: g });
        const ring = h.el('rect', { x: ROW_X, y: cy - ROW_H / 2, width: ROW_W, height: ROW_H, rx: 22,
          fill: 'none', stroke: C.blue, 'stroke-width': 4 });
        return { g, ring };
      });
      const known = fileCard(h, PX, 300, 430, 104, CFG.known, { size: CFG.known.length > 16 ? 24 : 27 });
      const arrow = h.dotted(`M${PX},362 L${PX},418`, { color: C.tint3, w: 6 });
      const head = h.el('path', { d: `M${PX - 14},414 L${PX},434 L${PX + 14},414`, fill: 'none', stroke: C.tint3,
        'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const stack = [2, 1, 0].map(k => fileCard(h, PX - k * 22, 580 - k * 18, 430, 104, k === 0 ? CFG.unknown : '',
        { fill: k === 0 ? C.white : C.tint1, accent: k === 0 ? C.navy : C.tint3, size: CFG.unknown.length > 16 ? 24 : 27 }));
      const check = h.badge(PX + 195, 536, 'ok', 30);
      return { rows, known, arrow, head, stack, check };
    },
    update(h, s) {
      const Q = CFG.q;
      s.rows.forEach((r, i) => {
        const a = Q['p' + (i + 1)];
        const p = h.seg(a[0], a[1] + 0.1, 0.7, 'out');
        h.set(r.g, { y: 24 * (1 - p), o: p });
        h.set(r.ring, { o: 0.9 * h.seg(Q.output[0], Q.output[1], 0.8) });
      });
      const pk = h.seg(Q.known[0], Q.known[1] + 0.1, 0.7, 'out');
      h.set(s.known, { y: 20 * (1 - pk), o: pk });
      const pa = h.seg(Q.unknown[0], Q.unknown[1], 0.7);
      h.draw(s.arrow, pa);
      h.set(s.arrow, { o: pa > 0 ? 1 : 0 });
      h.set(s.head, { o: h.seg(Q.unknown[0], Q.unknown[1] + 0.5, 0.3) });
      s.stack.forEach((c, j) => {
        const p = h.seg(Q.unknown[0], Q.unknown[1] + 0.5 + j * 0.2, 0.6, 'out');
        h.set(c, { y: 20 * (1 - p), o: p });
      });
      // Fade and drop only: a CSS scale on an SVG group scales from the canvas origin and flies off screen.
      const pc = h.seg(Q.output[0], Q.output[1] + 0.3, 0.6, 'back');
      h.set(s.check, { y: -18 * (1 - pc), o: Math.min(1, pc * 1.5) });
    }
  };
})();
"""


def parse_show(show):
    """'p1', 'p1+p2@0.8', 'known' -> [(name, offset)]"""
    out = []
    for part in str(show or "").split("+"):
        part = part.strip()
        if part:
            name, _, off = part.partition("@")
            out.append((name.strip(), float(off or 0)))
    return out


def intro_script(path):
    """The spoken paragraph of an intro file (its 'SCRIPT (as spoken)' block), or '' if there is none."""
    m = re.search(r"SCRIPT[^\n]*\n(.+?)(\n\s*\n|\Z)", Path(path).read_text(encoding="utf-8"), re.S)
    return " ".join(m.group(1).split()) if m else ""


def outro_parts(c, r, video_title=None):
    """Check an outro.yaml (already loaded) and turn it into the outro scene.

    Returns (slide, cfg): `slide` is one spec slide (scene id "outro") that build_scenes.to_script() reads like any
    other, `cfg` feeds outro_js(). Returns None when the yaml breaks a rule (the reasons are in r.errors).
    video_title: the main video's title when the outro is part of the segment's own video (then outro.yaml
    needs no module, segment or video_title)."""
    need = ("known", "unknown", "points", "cues") + (() if video_title else ("module", "segment", "video_title"))
    for k in need:
        if k not in c: r.err(f"outro.yaml: missing '{k}'")
    if r.errors: return None
    video_title = c.get("video_title") or video_title

    pts = c["points"]
    if not 3 <= len(pts) <= 4: r.err(f"{len(pts)} points; use 3 or 4 (they must fit beside the PIP)")
    for i, p in enumerate(pts, 1):
        head, body = str(p.get("head", "")).strip(), str(p.get("body", "")).strip()
        if not 2 <= len(head.split()) <= 5 or head.endswith("."):
            r.err(f"point {i} head '{head}': a label of 2-5 words, no full stop")
        if not re.match(r"^[A-Z]", body) or not body.endswith((".", "!", "?")):
            r.err(f"point {i} body '{body}': one complete sentence, capital first, full stop last "
                  "(start 'Running git add...' rather than 'git add...')")
        if len(body) > 75: r.err(f"point {i} body is {len(body)} characters; 75 at most fits the card")
        if len(head) > 30: r.err(f"point {i} head is {len(head)} characters; 30 at most fits the card")
        for t in (head, body):
            if re.search(r"\d|[—–]", t): r.err(f"point {i}: digit or dash in '{t}'")
    for k in ("known", "unknown"):
        if len(str(c[k])) > 22: r.err(f"{k} label '{c[k]}' is over 22 characters")

    cues = c["cues"]
    used = {}
    for i, q in enumerate(cues):
        t = str(q.get("text", "")).strip()
        if len(t) > 70: r.err(f"cue {i + 1} is {len(t)} characters; 70 at most")
        for name, off in parse_show(q.get("show")):
            if name in used: r.err(f"'{name}' is shown twice (cues {used[name][0] + 1} and {i + 1})")
            used[name] = (i, off)
    need = [f"p{i}" for i in range(1, len(pts) + 1)] + ["known", "unknown", "output"]
    for n in need:
        if n not in used: r.err(f"no cue shows '{n}'; every card, the known/unknown pair and the output need a cue")
    for n in used:
        if n not in need: r.err(f"unknown show target '{n}' (use {', '.join(need)})")
    order = [used[n][0] for n in ("known", "unknown", "output") if n in used]
    if order != sorted(order): r.err("known, unknown and output must come in that order (the outro's three parts)")
    last_p = max((used[f"p{i}"][0] for i in range(1, len(pts) + 1) if f"p{i}" in used), default=0)
    if "known" in used and used["known"][0] < last_p: r.warn("a principle card appears after the known/unknown part starts")

    narration = " ".join(str(q["text"]).strip() for q in cues)
    lint_spoken(narration, r, "outro voice-over")
    first = re.split(r"(?<=[.!?])\s+", straight(narration))[0]
    if re.match(BAD_OPENER, first, re.I):
        r.err(f"opener '{first}' starts with a connector or a pronoun with nothing before it; name the thing")
    if len(first.split()) < 8 or first.rstrip().endswith(":") or re.match(r"^[^.]{0,60}:", first):
        r.warn(f"opener '{first[:60]}...' should be one full sentence of eight words or more, without a colon")
    if r.errors: return None

    beats = {f"p{i}": f"Principle card {i} rises in" for i in range(1, len(pts) + 1)}
    beats.update(known=f"The known card ({c['known']}) appears top right",
                 unknown=f"A dotted arrow leads down to a stack of cards labelled {c['unknown']}",
                 output="All cards get a blue outline and a green check lands on the stack")
    slide = {
        "layout": "numbered_list", "scene_id": "outro", "title": c.get("slide_title", "Key principles"),
        "subheader": video_title,
        "items": [{"head": str(p["head"]).strip(), "body": str(p["body"]).strip()} for p in pts],
        "narration": narration,
        "cues": [{"text": str(q["text"]).strip(),
                  "beat": "; ".join(beats[nm] for nm, _ in parse_show(q.get("show"))) or "Holds the finished picture"}
                 for q in cues],
    }
    cfg = {"points": [[str(p["head"]).strip(), str(p["body"]).strip()] for p in pts],
           "known": c["known"], "unknown": c["unknown"], "q": {k: [i, o] for k, (i, o) in used.items()}}
    return slide, cfg


def outro_js(cfg):
    return SCENES_JS.replace("__CFG__", json.dumps(cfg, ensure_ascii=False))


def outro(folder, build=False):
    """Stand-alone outro video (the outro on its own). The usual way is the segment build: build_scenes.py puts the
    outro at the end of the segment's own video when <segment>/intro_outro/outro.yaml exists."""
    folder = Path(folder).resolve()
    r = Report()
    cfgf = folder / "outro.yaml"
    if not cfgf.is_file():
        sys.exit(f"{cfgf} not found; copy knowledge/templates/outro-example.yaml there and fill it in")
    c = yaml.safe_load(cfgf.read_text(encoding="utf-8"))
    parts = outro_parts(c, r)
    if parts is None: return r.done("outro")
    slide, cfg = parts
    narration, cues = slide["narration"], slide["cues"]
    n = int(c["segment"])
    spec = {
        "profile": c.get("profile") or sys.exit(f"{cfgf}: add `profile: <name>` (the programme's profile) to build the outro on its own"),
        "module": c["module"], "segment": n, "title": f"{c['video_title']}: outro",
        "description": (f"Outro for {c['video_title']}: the key principles, the step from the worked example to any case, "
                        "and what we can now do. The bottom-right corner holds the gray placeholder box for the speaker's avatar PIP."),
        "edge_rate": c.get("edge_rate", "+0%"),
        "voice_notes": c.get("voice_notes") or ["A good teacher talking to one person beside them. Relaxed, unhurried, conversational.",
                                                "Code words are read as words."],
    }
    if c.get("edge_voice"): spec["edge_voice"] = c["edge_voice"]
    if c.get("pronounce"): spec["pronounce"] = c["pronounce"]
    spec["slides"] = [slide]
    (folder / "scenes").mkdir(exist_ok=True)
    (folder / f"segment{n}.yaml").write_text(
        "# Generated by intro_outro.py from outro.yaml. Edit outro.yaml and rerun; do not edit this file.\n"
        + yaml.safe_dump(spec, sort_keys=False, allow_unicode=True, width=200), encoding="utf-8")
    (folder / "scenes" / "scenes.js").write_text(outro_js(cfg), encoding="utf-8")
    print(f"wrote segment{n}.yaml and scenes/scenes.js ({len(narration.split())} words, {len(cues)} lines)")

    if build:
        py, sk = sys.executable, EP.ENGINE
        steps = [[py, str(sk / "build_scenes.py"), str(folder)], [py, str(sk / "check_animate.py"), str(folder)]]
        env = dict(os.environ, PYTHONUTF8="1", PYTHONIOENCODING="utf-8")   # Windows: the child would print cp1252
        run = lambda cmd: subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
        for cmd in steps:
            p = run(cmd)
            print((p.stdout + p.stderr).strip()[-2500:])
            if "build_scenes" in cmd[1] and p.returncode:
                r.err("build_scenes.py failed (ffmpeg on PATH? internet for the Edge voice?)")
                return r.done("outro")
            if "check_animate" in cmd[1]:
                try:   # stdout only: a warning on stderr must not hide the report
                    start = p.stdout.find("{")
                    errs = json.JSONDecoder().raw_decode(p.stdout[start:])[0].get("errors", []) if start >= 0 else None
                except ValueError:
                    errs = None
                if errs is None:
                    r.err(f"check_animate.py gave no report (exit {p.returncode}); see its output above")
                for e in errs or []: r.err(f"check_animate: {e}")
        html = folder / f"Segment{n}_video.html"
        p = run([py, str(sk / "verify.py"), "check", str(html), str(folder / "scenes" / "script.json")])
        tail = (p.stdout + p.stderr).strip().splitlines()[-3:]
        print("\n".join(tail))
        if not any("no overlaps" in ln for ln in tail): r.err("verify.py check found overlaps or out-of-area elements")
        if html.is_file():
            dst = folder.parent / f"Segment{n}_outro_video.html"
            shutil.copyfile(html, dst)
            print(f"copied the player to {dst}")
        print("Known, accepted warning for an outro: 'no top-level motif'.")
    return r.done("outro")


def main():
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] == "check-intro":
        sys.exit(check_intro(a[1]))
    if len(a) >= 2 and a[0] == "outro":
        sys.exit(outro(a[1], build="--build" in a))
    sys.exit(__doc__)


if __name__ == "__main__":
    main()
