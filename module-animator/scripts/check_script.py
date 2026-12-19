"""Self-check a project's script.json against the script design principles (references/script-design-principles.md)
and the team writing style guide (references/subtitle-writing.md).

    python check_script.py <project_dir | path/to/script.json> [--review]

Checks the rules a machine can check. The rest (one idea per line, same example everywhere, same pattern for repeated
steps, explain-don't-narrate, passive voice the heuristic missed, whether each opener really answers the closing line
before it) still needs your own read-through: that is the REVIEW LOOP in SKILL.md. `--review` prints the flow sheet the
read-through works from (every scene boundary as a closing line / opening line pair, every question and what follows it).
Exit code 1 if any ERROR is found.

  ERROR   line over 70 characters; empty line; meta-commentary phrase; `dur` shorter than words / 2.4 + 0.3 s;
          straight quotes or apostrophes; arrow glyphs; missing title/tagline; motif missing from first or last scene;
          WRITING STYLE: em dash, en dash, a hyphen used as a dash, "not X, but Y" / "isn't X, it's Y" / "not just X",
          evaluative filler (impressive, powerful, robust, seamless, cutting-edge, transformative, exciting, innovative);
          LOGIC FLOW: a line that answers "Yes", "No", "Correct", "Exactly"... when the line before it is not a question,
          or is a what/why/how question (anywhere in the video, not only at a scene opener); the video opening with a
          connector (Yes, So, But, Then...) when nothing came before it.
  WARN    a spoken line containing $ % & = + etc. (write the words); scene (after the first) whose first line has no
          connector opener; line without a `beat`; tagline equal to the title; no top-level `motif` to check;
          CONNECTOR VARIETY: "Yes:" opening more than two scenes, any connector opening more than two scenes, the same
          connector opening two scenes in a row;
          WRITING STYLE: likely passive voice, ", not Y" contrast, throat-clearing phrases, other evaluative words;
          LOGIC FLOW: "Yes"/"No" after a question that offers alternatives ("Does it plan or act?") or whose kind cannot be
          told; "Because" not after a why-question; two questions in a row (the first is never answered); the video ending
          on a question; the first line starting with a pronoun that has nothing to refer to; "Finally," opening a scene that
          is not near the end; "Second"/"Third" without the "First" (or the "Second") before it.
          Also scans scenes.js (when present next to script.json) for dashes and evaluative words in on-screen text.
"""
import json
import re
import sys
from pathlib import Path

WPS = 2.4            # keep in sync with player/player.js
MAXCH = 70
META = ["here we see", "here you see", "as shown", "as you can see", "a simplified view", "this shows", "the screen shows",
        "in this scene", "in this video", "on screen", "on the screen", "let's look at", "let’s look at"]
# "we can see" directs the eye when it opens a clause ("We can see the agent...", "so we can see"),
# not when it modifies a noun ("the cost we can see", "the only risk we can see").
META_RE = [(re.compile(r"(^|[,.;:!?—–-]\s*|\b(?:here|now|so|and|then|as|where)\s+)we can see\b"), "we can see")]
CONNECTORS = ("yes:", "yes,", "no:", "so ", "so,", "but ", "but,", "now ", "now,", "then ", "then,", "next,", "next ", "first,",
              "finally,", "in practice,", "and so", "that is why", "that’s why", "which is why")
# opener label used for the variety check
OPENER = re.compile(r"^(yes:|yes,|no:|so\b|but\b|now\b|then\b|next\b|first\b|finally\b|in practice\b|and so\b|that is why|that’s why|which is why)", re.I)
MAX_OPENER_REUSE = 2
MAX_YES_OPENERS = 2

# Writing style (references/subtitle-writing.md)
EM_DASH, EN_DASH = "\u2014", "\u2013"
SPACED_HYPHEN = re.compile(r"(?<=\S) - (?=\S)")
EVAL_BANNED = re.compile(r"\b(impressive|powerful|robust|seamless|cutting-edge|transformative|exciting|innovative)\b", re.I)
EVAL_OTHER = re.compile(r"\b(amazing|incredible|revolutionary|game-changing|best-in-class|stunning|great|terrific|fantastic)\b", re.I)
CONTRAST = re.compile(r"\bnot just\b|\bnot only\b|\bnot\b[^.;:?!]{0,40}?,\s*(but|it[’']s|it is)\b|\b(isn[’']t|aren[’']t|is not|are not)\b[^.;:?!]{0,40}?[,;]\s*(but|it[’']s|it is)\b", re.I)
SOFT_CONTRAST = re.compile(r"[a-z], not [a-z]", re.I)
PASSIVE = re.compile(r"\b(is|are|was|were|be|been|being)\s+(\w+ed|built|made|set|given|used|run|sent|trained|called|released|written|chosen|shown|seen|done|taken|found|known|kept)\b", re.I)
FEINT = re.compile(r"\b(at the end of the day|what this really comes down to|it is worth noting|it[’']s worth noting|here[’']s the thing|let me explain|that[’']s a great)\b", re.I)
# Symbols a text-to-speech voice may read oddly. Spell money and percentages out: "400,000 dollars", "28 percent".
SYMBOLS = re.compile(r"[$\u20AC\u00A3\u20B9%&@#=+<>]")
ARROWS = re.compile(r"[\u2190-\u21FF\u27F0-\u27FF\u2900-\u297F\u2B00-\u2BFF]")


# ---- Logic flow: an answer needs the question it answers; an opener needs something before it ------------------------
# "Yes" is always an answer. "No" is an answer only before punctuation or a pronoun ("No: ...", "No, it ...");
# "No loop means no check." is a determiner and is left alone.
ANSWER_YN = re.compile(r"^\s*(?:(?:yes|yeah|yep)\b|(?:no|nope)\s*[:,.;!]|no\s+(?:it|they|she|he|we|you)\b|"
                       r"(?:correct|exactly|absolutely|certainly|indeed|of course|not quite|not really|right)\s*[:,.!])", re.I)
BECAUSE = re.compile(r"^\s*because\b", re.I)
WH_Q = re.compile(r"^(what|why|how|which|who|whom|whose|when|where)\b", re.I)
AUX_Q = re.compile(r"^(is|are|am|was|were|can|could|does|do|did|should|shall|will|would|may|might|must|has|have|had|cannot|"
                   r"(?:isn|aren|wasn|weren|can|couldn|doesn|don|didn|shouldn|won|wouldn|hasn|haven|hadn)[’']t)\b", re.I)
TAG_Q = re.compile(r",\s*(right|correct|isn[’']t it|doesn[’']t it|don[’']t you|no|yes)\?$", re.I)
PRONOUN_START = re.compile(r"^(it|its|this|that|these|those|they|their|he|she)\b", re.I)
ORDINAL_START = re.compile(r"^(first|second|third|fourth|fifth)\s*[,:]", re.I)
ORDINALS = {"first": 1, "second": 2, "third": 3, "fourth": 4, "fifth": 5}


def last_sentence(text):
    parts = re.split(r"(?<=[.!?])\s+", (text or "").strip())
    return parts[-1] if parts and parts[-1] else (text or "").strip()


def question_kind(text):
    """None (not a question), 'yesno', 'wh' (what/why/how...), 'or' (offers alternatives) or 'other' (cannot tell)."""
    s = last_sentence(text)
    if not s.endswith("?"):
        return None
    if WH_Q.match(s):
        return "wh"
    if AUX_Q.match(s) or TAG_Q.search(s):
        return "or" if re.search(r"\bor\b", s, re.I) else "yesno"
    return "other"


def opener_label(text):
    """The connector or answer word a line opens with (lower case), or None."""
    t = (text or "").strip()
    m = ANSWER_YN.match(t)
    if m:
        return re.sub(r"[\s:,.;!]+$", "", m.group(0).strip().lower()).split()[0] if m.group(0).strip() else None
    m = OPENER.match(t)
    return m.group(1).lower().replace(",", ":") if m else None


def logic_issues(scenes):
    """Return (errors, warns, flow) for the logic of the script.

    flow is a list of dicts, one per scene boundary, used by --review."""
    errors, warns = [], []
    flat = []                                   # (scene index, line index, text) in spoken order
    for si, sc in enumerate(scenes):
        for ci, q in enumerate(sc.get("cues") or []):
            flat.append((si, ci, (q.get("text") or "").strip()))
    if not flat:
        return errors, warns, []

    def tag(si, ci):
        return f"scene {si + 1} ({scenes[si].get('id', '?')}), line {ci + 1}"

    # the very first line has nothing before it
    si0, ci0, t0 = flat[0]
    if ANSWER_YN.match(t0) or (OPENER.match(t0) and not re.match(r"^first\b", t0, re.I)):
        errors.append(f"{tag(si0, ci0)}: the video opens with a connector or an answer, but nothing came before it: {t0}")
    elif PRONOUN_START.match(t0):
        warns.append(f"{tag(si0, ci0)}: the first line of the video starts with a pronoun that has nothing to refer to; "
                     f"name the thing first: {t0}")

    # every adjacent pair of lines, across scene boundaries too
    for (ps, pc, pt), (cs, cc, ct) in zip(flat, flat[1:]):
        kind = question_kind(pt)
        where = "scene opener" if cc == 0 else "line"
        m = ANSWER_YN.match(ct)
        if m:
            word = m.group(0).strip().rstrip(":,.;!").strip()
            if kind is None:
                errors.append(f"{tag(cs, cc)}: the {where} answers \"{word}\" but the line before it is not a question: {pt}")
            elif kind == "wh":
                errors.append(f"{tag(cs, cc)}: the {where} answers \"{word}\" but the line before is a what/why/how question, "
                              f"which cannot be answered yes or no: {pt}")
            elif kind == "or":
                warns.append(f"{tag(cs, cc)}: the {where} answers \"{word}\" but the line before offers alternatives "
                             f"(\"or\"), so yes or no does not choose one: {pt}")
            elif kind == "other":
                warns.append(f"{tag(cs, cc)}: the {where} answers \"{word}\" but the line before is a question that is not "
                             f"clearly yes/no: {pt}")
        if BECAUSE.match(ct) and not (kind == "wh" and re.match(r"^why\b", last_sentence(pt), re.I)):
            warns.append(f"{tag(cs, cc)}: \"Because\" should answer a why-question, and the line before is not one: {pt}")
        if kind and question_kind(ct):
            warns.append(f"{tag(cs, cc)}: a question follows a question; the first is never answered: {pt}")

    # the video must not end on a question nobody answers
    sl, cl, tl = flat[-1]
    if question_kind(tl):
        warns.append(f"{tag(sl, cl)}: the video ends on a question that nothing answers: {tl}")

    # ordinals: First, Second, Third in order, and "Finally," near the end
    last_ord = 0
    n = len(scenes)
    finals = []
    for si, ci, t in flat:
        m = ORDINAL_START.match(t)
        if m:
            k = ORDINALS[m.group(1).lower()]
            if k == 1:
                last_ord = 1
            elif k == last_ord + 1:
                last_ord = k
            else:
                warns.append(f"{tag(si, ci)}: \"{m.group(1)}\" appears without \"{[w for w, v in ORDINALS.items() if v == k - 1][0].capitalize()}\" "
                             f"before it: {t}")
                last_ord = k
        if ci == 0 and re.match(r"^finally\b", t, re.I):
            finals.append(si)
            if si < n - 2:
                warns.append(f"{tag(si, ci)}: \"Finally,\" opens a scene that is not one of the last two ({n - si} scenes remain)")
    if len(finals) > 1:
        warns.append(f"\"Finally,\" opens {len(finals)} scenes; it can close a sequence only once")

    # flow sheet for --review: every scene boundary
    flow = []
    for si in range(1, len(scenes)):
        pc = scenes[si - 1].get("cues") or []
        cc = scenes[si].get("cues") or []
        if not pc or not cc:
            continue
        close, open_ = (pc[-1].get("text") or "").strip(), (cc[0].get("text") or "").strip()
        flow.append({"from": si, "to": si + 1, "close": close, "open": open_,
                     "close_kind": question_kind(close), "opener": opener_label(open_)})
    return errors, warns, flow


def print_review(scenes, flow):
    print("\nFLOW SHEET: read every pair aloud. Does the opening line answer or follow from the closing line?")
    print("(The checker only knows the shape of the lines. You decide whether the meaning fits.)\n")
    for f in flow:
        ck = {"yesno": "yes/no question", "wh": "what/why/how question", "or": "question with alternatives",
              "other": "question", None: "statement"}[f["close_kind"]]
        print(f"scene {f['from']} -> scene {f['to']}")
        print(f"   closes ({ck}): {f['close']}")
        print(f"   opens  ({f['opener'] or 'no connector'}): {f['open']}")
    qs = []
    for si, sc in enumerate(scenes, start=1):
        cues = sc.get("cues") or []
        for ci, q in enumerate(cues, start=1):
            k = question_kind((q.get("text") or ""))
            if k:
                nxt = cues[ci]["text"] if ci < len(cues) else (
                    (scenes[si].get("cues") or [{}])[0].get("text", "(end of video)") if si < len(scenes) else "(end of video)")
                qs.append((si, ci, k, q["text"].strip(), nxt.strip()))
    if qs:
        print("\nQUESTIONS and what answers them (each question needs exactly one answer, in the next line):")
        for si, ci, k, q, nxt in qs:
            print(f"   scene {si}, line {ci} [{k}]: {q}\n      next line: {nxt}")
    print("\nREAD-THROUGH QUESTIONS (answer each one; fix what fails; run the check again):")
    for i, q in enumerate(REVIEW_QUESTIONS, start=1):
        print(f"   {i}. {q}")


REVIEW_QUESTIONS = [
    "Does every opener answer or follow from the closing line of the scene before it, in meaning and not only in shape?",
    "Is every Yes / No / Correct / Exactly an answer to a question that was actually asked, and does the question allow it?",
    "Does every question get answered, once, in the next line? Is any line an answer to something never asked?",
    "Does any line use a term, name, number or \"it\" before the video has introduced it?",
    "Do So / That is why / Then follow from a cause in the line before, and does But follow a real contrast?",
    "Do the numbers add up and match everywhere (narration, labels, tagline)? Is the twist computed, not assumed?",
    "Do lists keep their count (\"three parts\" gets three) and their order (First, Next, Finally)?",
    "Does each title and tagline still describe what its scene's lines now say? Does the last scene resolve the motif?",
]


def load(arg):
    p = Path(arg)
    if p.is_dir():
        p = p / "script.json"
    if not p.is_file():
        raise SystemExit(f"not found: {p}")
    return json.loads(p.read_text(encoding="utf-8-sig")), p


def style_issues(text):
    """Return (errors, warns) for the writing style guide."""
    e, w = [], []
    if EM_DASH in text:
        e.append("em dash (banned): restructure with a comma, semicolon, colon or parentheses")
    if EN_DASH in text:
        e.append("en dash (banned except as a spaced last resort): restructure the sentence")
    if SPACED_HYPHEN.search(text):
        e.append("hyphen used as a dash (hyphens are for compound words only)")
    m = EVAL_BANNED.search(text)
    if m:
        e.append(f"evaluative filler \"{m.group(0)}\": use factual, specific language")
    m = EVAL_OTHER.search(text)
    if m:
        w.append(f"evaluative word \"{m.group(0)}\": use factual, specific language")
    if CONTRAST.search(text):
        e.append("contrastive construction (\"not X, but Y\" / \"isn't X, it's Y\" / \"not just X\"): state what it is")
    elif SOFT_CONTRAST.search(text):
        w.append("\", not Y\" contrast: state what it is instead of what it is not")
    m = PASSIVE.search(text)
    if m:
        w.append(f"possible passive voice \"{m.group(0)}\": prefer active (ignore if it is an adjective)")
    m = FEINT.search(text)
    if m:
        w.append(f"throat-clearing \"{m.group(0)}\": state the claim directly")
    return e, w


def scan_scenes_js(path):
    """Dashes and evaluative filler in on-screen strings of scenes.js (WARN only)."""
    out = []
    src = path.read_text(encoding="utf-8")
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"", src):
        t = m.group(1) if m.group(1) is not None else m.group(2)
        if len(t) < 4 or not re.search(r"[A-Za-z]{3}", t) or t.startswith(("M", "#", "url(")) and " " not in t:
            continue
        if EM_DASH in t or EN_DASH in t:
            out.append(f"scenes.js on-screen text has a dash: {t[:60]}")
        mm = EVAL_BANNED.search(t) or EVAL_OTHER.search(t)
        if mm:
            out.append(f"scenes.js on-screen text has evaluative filler \"{mm.group(0)}\": {t[:60]}")
        if CONTRAST.search(t):
            out.append(f"scenes.js on-screen text has a contrastive construction: {t[:60]}")
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    if len(args) != 1 or not flags <= {"--review"}:
        raise SystemExit(__doc__)
    script, path = load(args[0])
    errors, warns = [], []
    err = lambda m: errors.append(m)
    warn = lambda m: warns.append(m)

    # the blank intro and the outro are checked by intro_outro.py's own rules; this checks the segment between them
    scenes = [s for s in script.get("scenes") or [] if s.get("id") not in ("intro", "outro")]
    if not scenes:
        raise SystemExit("script.json has no scenes")
    motif = (script.get("motif") or "").strip().lower()
    if not motif:
        warn("script.json has no top-level \"motif\" (the one word the whole video is built around); cannot check it")

    for si, sc in enumerate(scenes, start=1):
        where = f"scene {si} ({sc.get('id', '?')})"
        for fld in ("title", "tagline"):
            se, sw = style_issues(sc.get(fld) or "")
            for m_ in se:
                err(f"{where}: style: {fld}: {m_}: {sc.get(fld)}")
            for m_ in sw:
                warn(f"{where}: style: {fld}: {m_}: {sc.get(fld)}")
        if not (sc.get("title") or "").strip():
            err(f"{where}: no title")
        if not (sc.get("tagline") or "").strip():
            err(f"{where}: no tagline")
        elif (sc.get("tagline") or "").strip().lower() == (sc.get("title") or "").strip().lower():
            warn(f"{where}: tagline repeats the title; it should support the thread instead")
        cues = sc.get("cues") or []
        if not cues:
            err(f"{where}: no lines")
        for ci, q in enumerate(cues, start=1):
            t = (q.get("text") or "").strip()
            tag = f"{where}, line {ci}"
            if not t:
                err(f"{tag}: empty")
                continue
            if len(t) > MAXCH:
                err(f"{tag}: {len(t)} characters (max {MAXCH}): {t}")
            low = t.lower()
            for m in META:
                if m in low:
                    err(f"{tag}: meta-commentary \"{m}\": state what happens and why instead")
            for rx, m in META_RE:
                if rx.search(low):
                    err(f"{tag}: meta-commentary \"{m}\": state what happens and why instead")
            if "'" in t or '"' in t:
                err(f"{tag}: straight quote or apostrophe; use typographic ones (’ “ ”)")
            if SYMBOLS.search(t):
                warn(f"{tag}: symbol ({SYMBOLS.search(t).group(0)}) in a line that will be spoken; "
                     f"write the words instead (\"400,000 dollars\", \"28 percent\"). Symbols are fine in on-screen labels: {t}")
            if ARROWS.search(t):
                err(f"{tag}: arrow glyph; the font may not have it. Write the word instead")
            se, sw = style_issues(t)
            for m_ in se:
                err(f"{tag}: style: {m_}: {t}")
            for m_ in sw:
                warn(f"{tag}: style: {m_}: {t}")
            d = q.get("dur")
            floor = len(t.split()) / WPS + 0.3
            if d is not None and d + 1e-9 < floor:
                err(f"{tag}: dur {d} s is shorter than words/2.4+0.3 = {floor:.1f} s")
            if not (q.get("beat") or "").strip():
                warn(f"{tag}: no \"beat\" (the visual action this line triggers)")
            if ci == 1 and si > 1 and not low.startswith(CONNECTORS):
                warn(f"{tag}: first line of a scene should open by answering the previous scene's last line, "
                     f"with a connector (Yes: / So / But / Now): {t}")

    # connector variety across scene openers
    opens = []
    for si, sc in enumerate(scenes):
        cues = sc.get("cues") or []
        if si == 0 or not cues:
            opens.append(None)
            continue
        m = OPENER.match((cues[0].get("text") or "").strip())
        opens.append(m.group(1).lower().replace(",", ":") if m else None)
    counts = {}
    for o in opens:
        if o:
            counts[o] = counts.get(o, 0) + 1
    if counts.get("yes:", 0) > MAX_YES_OPENERS:
        warn(f"\"Yes:\" opens {counts['yes:']} scenes (max {MAX_YES_OPENERS}); use it only after a closing line that is a yes/no question. "
             "Vary the opener (Now, Next, First, Then, In practice, Finally, So, But).")
    for o, n in counts.items():
        if o != "yes:" and n > MAX_OPENER_REUSE:
            warn(f"\"{o}\" opens {n} scenes (max {MAX_OPENER_REUSE}); vary the openers")
    for si in range(1, len(opens)):
        if opens[si] and opens[si] == opens[si - 1]:
            warn(f"scenes {si} and {si + 1} both open with \"{opens[si]}\"; vary the opener")

    if motif:
        first = " ".join((q.get("text") or "") + " " + (scenes[0].get("title") or "") + " " + (scenes[0].get("tagline") or "")
                         for q in scenes[0].get("cues", [])).lower()
        last = " ".join((q.get("text") or "") for q in scenes[-1].get("cues", [])).lower()
        if motif not in first:
            err(f"motif \"{motif}\" does not appear in the first scene")
        if motif not in last:
            err(f"motif \"{motif}\" does not appear in the last scene's lines")

    le, lw, flow = logic_issues(scenes)
    for m_ in le:
        err("LOGIC: " + m_)
    for m_ in lw:
        warn("LOGIC: " + m_)

    sj = path.parent / "scenes.js"
    if sj.is_file():
        for msg in scan_scenes_js(sj):
            warn(msg)

    n = sum(len(s.get("cues") or []) for s in scenes)
    print(f"{path}: {len(scenes)} scenes, {n} lines")
    for m in errors:
        print("ERROR ", m)
    for m in warns:
        print("WARN  ", m)
    if not errors and not warns:
        print("All mechanical checks passed.")
    if "--review" in flags:
        print_review(scenes, flow)
    if not errors:
        print("\nNot done yet: the review loop needs a read-through (run with --review for the flow sheet): "
              "does each opener answer the closing line before it, does every question get one answer, "
              "does anything appear before it is introduced?")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
