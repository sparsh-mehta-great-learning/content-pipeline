"""
textrules.py: narration rules shared by check_animate.py and narrationrules.py.

Narration never directs the eye: the listener is told what is true, never where on the screen to look
(`scan_deixis`). Also: voice counts (we / you), self-corrections, contrastive constructions and evaluative filler.
All are pure functions over strings, so the unit tests can exercise them directly.
"""
import re

# Curly apostrophes (’ ‘) as straight ones, so a rule written "isn'?t" also catches "isn’t". One character for one,
# so match positions and snippets stay the same.
_APOSTROPHES = str.maketrans({"\u2019": "'", "\u2018": "'"})


def straight(text):
    return str(text).translate(_APOSTROPHES)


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
    low = straight(text).lower()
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
    nar = straight(nar)
    return len(WE.findall(nar)), len(YOU.findall(QUOTED.sub(" ", nar)))


# ---------------------------------------------------------------------------
# Voice: no self-corrections, restarts or fillers (narration-style.md, "The voice")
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
    nar, hits = straight(nar), []
    for pat, name in SELF_CORRECTION:
        for m in pat.finditer(nar):
            hits.append((name, nar[max(0, m.start() - 20):m.end() + 20].strip()))
    return hits


# ---------------------------------------------------------------------------
# Every deliverable: dashes, contrastive constructions, evaluative filler
# (writing.md, "Every deliverable"). Other skills keep their own copy of these lists, for example
# guiderules.py; a change here is made there too.
# ---------------------------------------------------------------------------
CONTRASTIVE = [
    (r"\bnot (just|only|merely|simply)\b", "not just / not only"),
    (r"\b(isn'?t|is not|aren'?t|are not|wasn'?t|was not) (just |only |merely |simply )?(a |an |the )?[^.;:]{1,45}?[,;] (it'?s|it is|they'?re|they are|but)\b", "this isn't X, it's Y"),
    (r"\brather than (just|simply|merely)\b", "rather than just"),
    (r"\bnot about\b[^.]{1,60}\b(but|it'?s about)\b", "not about X but Y"),
    (r"\bless about\b[^.]{1,60}\bmore about\b", "less about X, more about Y"),
]

# The one shared list of banned words. check_animate.py, narrationrules.py, check_script.py and intro_outro.py all read
# these, so a word has the same severity everywhere it is checked.
# ERROR: evaluative filler (writing.md, "No evaluative filler").
EVALUATIVE = [
    "impressive", "powerful", "robust", "seamless", "seamlessly", "transformative", "exciting",
    "cutting-edge", "cutting edge", "game-changing", "game changer", "revolutionary", "remarkable",
    "incredible", "stunning", "groundbreaking", "unprecedented", "breathtaking", "amazing", "innovative",
]
# WARN: evaluative words that are sometimes plain description ("a great deal", "best-in-class" quoted from a vendor).
EVALUATIVE_SOFT = ["best-in-class", "great", "terrific", "fantastic"]
# ERROR: words that read as machine-written or as marketing (narration-style.md, "Banned"). "harness" and "unlock" are
# left out on purpose: a harness is a subject this skill teaches.
MACHINE_WORDS = ["leverage", "leveraging", "empower", "delve", "holistic", "synergy", "paradigm", "streamline", "elevate",
                 "unpack", "deep dive", "dive into", "game-changer", "navigate the landscape", "fast-paced world",
                 "in conclusion", "to sum up"]


def word_hits(text, words):
    """The words from `words` that occur in `text` as whole words, case-insensitive, in list order."""
    low = straight(text).lower()
    return [w for w in words if re.search(r"\b" + re.escape(w) + r"\b", low)]
