#!/usr/bin/env python3
"""
build_scenes.py: turn one segment spec into an animated HTML video (Pulse, animated edition).

    python build_scenes.py release14/segment2                # the folder or the yaml
    python build_scenes.py release14/segment2 --suggest      # print the auto-split cues as YAML to paste into the spec
    python build_scenes.py release14/segment2 --no-bundle    # write script.json etc., skip the voice and the HTML
    python build_scenes.py release14/segment2 --no-voice     # build the HTML without making the voice (fast, silent)

From `segment{N}/segment{N}.yaml` it writes:

    segment{N}/scenes/script.json      one scene per slide, one cue (subtitle line) per <=70-character piece of narration
    segment{N}/scenes/scenes.js        ONLY when missing: a stub with one empty scene per slide, for the worker to replace
    segment{N}/Segment{N}_video_script.md  the narration as one readable file for the content team, scene by scene
    segment{N}/Segment{N}_video_provenance.md

(Distinct names, so an animated build never overwrites the PPT pipeline's Segment{N}_narration.md or provenance file.)
    segment{N}/scenes/voice.json       the Edge voice per scene (scripts/edge_voice.py), embedded in the page
    segment{N}/Segment{N}_video.html   the self-contained player: plays with the voice, exports MP4 (voice embedded) + SRT

The spec is the PPT spec (assets/segment-spec.md) plus these optional fields:

    top level   motif: one word the whole segment is built around (checked in the first and last scene)
                pronounce: {written: spoken} map; rewrites the text the voice reads, never the subtitle
    per slide   tagline: grey line under the scene title (default: subheader, cover subtitle or takeaway when short)
                scene_id: JS identifier for SCENES.<id> (default s01, s02, ...)
                cues: list of {text, beat, dur?}. The texts joined with spaces must equal the narration exactly
                      (after whitespace and quote normalisation): the narration stays the source of truth for
                      provenance; the cues only decide where it breaks into subtitle lines and what moves on each.
                      Without `cues`, the narration is split automatically and every beat is empty.

Standard library plus PyYAML. Exit 1 on a spec error.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import yaml

SKILL = Path(__file__).resolve().parent.parent
MAXCH = 70
WPS = 2.4                       # keep in sync with player/player.js and check_script.py
LAYOUTS = {"cover", "bullets", "two_card", "three_column", "grid_2x2", "numbered_list", "table", "stat_hero",
           "two_number", "pivotal_moment", "timeline", "flow", "artifact", "landing"}
TAGLINE_MAX = 90


class SpecError(Exception):
    pass


# ---------------------------------------------------------------------------
# Text
# ---------------------------------------------------------------------------
def typographic(t):
    """Straight quotes to curly ones (the subtitle checker refuses straight quotes)."""
    t = re.sub(r"(\w)'(\w)", "\\1\u2019\\2", t)            # it's, SpaceX's
    t = re.sub(r"(^|[\s(\[])'", "\\1\u2018", t)             # opening single
    t = t.replace("'", "\u2019")                             # anything left closes (or is a trailing possessive)
    t = re.sub(r'(^|[\s(\[])"', "\\1\u201C", t)
    t = t.replace('"', "\u201D")
    return t


def norm(t):
    """Compare texts: collapse whitespace, fold quotes."""
    t = t.replace("\u2018", "'").replace("\u2019", "'").replace("\u201C", '"').replace("\u201D", '"')
    return " ".join(t.split())


SENT = re.compile(r"(?:(?<=[.!?])|(?<=[.!?][\u201D\u2019\"')\]]))\s+(?=[\u201C\u2018\"'(\[]?[A-Z0-9])")
ABBREV = re.compile(r"\b(e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|St|No|U\.S|a\.m|p\.m)\.$", re.I)


def sentences(text):
    out, buf = [], ""
    for part in SENT.split(text):
        buf = (buf + " " + part).strip() if buf else part
        if ABBREV.search(buf):
            continue
        out.append(buf)
        buf = ""
    if buf:
        out.append(buf)
    return [s.strip() for s in out if s.strip()]


CONJ = {"and", "but", "so", "or", "because", "while", "when", "where", "then", "until", "unless", "although",
        "since", "which", "who", "whose", "that", "if", "before", "after", "as", "with", "without", "from", "into",
        "for", "to", "by", "through", "across", "than"}
WEAK_END = {"the", "a", "an", "of", "to", "in", "on", "at", "our", "its", "their", "his", "her", "my", "your",
            "is", "are", "was", "were", "be", "still", "very", "and", "or", "every", "each", "this", "that"}


def break_cost(s, i):
    """Cost of breaking sentence s at the space at index i (lower is more natural)."""
    before, after = s[:i], s[i + 1:]
    prev = re.sub(r"\W+$", "", before.split()[-1]).lower() if before.split() else ""
    nxt = re.sub(r"^\W+", "", after.split()[0]).lower() if after.split() else ""
    if before.endswith((";", ":")):
        return 0.0
    if before.endswith(","):
        return 1.0
    if prev in WEAK_END:
        return 12.0                                     # never leave "the" or "is still" hanging
    if nxt in CONJ:
        return 3.0 if nxt in {"and", "but", "so", "or", "which", "who", "because", "while", "when", "where"} else 5.0
    return 9.0


def split_long(s):
    """Split one sentence into pieces of at most MAXCH characters: the set of breaks with the lowest total cost.

    Cost = break costs + a penalty for short pieces + a small charge per piece (so it does not over-split)."""
    if len(s) <= MAXCH:
        return [s]
    pos = [0] + [i for i, c in enumerate(s) if c == " "] + [len(s)]

    def piece(a, b):
        return s[(a + 1 if a else 0):b].strip()

    best = {0: (0.0, None)}                             # index in pos -> (cost, previous index)
    for j in range(1, len(pos)):
        for k in range(j - 1, -1, -1):
            p = piece(pos[k], pos[j])
            if len(p) > MAXCH:
                break
            if k not in best:
                continue
            short = max(0, 30 - len(p)) / 4
            c = best[k][0] + short + 2 + (break_cost(s, pos[j]) if j < len(pos) - 1 else 0)
            if j not in best or c < best[j][0]:
                best[j] = (c, k)
    if len(pos) - 1 not in best:                        # a single word over the limit: give up and keep it
        return [s]
    out, j = [], len(pos) - 1
    while j:
        k = best[j][1]
        out.append(piece(pos[k], pos[j]))
        j = k
    return out[::-1]


def auto_cues(narration):
    lines = []
    for s in sentences(narration):
        lines += split_long(s)
    return lines


def dur_floor(text):
    return len(text.split()) / WPS + 0.3


def ceil1(x):
    return int(x * 10 + 0.999) / 10


# ---------------------------------------------------------------------------
# Spec
# ---------------------------------------------------------------------------
def load_spec(arg):
    p = Path(arg).resolve()
    if p.is_dir():
        ys = sorted(p.glob("segment*.yaml"))
        if len(ys) != 1:
            raise SpecError(f"{p}: expected exactly one segment*.yaml, found {len(ys)}")
        p = ys[0]
    try:
        spec = yaml.safe_load(p.read_text(encoding="utf-8"))
    except yaml.YAMLError as e:
        raise SpecError(f"YAML does not parse: {e}\nQuote any value that contains ': ' or ends with ':' "
                        f"and any value starting with a quote, bracket, asterisk or ampersand.") from None
    return spec, p


def slide_text(s):
    out = []

    def walk(v, k=None):
        if k in ("narration", "sources", "layout", "image", "cues", "scene_id"):
            return
        if isinstance(v, str):
            out.append(v)
        elif isinstance(v, dict):
            for kk, x in v.items():
                walk(x, kk)
        elif isinstance(v, list):
            for x in v:
                walk(x)
    walk(s)
    return " ".join(out)


def validate(spec):
    for key in ("module", "segment", "title", "slides"):
        if key not in spec:
            raise SpecError(f"spec needs top-level '{key}'")
    if not isinstance(spec["segment"], int):
        raise SpecError("'segment' must be an integer")
    vn = spec.get("voice_notes") or []
    if not isinstance(vn, list) or len(vn) < 2:
        raise SpecError("'voice_notes' needs at least two lines (pace, and pronunciation or number reading)")
    pr = spec.get("pronounce") or {}
    if not isinstance(pr, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in pr.items()):
        raise SpecError("'pronounce' must be a map of written form to spoken form, both strings")
    if not spec["slides"]:
        raise SpecError("no slides")
    ids = set()
    for i, s in enumerate(spec["slides"], 1):
        lay = s.get("layout")
        if lay not in LAYOUTS:
            raise SpecError(f"slide {i}: unknown layout '{lay}'. Known: {', '.join(sorted(LAYOUTS))}")
        if lay != "landing" and not s.get("title"):
            raise SpecError(f"slide {i} ({lay}): 'title' is required")
        nar = str(s.get("narration") or "").strip()
        if not nar:
            raise SpecError(f"slide {i}: narration is required")
        s["narration"] = " ".join(nar.split())
        sid = s.get("scene_id") or f"s{i:02d}"
        if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", sid):
            raise SpecError(f"slide {i}: scene_id '{sid}' must be a JavaScript identifier")
        if sid in ids:
            raise SpecError(f"slide {i}: scene_id '{sid}' is used twice")
        ids.add(sid)
        s["scene_id"] = sid
        srcs = s.get("sources") or []
        if not isinstance(srcs, list):
            raise SpecError(f"slide {i}: 'sources' must be a list")
        for j, src in enumerate(srcs, 1):
            if not isinstance(src, dict) or "claim" not in src or "briefs" not in src:
                raise SpecError(f"slide {i} source {j}: needs 'claim' and 'briefs'")
            if not isinstance(src["briefs"], list) or not src["briefs"]:
                raise SpecError(f"slide {i} source {j}: 'briefs' must be a non-empty list")
        if re.search(r"\d", slide_text(s) + " " + s["narration"]) and not srcs:
            raise SpecError(f"slide {i}: carries numbers but lists no sources")
        cues = s.get("cues")
        if cues is not None:
            if not isinstance(cues, list) or not cues:
                raise SpecError(f"slide {i}: 'cues' must be a non-empty list of {{text, beat}}")
            for k, q in enumerate(cues, 1):
                if not isinstance(q, dict) or not str(q.get("text") or "").strip():
                    raise SpecError(f"slide {i} cue {k}: needs 'text'")
            joined = " ".join(str(q["text"]).strip() for q in cues)
            if norm(joined) != norm(s["narration"]):
                a, b = norm(joined), norm(s["narration"])
                at = next((n for n in range(min(len(a), len(b))) if a[n] != b[n]), min(len(a), len(b)))
                raise SpecError(f"slide {i}: the cue texts joined do not equal the narration. First difference at "
                                f"character {at}: cues '...{a[max(0, at - 30):at + 30]}...' vs narration "
                                f"'...{b[max(0, at - 30):at + 30]}...'. Change the narration and the cues together.")
    return spec


def tagline(s):
    if s.get("tagline"):
        return str(s["tagline"]).strip()
    for k in ("subheader", "subtitle", "takeaway"):
        v = str(s.get(k) or "").strip()
        if v and len(v) <= TAGLINE_MAX:
            return v
    return ""


# ---------------------------------------------------------------------------
# Writers
# ---------------------------------------------------------------------------
def to_script(spec):
    scenes = []
    for i, s in enumerate(spec["slides"], 1):
        title = s.get("title") or ("One thing to keep" if s["layout"] == "landing" else "")
        if s.get("cues"):
            raw = [(str(q["text"]).strip(), str(q.get("beat") or "").strip(), q.get("dur")) for q in s["cues"]]
        else:
            raw = [(t, "", None) for t in auto_cues(s["narration"])]
        cues = []
        for k, (text, beat, d) in enumerate(raw, 1):
            text = typographic(" ".join(text.split()))
            floor = ceil1(dur_floor(text))
            cues.append({"id": f"{s['scene_id']}c{k}", "text": text,
                         "dur": max(floor, float(d)) if d else floor, "beat": beat})
        scenes.append({"id": s["scene_id"], "title": typographic(title), "tagline": typographic(tagline(s)),
                       "bg": "bg.png", "layout": s["layout"], "cues": cues})
    out = {"title": f"{spec['module']}: {spec['title']}", "module": spec["module"], "segment": spec["segment"],
           "scenes": scenes, "voice_notes": spec.get("voice_notes") or [], "pronounce": spec.get("pronounce") or {}}
    if spec.get("motif"):
        out["motif"] = str(spec["motif"]).strip().lower()
    if spec.get("edge_voice"):
        out["edge_voice"] = str(spec["edge_voice"]).strip()
    if spec.get("edge_rate"):
        out["edge_rate"] = str(spec["edge_rate"]).strip()
    return out


def merge_player_edits(new, old_path):
    """Keep per-cue speed and per-scene speed set earlier (in script.json) when the text is unchanged."""
    if not old_path.is_file():
        return new
    try:
        old = json.loads(old_path.read_text(encoding="utf-8-sig"))
    except Exception:
        return new
    oldq = {q.get("id"): q for sc in old.get("scenes") or [] for q in sc.get("cues") or []}
    olds = {sc.get("id"): sc for sc in old.get("scenes") or []}
    for sc in new["scenes"]:
        if olds.get(sc["id"], {}).get("speed"):
            sc["speed"] = olds[sc["id"]]["speed"]
        for q in sc["cues"]:
            o = oldq.get(q["id"])
            if o and o.get("text") == q["text"] and o.get("speed"):
                q["speed"] = o["speed"]
    return new


STUB = """/* scenes.js for {title}
 * One SCENES.<id> per scene in script.json. Rules: SKILL.md ("Scenes") and references/animation-patterns.md.
 * The helper kit (tile, pill, docCard, ap, drawIn ...) comes from assets/project_template/scenes.js: copy what you use.
 * STUB: every scene below shows only its title. Replace each one.
 */
(function () {{
  const C = GL.C;
{scenes}
}})();
"""


def write_stub(script, path):
    body = "\n".join(f"  SCENES.{sc['id']} = {{ build(h) {{ return {{}}; }}, update(h, s) {{ }} }};   // {sc['layout']}: {sc['title']}"
                     for sc in script["scenes"])
    path.write_text(STUB.format(title=script["title"], scenes=body), encoding="utf-8")


def write_narration(spec, out):
    n = spec["segment"]
    L = [f"# Video script: Segment {n}", "",
         spec.get("description") or f"Segment {n} of \"{spec['module']}\": {spec['title']}.",
         "", "Voice notes for TTS:"] + [f"- {v}" for v in spec["voice_notes"]]
    if spec.get("pronounce"):
        L += ["", "Pronunciation map (applied to the spoken text only):"]
        L += [f"- {k} -> {v}" for k, v in spec["pronounce"].items()]
    L += ["", "---", "", f"## Segment {n}: {spec['title']}", f"*Source: `Segment{n}_video.html`*", ""]
    for i, s in enumerate(spec["slides"], 1):
        L += [f"### Scene {i}", "", s["narration"], ""]
    L += ["---", ""]
    out.write_text("\n".join(L), encoding="utf-8")


def write_provenance(spec, out):
    n = spec["segment"]
    briefs = sorted({b for s in spec["slides"] for src in s.get("sources") or [] for b in src["briefs"]})
    L = [f"# Provenance: Segment {n}, {spec['title']}", "",
         f"Module: {spec['module']}. Briefs cited: {', '.join(briefs) or 'none'}.",
         "Scene numbers match the scenes in the video. Agreement counts how many briefs carry the claim. "
         "Fill the last column during audit.", "",
         "## Claims by scene", "",
         "| Scene | Claim | Briefs | Agreement | Source as cited | Contradiction | MONITOR | Human check |",
         "|---|---|---|---|---|---|---|---|"]
    single, contra, monitor = [], [], []
    for i, s in enumerate(spec["slides"], 1):
        for src in s.get("sources") or []:
            cited = " ".join(str(x) for x in (src.get("url", ""), src.get("date", "")) if x) or "not cited in brief"
            agree = len(src["briefs"])
            con = src.get("contradiction", "") or ""
            mon = "yes" if src.get("monitor") else ""
            L.append(f"| {i} | {src['claim']} | {', '.join(src['briefs'])} | {agree} | {cited} | {con} | {mon} | |")
            if agree == 1:
                single.append(f"- Scene {i}: {src['claim']} ({src['briefs'][0]})")
            if con:
                contra.append(f"- Scene {i}: {src['claim']}. Contradiction: {con}. Side taken: {src.get('side_taken', 'not stated')}.")
            if mon:
                monitor.append(f"- Scene {i}: {src['claim']}")
    L += ["", "## Single-source claims", ""] + (single or ["None."])
    L += ["", "## Contradictions and the side taken", ""] + (contra or ["None."])
    L += ["", "## MONITOR flags", ""] + (monitor or ["None."])
    L += ["", "## Hook and value proposition status", "",
          f"- Hook: {spec.get('hook_status', 'not assessed in this segment')}",
          f"- Value proposition: {spec.get('value_status', 'not assessed in this segment')}", ""]
    out.write_text("\n".join(L), encoding="utf-8")


def suggest(spec):
    """Print a cues: block per slide, for the worker to paste and fill in the beats."""
    for i, s in enumerate(spec["slides"], 1):
        print(f"# slide {i} ({s['layout']}): {s.get('title', '')}")
        print("    cues:")
        for t in auto_cues(s["narration"]):
            print(f"      - text: {json.dumps(t, ensure_ascii=False)}")
            print("        beat: \"\"")
        print()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    if len(args) != 1 or not flags <= {"--suggest", "--no-bundle", "--no-voice"}:
        sys.exit(__doc__)
    try:
        spec, path = load_spec(args[0])
        spec = validate(spec)
    except SpecError as e:
        sys.exit(f"SPEC ERROR: {e}")
    if "--suggest" in flags:
        suggest(spec)
        return
    folder, n = path.parent, spec["segment"]
    proj = folder / "scenes"
    proj.mkdir(exist_ok=True)
    script = merge_player_edits(to_script(spec), proj / "script.json")
    (proj / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if not (proj / "scenes.js").is_file():
        write_stub(script, proj / "scenes.js")
        print("wrote a STUB scenes.js (every scene empty): replace it")
    write_narration(spec, folder / f"Segment{n}_video_script.md")
    write_provenance(spec, folder / f"Segment{n}_video_provenance.md")
    lines = sum(len(sc["cues"]) for sc in script["scenes"])
    secs = sum(0.8 + sum(q["dur"] for q in sc["cues"]) + 0.3 * (len(sc["cues"]) - 1) + 1.5 for sc in script["scenes"])
    empty = sum(1 for sc in script["scenes"] for q in sc["cues"] if not q["beat"])
    words = sum(len(s["narration"].split()) for s in spec["slides"])
    print(f"script.json: {len(script['scenes'])} scenes, {lines} lines, {words} words, ~{secs / 60:.1f} min at the written timings"
          + (f"; {empty} lines without a beat" if empty else ""))
    print(f"wrote Segment{n}_video_script.md, Segment{n}_video_provenance.md")
    if "--no-bundle" not in flags:
        vf = proj / "voice.json"
        if "--no-voice" in flags:
            vf.unlink(missing_ok=True)
        else:
            sys.path.insert(0, str(SKILL / "scripts"))
            from edge_voice import voice_project
            voice_project(folder, script)
        out = folder / f"Segment{n}_video.html"
        r = subprocess.run([sys.executable, str(SKILL / "scripts" / "build_preview.py"), str(proj), "--out", str(out)],
                           capture_output=True, text=True)
        print((r.stdout + r.stderr).strip())
        if r.returncode:
            sys.exit(1)


if __name__ == "__main__":
    main()
