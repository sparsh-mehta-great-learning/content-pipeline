"""Regression test for the LOGIC FLOW checks in check_script.py. No browser, no network.

    python test_check_script.py

Each case is a tiny script (a list of scenes, each a list of spoken lines). The test says what the checker must report:
an ERROR for an answer with no question ("Yes:" after a statement, after a what/why/how question, mid-scene as well as
at a scene opener), a WARN for the softer problems, and nothing for wording that only looks like an answer ("No loop
means no check."). It also runs the worked example, which must stay clean, and the --review flow sheet.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parents[2] / "backend" / "engine"
sys.path.insert(0, str(HERE))
import check_script as cs  # noqa: E402

bad = []


def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok:
        bad.append(what)


def scenes(*groups):
    return [{"id": f"s{i}", "title": f"T{i}", "tagline": f"G{i}", "cues": [{"text": t} for t in g]}
            for i, g in enumerate(groups, start=1)]


def run(*groups):
    e, w, _ = cs.logic_issues(scenes(*groups))
    return e, w


def has(msgs, needle):
    return any(needle in m for m in msgs)


# ------------------------------------------------------------------ the case that started this
e, w = run(["Emily wants a loan.", "The bank has a rule."], ["Yes: the rule decides."])
check(has(e, "not a question"), "\"Yes:\" opening a scene after a plain statement is an ERROR")

e, w = run(["Emily wants a loan.", "Why does the bank refuse her?"], ["Yes: the rule says so."])
check(has(e, "what/why/how question"), "\"Yes:\" after a why-question is an ERROR (a why-question cannot be answered yes)")

e, w = run(["Emily wants a loan.", "How does the bank decide?"], ["No: it does not."])
check(has(e, "what/why/how question"), "\"No:\" after a how-question is an ERROR")

e, w = run(["Emily wants a loan.", "Can the bank approve her today?"], ["Yes: the rule allows it."])
check(not e and not w, "\"Yes:\" after a yes/no question is clean")

e, w = run(["Emily wants a loan.", "Isn’t eight thousand dollars enough?"], ["No: the rule needs more."])
check(not e and not w, "a negative-contraction yes/no question (Isn’t ...?) counts as yes/no")

e, w = run(["Emily wants a loan.", "Her income is high, right?"], ["Yes: eight thousand dollars a month."])
check(not e and not w, "a tag question (..., right?) counts as yes/no")

# mid-scene, not only at a scene opener
e, w = run(["Emily wants a loan.", "The bank checks her income.", "Yes: it is high enough.", "Then it checks the rate."])
check(has(e, "line 3") and has(e, "not a question"), "\"Yes:\" in the MIDDLE of a scene with no question before it is an ERROR")

e, w = run(["Emily wants a loan.", "Does the bank check her income?", "Yes: it reads the pay slip.", "Then it checks the rate."])
check(not e, "\"Yes:\" mid-scene right after a yes/no question is clean")

# other answer words
for word in ("Correct:", "Exactly:", "Yes, ", "Yes it does.", "No, it ", "Nope: "):
    e, w = run(["Emily wants a loan.", "The bank checks her income."], [word + "the rate is next."])
    check(has(e, "not a question"), f"answer opener {word.strip()!r} after a statement is an ERROR")

# things that only look like answers must be left alone
for ok_line in ("No loop means no check.", "No one catches the mistake.", "Right now the bank reads the form.", "Nothing is checked."):
    e, w = run(["Emily wants a loan.", "The bank checks her income."], [ok_line])
    check(not e and not w, f"{ok_line!r} is not an answer and is not flagged")

# alternatives and unclear questions are a WARN
e, w = run(["Emily wants a loan.", "Does the bank approve or refuse her?"], ["Yes: it approves her."])
check(not e and has(w, "alternatives"), "\"Yes:\" after an either/or question is a WARN")

# ------------------------------------------------------------------ other logic problems
e, w = run(["Yes: Emily wants a loan.", "The bank has a rule."])
check(has(e, "nothing came before"), "the video opening with \"Yes:\" is an ERROR")
e, w = run(["So Emily wants a loan.", "The bank has a rule."])
check(has(e, "nothing came before"), "the video opening with \"So\" is an ERROR")
e, w = run(["First, Emily wants a loan.", "The bank has a rule."])
check(not e, "the video opening with \"First,\" is allowed")
e, w = run(["It wants a loan.", "The bank has a rule."])
check(not e and has(w, "pronoun"), "the video opening with a bare pronoun is a WARN")

e, w = run(["Emily wants a loan.", "Can the bank approve her?", "Can it do so today?"], ["Yes: it can."])
check(has(w, "question follows a question"), "two questions in a row is a WARN")

e, w = run(["Emily wants a loan.", "The bank has a rule."], ["The rule decides.", "Does it approve her?"])
check(has(w, "ends on a question"), "the video ending on a question is a WARN")

e, w = run(["Emily wants a loan.", "Why does the bank refuse?"], ["Because the rule needs more income."])
check(not e and not w, "\"Because\" after a why-question is clean")
e, w = run(["Emily wants a loan.", "The bank refuses her."], ["Because the rule needs more income."])
check(has(w, "Because"), "\"Because\" with no why-question before it is a WARN")

e, w = run(["Emily wants a loan."], ["Second, the bank reads the form."])
check(has(w, "Second"), "\"Second,\" with no \"First,\" before it is a WARN")
e, w = run(["First, Emily wants a loan."], ["Second, the bank reads the form."], ["Third, it decides."])
check(not has(w, "appears without"), "First, Second, Third in order is clean")

e, w = run(["Emily wants a loan."], ["Finally, the bank decides."], ["The rule applies."], ["It ends."], ["Done."])
check(has(w, "Finally"), "\"Finally,\" in the middle of the video is a WARN")
e, w = run(["Emily wants a loan."], ["The rule applies."], ["Finally, the bank decides."])
check(not has(w, "Finally"), "\"Finally,\" in the last scene is clean")

# ------------------------------------------------------------------ whole files
ex = HERE.parent / "knowledge" / "examples" / "agentic-rag"
r = subprocess.run([sys.executable, str(HERE / "check_script.py"), str(ex)], capture_output=True, text=True)
check(r.returncode == 0 and "All mechanical checks passed" in r.stdout, "the worked example still passes with no ERROR and no WARN")

r = subprocess.run([sys.executable, str(HERE / "check_script.py"), str(ex), "--review"], capture_output=True, text=True)
check(r.returncode == 0 and "FLOW SHEET" in r.stdout and "QUESTIONS and what answers them" in r.stdout
      and "READ-THROUGH QUESTIONS" in r.stdout, "--review prints the flow sheet, the question list and the read-through questions")

with tempfile.TemporaryDirectory() as tmp:
    sc = {"title": "x", "motif": "loop", "scenes": [
        {"id": "a", "title": "A", "tagline": "a loop", "cues": [{"text": "Emily needs a loop.", "dur": 3, "beat": "x"},
                                                                 {"text": "What does the bank check?", "dur": 3, "beat": "x"}]},
        {"id": "b", "title": "B", "tagline": "b", "cues": [{"text": "Yes: the loop runs.", "dur": 3, "beat": "x"},
                                                             {"text": "The loop ends.", "dur": 3, "beat": "x"}]}]}
    Path(tmp, "script.json").write_text(json.dumps(sc), encoding="utf-8")
    r = subprocess.run([sys.executable, str(HERE / "check_script.py"), tmp], capture_output=True, text=True)
    check(r.returncode == 1 and "LOGIC" in r.stdout and "what/why/how" in r.stdout,
          "the command line exits 1 and names the logic error for a script that answers a what-question with Yes")

print("\nALL PASSED" if not bad else f"\n{len(bad)} FAILED")
sys.exit(1 if bad else 0)
