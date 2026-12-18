"""
textrules.py: the text rules build_segment.py and check_segment.py share.

Two families:

  Slide text stands alone. A reader with the sound off must understand every band,
  body line, callout, milestone label and stat caption without the narration.
  `sentence_problem` returns the reason a piece of slide text fails, or None.

  Narration never directs the eye. The listener is told what is true, never where on
  the slide to look. `scan_deixis` returns every match with a short name.

Both are pure functions over strings so test_checks.py can exercise them without a deck.
"""
import re

# ---------------------------------------------------------------------------
# Slide text stands alone
# ---------------------------------------------------------------------------
def label_colon(text, words=4):
    """A leading label of up to `words` words followed by a colon ("What changes: ...")."""
    return re.match(r"^(\S+\s+){0,%d}\S+:\s" % (words - 1), text) is not None
BARE_QUOTE = re.compile(r"^[\"“][^\"”]+[\"”][.!?]?$|:\s*[\"“][^\"”]+[\"”][.!?]?$")
SENT_END = re.compile(r"[.!?][\"”')]?$")
UPPER_START = re.compile(r"^[A-Z0-9\"“(]")


def sentence_problem(text, *, min_words=0, need_upper=True, allow_label=False, label_words=4):
    """Why `text` does not read as a standalone sentence, or None when it does.

    min_words   floor on the word count (0 disables)
    need_upper  require a capital, digit, quote or bracket at the start
    allow_label permit a leading 'Label: ' (never for bands or bodies)
    label_words how long a leading label may be before its colon counts (bands use 8)
    """
    t = str(text).strip()
    if not t:
        return "empty"
    if not SENT_END.search(t):
        return "does not end with . ! or ?"
    if need_upper and not UPPER_START.match(t):
        return "does not start with a capital letter"
    if not allow_label and label_colon(t, label_words) and not t.startswith("MONITOR"):
        return "opens with a label and a colon; write one sentence instead"
    if BARE_QUOTE.match(t):
        return "is a bare quote; say who said it and what follows from it in the same sentence"
    if min_words and len(t.split()) < min_words:
        return f"has {len(t.split())} words, under the floor of {min_words}"
    return None


def body_lines(text):
    """Split a body field (string or list) into the lines the builder will draw."""
    if isinstance(text, (list, tuple)):
        return [str(x) for x in text]
    return str(text).split("\n")


# ---------------------------------------------------------------------------
# Narration never directs the eye
# ---------------------------------------------------------------------------
SLOT = r"(rails?|cards?|columns?|cells?|bands?|rows?|nodes?|panels?|quadrants?|corners?|arrows?|tables?|slides?|charts?|diagrams?|schematics?|callouts?|grids?)"
POS = r"(top|bottom|left|right|upper|lower|left-hand|right-hand|middle|centre|center)"
EDGE = r"(top|bottom|left|right|upper|lower)"
ORD = r"(first|second|third|fourth|fifth|sixth|seventh|last|other|next|previous)"
MOD = r"(" + POS + "|" + ORD + r"|two|three|four|five|dashed|dotted|shaded|grey|gray|blue|red|white)"
DIRECTIVE = r"(look at|glance at|read|start with|begin with|see|notice|watch|take|hold|find|follow|scan|check|compare|run down|go down|run across)"
DISPLAY = r"(laid|lay|lays|laying|set|sets|setting|put|puts|putting|place|placed|places|show|shows|shown|showing|sit|sits|sitting|read|reads|reading|line|lined|lines)"
FURNITURE = r"(slide|caption|note|table|footer|rail|card|column|row|cell|band|node|chart|diagram|schematic|callout|grid|list|line|arrow|dot|numeral)"
META_VERB = r"(shows?|holds?|lists?|gives?|carries|carry|names?|says?|reads?|tells?|puts?|sets?|sums? up|captures?|lays?|walks?|follows?)"

DEIXIS = [
    (re.compile(r"\b" + DIRECTIVE + r" (the |this |that |each |both |those |these |all )?(" + MOD + r"[- ]?)*" + SLOT + r"\b"),
     "directive plus a slide part (\"read the top rail\", \"look at the left card\")"),
    (re.compile(r"\bthe " + POS + r"(-hand)? (" + SLOT + r"|box|half|two|three|four|side of the (slide|screen|table|diagram|chart|deck))\b"),
     "positional slide part (\"the left card\", \"the bottom rail\")"),
    (re.compile(r"\bthe " + ORD + r" " + SLOT + r" ((is|are|was|were) (where|what|how|the ones?|for)|" + META_VERB + r")\b"),
     "ordinal slide part as subject (\"the third column is where\", \"the fourth cell shows\")"),
    (re.compile(r"(^|[.;:!?] *)(now |and |then |so |but )?(on|to|at|in|from) the " + EDGE + r"(-hand)?(,| (is|are|was|were|sits?|we|comes?|" + SLOT + r"|half|side of the (slide|screen|table|diagram|chart|deck)))\b"),
     "clause opens on a position (\"On the left,\", \"On the right is\")"),
    (re.compile(r"(^|[.;:!?] *)(now|next|then|and now|and then|so now) the (" + POS + "|" + ORD + r") " + SLOT + r"\b"),
     "\"now the right card\""),
    (re.compile(r"\b" + DISPLAY + r" (them |these |those |it |both |the [\w' ]{1,30} |[\w' ]{1,30} )?side by side\b"),
     "laid side by side"),
    (re.compile(r"\b(the|this|that|each) " + FURNITURE + r" (says|said|carries|carry|follows|gives|shows|names|holds|lays|lists|puts|sets|reads|tells|sums up|captures|walks|is where|is what|has the|have the)\b"),
     "slide furniture as the subject (\"the table holds\", \"the band captures\")"),
    (re.compile(r"\b(the|this|that|next|last|previous|earlier|following|first|final|one|two|three|four|five|six|seven|every|each) slides?\b|\bon (the|this) slide\b"),
     "names the slide"),
    (re.compile(r"\b(number|figure|date|label|word|line|quote|arrow|dot|band|box|card|column|rail|row) (on|at|in|to) the " + POS + r"\b"),
     "an element at a position (\"the line at the bottom\")"),
]

# Openers that direct the eye rather than say something. Warning, like the other opener rules.
EYE_OPENER = re.compile(
    r"^(look|glance|read|start with|begin with|put|set|lay|take|hold|notice|watch|see|find|follow|picture|imagine)\b"
    r"|^here (is|are|'s) .{0,45}?\b(walk|loop|chain|sequence|table|list|grid|picture|diagram|rail|card|column|row|slide|itself|in order)\b",
    re.I,
)


def scan_deixis(text):
    """Every eye-direction match in a narration paragraph: list of (name, matched text)."""
    low = text.lower()
    hits, seen = [], set()
    for pat, name in DEIXIS:
        for m in pat.finditer(low):
            span = (m.start(), m.end())
            if any(a <= span[0] and span[1] <= b for a, b in seen):
                continue
            seen.add(span)
            hits.append((name, text[m.start():m.end()].strip()))
    return hits


# ---------------------------------------------------------------------------
# Voice: first-person plural, second person sparingly
# ---------------------------------------------------------------------------
WE = re.compile(r"\b(we|We|our|Our|ours|us|let's|Let's|we're|We're|we've|We've|we'll|We'll|we'd|ourselves)\b")   # case-sensitive: US is a country
YOU = re.compile(r"\b(you|your|yours|yourself|yourselves|you're|you've|you'll|you'd)\b", re.I)
QUOTED = re.compile(r"[\"“][^\"”]{0,300}[\"”]")


def voice_counts(nar):
    """(first-person-plural matches, second-person matches outside quotation marks)."""
    return len(WE.findall(nar)), len(YOU.findall(QUOTED.sub(" ", nar)))


# ---------------------------------------------------------------------------
# Voice: no self-corrections, restarts or fillers (writing.md, "Register")
# ---------------------------------------------------------------------------
SELF_CORRECTION = [
    (re.compile(r",\s*sorry\b", re.I), "sorry"),
    (re.compile(r"\bor rather\b", re.I), "or rather"),
    (re.compile(r"\blet me (be (exact|precise|clear)|rephrase|put that (again|another way)|say that again)\b", re.I), "let me be exact"),
    (re.compile(r",\s*well,\s", re.I), "mid-sentence well"),
    (re.compile(r"\b(i mean|scratch that|no, wait|wait, no)\b", re.I), "filler"),
    (re.compile(r"\.\.\.|\u2026"), "ellipsis restart"),
]


def scan_self_correction(nar):
    """Every self-correction or filler marker in a narration paragraph: list of (name, matched text)."""
    hits = []
    for pat, name in SELF_CORRECTION:
        for m in pat.finditer(nar):
            hits.append((name, nar[max(0, m.start() - 20):m.end() + 20].strip()))
    return hits


# ---------------------------------------------------------------------------
# Every deliverable: dashes, contrastive constructions, evaluative filler
# (writing.md, "Every deliverable"). Other skills keep their own copy of these lists, for example
# scripts/guiderules.py; a change here is made there too.
# ---------------------------------------------------------------------------
CONTRASTIVE = [
    (r"\bnot (just|only|merely|simply)\b", "not just / not only"),
    (r"\b(isn'?t|is not|aren'?t|are not|wasn'?t|was not) (just |only |merely |simply )?(a |an |the )?[^.;:]{1,45}?[,;] (it'?s|it is|they'?re|they are|but)\b", "this isn't X, it's Y"),
    (r"\brather than (just|simply|merely)\b", "rather than just"),
    (r"\bnot about\b[^.]{1,60}\b(but|it'?s about)\b", "not about X but Y"),
    (r"\bless about\b[^.]{1,60}\bmore about\b", "less about X, more about Y"),
]

EVALUATIVE = [
    "impressive", "powerful", "robust", "seamless", "seamlessly", "transformative", "exciting",
    "cutting-edge", "cutting edge", "game-changing", "game changer", "revolutionary", "remarkable",
    "incredible", "stunning", "groundbreaking", "unprecedented", "breathtaking", "amazing",
]


def scan_prose(text):
    """Every "Every deliverable" violation in a block of prose: list of (name, matched text).

    Dashes, contrastive constructions and evaluative filler. The caller decides whether a hit
    is an error or a warning, and is responsible for stripping anything exempt (a pasted prompt,
    a quoted practitioner) before calling.
    """
    hits = []
    for ch, name in (("—", "em dash"), ("–", "en dash")):
        idx = text.find(ch)
        if idx >= 0:
            hits.append((name, text[max(0, idx - 25):idx + 25].strip()))
    low = text.lower()
    for pat, name in CONTRASTIVE:
        m = re.search(pat, low)
        if m:
            hits.append((f"contrastive construction ({name})", text[max(0, m.start() - 10):m.end() + 10].strip()))
    for w in EVALUATIVE:
        m = re.search(rf"\b{re.escape(w)}\b", low)
        if m:
            hits.append((f"evaluative filler '{w}'", text[max(0, m.start() - 20):m.end() + 20].strip()))
    return hits
