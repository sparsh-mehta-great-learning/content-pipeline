"""narrationrules.py: the narration rules every program shares (references/writing.md), plus the optional rule packs
a profile switches on with `rule_packs` (PACKS below). Taken from ainp-module's check_segment.py and textrules.py.
"""
import re

from textrules import EYE_OPENER, straight  # noqa: E402

# The learner has the video and nothing else (writing.md, "Narration: what the listener has").
SPEECH_VERB = r"(says|said|say|has|have|had|gives|gave|dates|puts|put|reads|states|stated|reports|reported|found|finds|calls|called|could not|cannot|can't|couldn't|marks|notes|noted)"
PRODUCTION = [
    (r"\bbriefs?\b", "brief"),
    (r"\breconciliation\b", "reconciliation"),
    (r"\bprovenance\b", "provenance"),
    (r"\bmonitor\b", "MONITOR"),
    (r"(^|[.;:,] *)(so |and |then |please |do )?verify\b", "verify (as an instruction)"),
    (r"\bbefore (you )?(publish|publishing|recording|record)\b", "before publishing"),
    (r"\bpublish date\b", "publish date"),
    (r"\bflag(ged)? on this slide\b", "flag on this slide"),
    (r"\bthe flag on\b", "the flag"),
    (r"\bthe (production|current) build\b", "the build"),
]
GENERIC_SOURCE = [
    (r"\b(one|two|three|a|another|the|all three|both|each|every|no|neither) (account|report|source|write-?up|record|document)s?\b(?! (page|number|details|settings|holder|takeover|manager|card|type))[^.;]{0,40}?\b" + SPEECH_VERB + r"\b", "one report says"),
    (r"\bthe primary sources?\b", "the primary sources"),
    (r"\bone of them (says|calls|dates|puts|reads|has)\b", "one of them says"),
    (r"\bthe record (says|shows|has)\b", "the record says"),
    (r"\bunreconciled\b", "unreconciled"),
    (r"\bsingle[- ]source\b", "single-source"),
]
ARC = [
    (r"\b(the|this|our|a) (click|landing|hook|beat|arc|reversal|hand-?off|module close) (for|of|in|on) (this|the) (segment|module|slide)\b", "the click for this segment"),
    (r"\bclick for this\b", "click for this"),
    (r"\b(that|this|here) is (the|our) (click|landing|hook|reversal|hand-?off)\b", "that is the click"),
    (r"\bthe (landing|hand-?off|module close)\b", "the landing"),
]
NUMBER_WORD = r"(one|two|three|four|five|six|seven|eight|nine|ten|\d+)"
SEGMENT_NUMBER = [
    (r"\bsegments? " + NUMBER_WORD + r"\b", "segment three"),
    (r"\b(first|second|third|fourth|fifth|sixth|seventh) segment\b", "the third segment"),
    (r"\bsegment number\b", "segment number"),
]
HANDS_ON = [(r"\bhands[- ]on\b", "hands-on")]

# ---------------------------------------------------------------------------
# Rule packs: a profile lists the ones it wants in `rule_packs`. Each applies to narration and on-screen text.
# ---------------------------------------------------------------------------
# Course conventions are stated, never labelled (profiles/ainp_sample/writing.md).
COURSE_LABEL = [
    (r"\b(the|this|our) course'?s?\b(?! of (action|events|treatment|study|the))", "the course / the course's"),
    (r"\bcourse (framework|template|rule|convention|guidance|material)s?\b", "course framework"),
    (r"\b(the|our|this) framework'?s\b", "the framework's"),
    (r"\bthe framework (says|calls|gives|treats|recommends|adds|lists|sets|puts|names|uses|defines|asks)\b", "the framework says"),
    (r"\brules? of thumb\b", "rule of thumb"),
    (r"\bno outside source\b", "no outside source"),
]
# Enterprise readers do not work in developer file formats (profiles/ainp_sample/writing.md).
DEV_FORMAT = [
    (r"\bmark ?down\b", "markdown"),
    (r"\bjson\b", "JSON"),
    (r"\bya?ml\b", "YAML"),
    (r"\bxml\b", "XML"),
    (r"\bhtml\b", "HTML"),
    (r"\bcode blocks?\b", "code block"),
    (r"\.md\b", ".md file"),
]
# Recordings watched for years: no dates, no "today", no forecasts. Off by default, because a program about fast-moving
# tools (named models, dated figures) needs them; a program with lasting content switches it on.
EVERGREEN = [
    (r"\b(19|20)\d\d\b", "a year in digits"),
    (r"\b(nineteen|twenty) (hundred|(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[- ]\w+|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|oh \w+)\b", "a year in words"),
    (r"\b(currently|nowadays|these days|at the moment|as of (now|today|this writing)|right now|the latest|up to date)\b", "currently / nowadays"),
    (r"\btoday\b", "today"),
    (r"\bby (the year )?(twenty|20)\w*\b", "a forecast"),
]
PACKS = {
    "course_label": (COURSE_LABEL, "labels a course convention"),
    "dev_format": (DEV_FORMAT, "developer file format"),
    "evergreen": (EVERGREEN, "dates the recording"),
}


def scan_packs(text, packs):
    """Every hit of the named rule packs in a block of text: list of (kind and rule, matched text)."""
    low, hits = straight(text).lower(), []
    for name in packs:
        group, kind = PACKS[name]
        for pat, rule in group:
            m = re.search(pat, low)
            if m:
                hits.append((f"{kind} ({rule})", text[max(0, m.start() - 20):m.end() + 20].strip()))
    return hits
# Openers that announce a topic instead of saying something: "Now the word separate, ...",
# "Four rows of vendor results.", "Three shapes, and the middle one ...".
TOPIC_OPENER = re.compile(
    r"^(now|next|then|first|second|third|finally|so),? (the|a|an|one|two|three|four|five|six|seven|eight|nine|ten) \w+"
    r"|^(one|two|three|four|five|six|seven|eight|nine|ten|\d+) [\w-]+( [\w-]+)?,",
    re.I,
)



def label_opener(nar):
    """First sentence of a narration paragraph, if it reads as a label rather than speech.

    Returns (sentence, reason) or None. Heuristic, so the caller records a warning.
    """
    text = nar.strip()
    if not text:
        return None
    m = re.match(r"(.+?[.!?:])(\s|$)", text)
    first = m.group(1).strip() if m else text
    words = first.split()
    if first.endswith(":"):
        return first, "ends with a colon"
    if EYE_OPENER.match(first):
        return first, "eye-direction opener"
    if len(words) < 8:
        return first, f"{len(words)} words"
    if TOPIC_OPENER.match(first):
        return first, "topic announcement"
    return None




def snippet(body, m, pad=12):
    return body[max(0, m.start() - pad):m.end() + pad].strip()



# ---------------------------------------------------------------------------
# Narration craft (references/narration-style.md): shared by every program, from the natural-narration-script skill.
# ---------------------------------------------------------------------------
QUOTED = re.compile(r"[\"\u201c][^\"\u201d]{0,300}[\"\u201d]")
# The narration speaks as "we". A practitioner's own quoted words may say I.
FIRST_SINGULAR = re.compile(r"\b(I|I'll|I'd|I've|I'm|me|my|mine|myself|let me)\b|\bLet me\b")
# Words that read as machine-written or as marketing. "harness" and "unlock" are left out on purpose: a harness is a
# subject this skill teaches. evaluative filler (impressive, seamless, ...) is in textrules.EVALUATIVE.
BANNED_WORDS = ["leverage", "leveraging", "empower", "delve", "holistic", "synergy", "paradigm", "streamline", "elevate",
                "unpack", "deep dive", "dive into", "game-changer", "navigate the landscape", "fast-paced world",
                "in conclusion", "to sum up"]
# Phrases that sound generated. ERROR: unambiguous.
AI_SPEAK = [
    (r"\bhere'?s the (thing|catch|point|trap|part|real)\b|\bhere is the (thing|catch|point|trap|part|real)\b", "here's the thing"),
    (r"\bthe (catch|trap|twist|real question|real issue|uncomfortable truth)\b( is|:)", "the catch is"),
    (r"\bnotice (that|how)\b", "notice that"),
    (r"\b(quietly|surprisingly)\b", "quietly / surprisingly"),
    (r"\bexactly (why|what|where|how)\b", "exactly why"),
    (r"\b(it turns out|let that sink in|make no mistake|the truth is|needless to say|at the end of the day)\b", "stock phrase"),
    (r"\?\s+(No|Not at all|Not quite|Not so|Not really|It does not|It did not|It is not|It isn't|Rarely|Never)[.,!]", "a question answered by a negated fragment"),
]
# Phrases that often are, but need a reading. WARN.
AI_SPEAK_SOFT = [
    (r"\binstead of\b", "instead of (contrast?)"),
    (r"\bthe (point|part|thing|question) (is|here is)\b", "the point is"),
    (r"\bmore than you (might )?(think|expect)\b", "more than you think"),
]
# Dr. Sarkar's markers belong to the voice at about his rate; flagged when one segment overuses them.
MARKER_CAPS = {r"\bin other words\b": ("in other words", 2), r"\bsimply\b": ("simply", 3),
               r"\bso far,? so good\b": ("so far, so good", 1), r"\btry (this|it|them) out\b": ("try this out", 1)}
FILLER = re.compile(r"\b(um|uh|erm)\b|,\s*you know\s*,|(^|[.?!]\s+)you know,", re.I)
PASSIVE = re.compile(r"\b(is|are|was|were|been|being|be|gets|got|get|getting)\s+(?:\w+ly\s+)?"
                     r"(\w+ed|written|read|seen|done|made|built|given|taken|shown|known|held|sent|paid|caught|"
                     r"found|chosen|told|left|kept|brought|bought|sold|signed|run)\b(?!\s+(that|about|in|with|of)\b)", re.I)
ADJ_OK = {"tired", "worried", "interested", "used", "supposed", "based", "concerned", "involved", "connected", "designed",
          "trained", "excited", "required", "related", "allowed", "needed", "expected", "limited", "supervised",
          "unsupervised", "labelled", "labeled", "stored", "saved", "logged", "called", "named", "listed", "agreed", "closed",
          "open", "finished", "done", "ready", "set", "sure"}
SENTENCE = re.compile(r"[^.!?]+[.!?]+")


def scan_craft(nar):
    """Per-scene craft findings: list of (level, text). `level` is "error" or "warn"."""
    nar = straight(nar)
    out, low = [], nar.lower()
    outside = QUOTED.sub(" ", nar)
    for m in FIRST_SINGULAR.finditer(outside):
        out.append(("error", f"speaks as I ({m.group(0)}): \"{snippet(outside, m)}\"; the narration speaks as we"))
        break
    for w in BANNED_WORDS:
        if re.search(r"\b" + re.escape(w) + r"\b", low):
            out.append(("error", f"machine or marketing word '{w}'"))
    for pat, name in AI_SPEAK:
        m = re.search(pat, nar, re.I)
        if m:
            out.append(("error", f"sounds generated ({name}): \"{snippet(nar, m)}\"; state the point in a plain sentence"))
    for pat, name in AI_SPEAK_SOFT:
        m = re.search(pat, nar, re.I)
        if m:
            out.append(("warn", f"may sound generated or contrastive ({name}): \"{snippet(nar, m)}\""))
    m = FILLER.search(nar)
    if m:
        out.append(("warn", f"vocal filler: \"{snippet(nar, m)}\""))
    for m in PASSIVE.finditer(outside):
        if m.group(2).lower() not in ADJ_OK:
            out.append(("warn", f"passive voice? name who acts: \"{snippet(outside, m, 15)}\""))
            break
    sents = [x.strip() for x in SENTENCE.findall(nar) if x.strip()]
    if len(sents) >= 4:
        avg = sum(len(x.split()) for x in sents) / len(sents)
        if avg > 24:
            out.append(("warn", f"sentences average {avg:.0f} words; the spoken rhythm is about fifteen, so split the long ones"))
        elif avg < 9:
            out.append(("warn", f"sentences average {avg:.0f} words; a run of clipped sentences sounds machine-made, so join some"))
    return out


def segment_craft(nars, lays):
    """Whole-segment craft findings (warnings): marker overuse, and a segment with almost no self-posed questions."""
    out, text = [], straight(" ".join(nars)).lower()
    for pat, (name, cap) in MARKER_CAPS.items():
        n = len(re.findall(pat, text))
        if n > cap:
            out.append(f"'{name}' appears {n} times in this segment; the voice keeps it to {cap} at most")
    content = [n for n, lay in zip(nars, lays) if lay not in ("cover", "agenda", "list", "summary", "close", "three_column", "landing")]
    asking = sum("?" in n for n in content)
    if content and asking * 2 < len(content):
        out.append(f"only {asking} of {len(content)} content scenes pose a question and answer it; the teaching voice asks one or two a scene")
    return out
