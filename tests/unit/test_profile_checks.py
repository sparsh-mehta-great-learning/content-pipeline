#!/usr/bin/env python3
"""test_profile_checks.py: regression tests for what module-animator adds to the engine.

    python test_profile_checks.py

Covers: profile loading, the segment frame, the profile's rule packs (narration and on-screen text), short-scene
timing, the `briefs` -> `refs` alias, the provenance section, and intake.py check on a hand-written inputs file.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parents[2] / "backend" / "engine"
sys.path.insert(0, str(HERE))
import build_scenes as B  # noqa: E402
import check_animate as C  # noqa: E402
from program_profile import ProfileError, load  # noqa: E402

FAILS = []
NAR = ("We have all watched a careful plan fall apart on the second day, and the reason is rarely the plan itself. "
       "It is usually the part we never wrote down, because it felt too obvious to say out loud. ") * 3


def check(name, cond):
    print(("ok   " if cond else "FAIL ") + name)
    if not cond:
        FAILS.append(name)


def scene(layout, **kw):
    s = {"layout": layout, "title": f"A {layout} scene", "narration": kw.pop("narration", NAR)}
    s.update(kw)
    return s


def spec(layouts, **top):
    sp = {"profile": "ainp_sample", "module": "Test", "segment": 1, "title": "Frame Test",
          "voice_notes": ["Plain pace.", "Dates in full."],
          "slides": [scene(l) for l in layouts]}
    sp.update(top)
    return B.validate(sp)


def errors_of(sp):
    e, w = [], []
    C.frame_checks(sp, e)
    C.narration_checks(sp, e, w)
    return e, w


# Profiles
check("ainp profile loads", load("ainp_sample")["unit"] == "Week")
try:
    load("nope")
    check("unknown profile refused", False)
except ProfileError:
    check("unknown profile refused", True)
try:
    B.validate({"module": "x", "segment": 1, "title": "x", "slides": []})
    check("spec without profile refused", False)
except B.SpecError as e:
    check("spec without profile refused", "profile" in str(e))

# Frame
good = ["cover", "agenda", "two_card", "flow", "summary"]
e, _ = errors_of(spec(good))
check("valid frame passes", not [x for x in e if x.startswith("frame")])
final = ["cover", "agenda", "two_card", "summary", "three_column", "landing"]
e, _ = errors_of(spec(final))
check("valid final-segment frame passes", not [x for x in e if x.startswith("frame")])
e, _ = errors_of(spec(["cover", "two_card", "agenda", "summary"]))
check("agenda not second fails", any("scene 2 must be the `agenda`" in x for x in e))
e, _ = errors_of(spec(["cover", "agenda", "two_card", "flow"]))
check("missing summary fails", any("last scene must be the `summary`" in x for x in e))
e, _ = errors_of(spec(["cover", "agenda", "two_card", "summary", "flow", "landing"]))
check("final segment without a close scene fails", any("`close`" in x for x in e))
e, _ = errors_of(spec(["cover", "agenda"] + ["two_card"] * 6 + ["summary"]))
check("seven content scenes fail the cap of six", any("7 content scenes" in x for x in e))
e, _ = errors_of(spec(["cover", "agenda", "list"] + ["definition"] * 5 + ["summary"]))
check("the module objectives list does not count toward the cap", not any("content scenes" in x for x in e))

# Scene kinds (scene-kinds.md): the frame accepts `close`, and a bad kind is refused with the known kinds
new_final = ["cover", "agenda", "definition", "summary", "close", "landing"]
e, _ = errors_of(spec(new_final))
check("final segment with a `close` scene passes the frame", not [x for x in e if x.startswith("frame")])
e, _ = errors_of(spec(["cover", "agenda", "definition", "comparison", "process", "number", "excerpt", "summary"]))
check("every teaching kind passes the frame", not [x for x in e if x.startswith("frame")])
try:
    spec(["cover", "agenda", "pie_chart", "summary"])
    check("unknown scene kind refused", False)
except B.SpecError as ex:
    check("unknown scene kind refused", "definition" in str(ex))
sp = spec(["cover", "agenda", "definition", "summary"])
sp["slides"][2]["labels"] = ["A short label", "This label has far too many words in it"]
_, w = errors_of(sp)
check("a label over four words warns", any("far too many words" in x for x in w))

# Short scenes: no minimum length. A 60-word agenda and a 60-word content scene are both fine
short = " ".join(NAR.split()[:60])
sp = spec(good)
sp["slides"][1]["narration"] = short
sp["slides"][2]["narration"] = short
_, w = errors_of(sp)
check("agenda uses the 20 to 60 s range", not any(x.startswith("scene 2 (agenda)") for x in w))
check("a short content scene is not flagged (no floor)", not any("floor" in x for x in w))

# Rule packs
sp = spec(good)
sp["slides"][2]["narration"] = NAR + " The course's own test sorts the work."
sp["slides"][3]["left"] = {"head": "Old way", "body": "We sent the summary as JSON."}
e, _ = errors_of(sp)
check("course_label pack fires in narration", any("scene 3 narration: labels a course convention" in x for x in e))
check("dev_format pack fires on screen", any("scene 4 on-screen text: developer file format" in x for x in e))


# Narration craft (narration-style.md): rules every program shares
def narr_errs(extra, profile_packs=None):
    sp = spec(good)
    sp["slides"][2]["narration"] = NAR + " " + extra
    e, w = errors_of(sp)
    return [x for x in e if x.startswith("scene 3 narration")], [x for x in w if x.startswith("scene 3 narration")]
e, _ = narr_errs("I have done this myself, and I will admit the part I never checked.")
check("first person singular is an error", any("speaks as I" in x for x in e))
e, _ = narr_errs('One practitioner put it this way: "I never trust the first draft."')
check("an I inside a quotation is allowed", not any("speaks as I" in x for x in e))
e, _ = narr_errs("We can leverage the cache to speed this up.")
check("a machine or marketing word is an error", any("'leverage'" in x for x in e))
e, _ = narr_errs("The harness decides what the agent may call.")
check("harness is not banned (a taught subject)", not any("machine or marketing" in x for x in e))
e, _ = narr_errs("Here's the thing about retries, they cost money.")
check("AI-speak is an error", any("sounds generated" in x for x in e))
e, w = narr_errs("Did the check pass? It did not.")
check("a question answered by a negated fragment is an error", any("negated fragment" in x for x in e))
_, w = narr_errs("The report was written by the analyst on Friday.")
check("passive voice is a warning", any("passive voice" in x for x in w))
sp = spec(good)
for i in (1, 2, 3):
    sp["slides"][i]["narration"] = NAR + " In other words, simply put. In other words, again. In other words, once more."
_, w = errors_of(sp)
check("marker overuse warns for the segment", any("'in other words' appears" in x for x in w))
sp = spec(good)
sp["slides"][2]["narration"] = NAR + " In 2026 the cost fell, and today it is lower."
sp["_profile"]["rule_packs"] = ["evergreen"]
e, _ = errors_of(sp)
check("evergreen pack fires only when switched on", any("dates the recording" in x for x in e))
sp["_profile"]["rule_packs"] = []
e, _ = errors_of(sp)
check("evergreen pack is off by default", not any("dates the recording" in x for x in e))

# refs alias and provenance
sp = spec(good, topic="A topic", learning_outcomes=["Do a thing (supported)"])
sp["slides"][2]["narration"] = NAR + " Half of them, fifty percent, said so in twenty twenty-six."
sp["slides"][2]["sources"] = [{"claim": "Fifty percent said so", "briefs": ["research-brief-claude"]}]
sp["slides"][2]["narration"] += " 50"
sp = B.validate(sp)
check("briefs read as refs", sp["slides"][2]["sources"][0].get("refs") == ["research-brief-claude"])
with tempfile.TemporaryDirectory() as d:
    out = Path(d) / "prov.md"
    B.write_provenance(sp, out)
    t = out.read_text(encoding="utf-8")
    check("provenance lists topic and outcomes", "- Topic: A topic" in t and "Do a thing" in t)
    check("provenance has no hook section", "Hook" not in t)
check("script.json carries profile voice", B.to_script(sp)["edge_voice"] == load("ainp_sample")["voice"]["edge_voice"])

# intake.py check on a hand-written file
with tempfile.TemporaryDirectory() as d:
    f = Path(d) / "module-inputs.md"
    f.write_text("# Module inputs\n\n## Week\n\n3\n\n## Week name\n\nTest Week\n\n## Prerequisites\n\n- How an agent calls tools\n\n## Learning outcomes\n\n"
                 "1 - Do one thing.\n2 - Do another.\n\n## Conceptual topics\n\n1 - First: a; b\n2 - Second\n\n"
                 "## Tools\n\nClaude, ChatGPT\n\n## Hands-on exercises\n\n1. An exercise\nFunction: Finance\n", encoding="utf-8")
    r = subprocess.run([sys.executable, str(HERE / "intake.py"), "check", "--profile", "ainp_sample", str(f)],
                       capture_output=True, text=True, encoding="utf-8")
    info = json.loads(r.stdout)
    check("intake check passes a complete file", r.returncode == 0 and info["topics"] == ["First: a; b", "Second"])
    check("intake check reads deferred titles", info["deferred"]["Hands-on exercises"] == ["An exercise"])
    f.write_text("# Module inputs\n\n## Week\n\n3\n", encoding="utf-8")
    r = subprocess.run([sys.executable, str(HERE / "intake.py"), "check", "--profile", "ainp_sample", str(f)],
                       capture_output=True, text=True, encoding="utf-8")
    check("intake check fails a file missing sections", r.returncode == 1)

# Storyline, stale text, prerequisites (references/narrative-arc.md, scene-design.md "No stale text")
def story(sp):
    e, w = [], []
    C.story_checks(sp, e, w)
    return e, w


ST = {"follows": "a planning team", "situation": "a plan that falls apart", "anchors": ["careful plan", "the plan"]}
e, w = story(spec(good))
check("a spec without a storyline is an error", any("storyline" in x for x in e))
e, w = story(spec(good, storyline=ST))
check("every story scene naming an anchor passes", not e and not [x for x in w if "storyline" in x])
sp = spec(good, storyline=ST)
sp["slides"][3]["narration"] = "An agent reads the ticket and decides which tool to call before it answers anyone."
e, w = story(sp)
check("a story scene that drops the storyline warns", any("scene 4" in x and "storyline drops out" in x for x in w))
sp = spec(good, storyline=ST)
sp["slides"][1]["narration"] = "An agenda narration with no anchor at all, which is fine for a frame scene like this one."
e, w = story(sp)
check("the agenda is not held to the storyline", not [x for x in w if "scene 2" in x])
try:
    spec(good, storyline={"follows": "x", "situation": "y", "anchors": []})
    check("a storyline without anchors is refused", False)
except B.SpecError:
    check("a storyline without anchors is refused", True)
sp = spec(good, storyline=ST)
sp["slides"][2]["labels"] = ["Careful plan", "Quarterly forecast"]
e, w = story(sp)
check("a label the narration never says warns", any("Quarterly forecast" in x for x in w) and not any("Careful plan" in x for x in w))
sp = spec(good, storyline=ST)
sp["slides"][2]["labels"] = ["{label}"]
sp["slides"][3]["narration"] = NAR + " TODO: add the example here."
e, w = story(sp)
check("placeholder text on screen is an error", any("scene 3 on-screen" in x and "placeholder" in x for x in e))
check("placeholder text in narration is an error", any("scene 4 narration" in x and "placeholder" in x for x in e))
e, w = story(spec(good, storyline=ST, prerequisites="how an agent plans and calls tools"))
check("segment 1 without the prerequisite line warns", any("already knows" in x for x in w))
sp = spec(good, storyline=ST, prerequisites="how an agent plans and calls tools")
sp["slides"][0]["narration"] = NAR + " We already know how an agent plans its steps and calls its tools, so we go straight on."
e, w = story(sp)
check("segment 1 with the prerequisite line passes", not any("already knows" in x for x in w))
e, w = story(spec(good, storyline=ST, prerequisites="how an agent plans", segment=2))
check("later segments are not asked to restate the prerequisites", not any("already knows" in x for x in w))

print(f"\n{'all passed' if not FAILS else str(len(FAILS)) + ' failed'}")
sys.exit(1 if FAILS else 0)
