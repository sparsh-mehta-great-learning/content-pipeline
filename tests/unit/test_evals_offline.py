"""Offline test of evals/judge_segment.py: prompts render, results are scored and saved. No network, no keys.

    python tests/unit/test_evals_offline.py
"""
import json
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "evals"))

import judge_segment as J  # noqa: E402
from backend.agent import runs  # noqa: E402

FX = ROOT / "tests" / "regression" / "fixtures" / "measuring-ai-pilots" / "animated-video"
bad = []


def check(ok, label):
    print(("ok   " if ok else "FAIL ") + label)
    if not ok:
        bad.append(label)


class FakeClaude:
    def __init__(self, score):
        self.score, self.calls = score, []

    def json(self, run, stage, system, user, schema, *, label=""):
        self.calls.append((stage, system, user, label))
        return {"criteria": [{"name": c, "score": self.score, "evidence": "q", "note": ""} for c in J.CRITERIA],
                "summary": "fine"}


tmp = Path(tempfile.mkdtemp(prefix="pipeline-eval-test-"))
try:
    run = runs.Run(tmp / "run")
    plans = run.out / "plan" / "segment_plans"
    plans.mkdir(parents=True)
    shutil.copy(FX / "plan" / "segment_plans" / "segment1.md", plans / "segment1.md")
    (run.out / "segment1").mkdir(parents=True)
    (run.out / "segment1" / "Segment1_video_script.md").write_text("Scene one narration.", encoding="utf-8")
    (plans / "segment2.md").write_text("plan for a segment that was never built", encoding="utf-8")

    good = FakeClaude(5)
    r = J.judge(run, 1, good)
    stage, system, user, label = good.calls[0]
    check(stage == "eval" and label == "segment1", "the call is logged as stage eval, per segment")
    check("{{" not in system + user, "every prompt placeholder is filled")
    check("Scene one narration." in user and "<segment_plan>" in user, "the script and the plan reach the judge")
    check(r["passed"], "all criteria at 5 pass")
    saved = json.loads((run.out.parent / "evals" / "segment1.json").read_text(encoding="utf-8"))
    check(saved["passed"] and len(saved["criteria"]) == len(J.CRITERIA), "the result is saved under evals/")

    check(not J.judge(run, 1, FakeClaude(3))["passed"], "a criterion under 4 fails the segment")
    check(J.judge(run, 2, FakeClaude(5)) is None, "an unbuilt segment is skipped")
finally:
    shutil.rmtree(tmp, ignore_errors=True)

print("\nALL PASSED" if not bad else f"\n{len(bad)} FAILED")
sys.exit(1 if bad else 0)
