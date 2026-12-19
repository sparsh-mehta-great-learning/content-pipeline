"""Model-graded eval of a run's finished segments: does each video teach what its segment plan asks, well?

    .venv\\Scripts\\python evals/judge_segment.py <run id or run folder>                 (every built segment)
    .venv\\Scripts\\python evals/judge_segment.py <run> --segment 2
    .venv\\Scripts\\python evals/judge_segment.py <run> --dry-run                        (print the prompt, no call)

The engine's checks cover everything mechanical; this judges what needs reading (plan coverage, one idea per scene,
the storyline, accuracy, the spoken voice, the ending, focus on the topic over prerequisites, clarity). The judge's instructions are prompts in
backend/prompts/eval_segment_judge*.md; the model and effort are `stages.eval` in llm-config.yaml. Results go to
<run>/evals/segment<N>.json and the call's cost to the run's logs/llm.jsonl (stage "eval").
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend.agent import prompts, runs  # noqa: E402

CRITERIA = ["plan_coverage", "one_idea_per_scene", "storyline", "accuracy", "spoken_voice", "ending", "topic_focus",
            "clarity"]
PASS_SCORE = 4          # a segment passes when every criterion scores at least this
KNOWLEDGE = ["references/writing.md", "references/narration-style.md", "references/narrative-arc.md"]

SCHEMA = {
    "type": "object",
    "properties": {
        "criteria": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string", "enum": CRITERIA},
                    "score": {"type": "integer"},
                    "evidence": {"type": "string"},
                    "note": {"type": "string"},
                },
                "required": ["name", "score", "evidence", "note"],
                "additionalProperties": False,
            },
        },
        "summary": {"type": "string"},
    },
    "required": ["criteria", "summary"],
    "additionalProperties": False,
}


def open_run(ref: str) -> runs.Run:
    p = Path(ref)
    return runs.Run(p.resolve()) if p.is_dir() else runs.get(ref)


def inputs(run: runs.Run, n: int) -> dict | None:
    """The segment plan and the finished script, or None when the segment has not been built."""
    plan = run.out / "plan" / "segment_plans" / f"segment{n}.md"
    script = run.out / f"segment{n}" / f"Segment{n}_video_script.md"
    if not (plan.is_file() and script.is_file()):
        return None
    return {"segment": n, "segment_plan": plan.read_text(encoding="utf-8"), "script": script.read_text(encoding="utf-8")}


def judge(run: runs.Run, n: int, claude, dry_run: bool = False) -> dict | None:
    values = inputs(run, n)
    if values is None:
        print(f"segment {n}: not built (no plan or no script), skipped")
        return None
    system = prompts.render("eval_segment_judge_system", knowledge=prompts.bundle(*KNOWLEDGE))
    user = prompts.render("eval_segment_judge", **values)
    if dry_run:
        print(f"===== segment {n}: system\n{system}\n===== segment {n}: user\n{user}")
        return None
    result = claude.json(run, "eval", system, user, SCHEMA, label=f"segment{n}")
    scores = {c["name"]: c["score"] for c in result["criteria"]}
    missing = [c for c in CRITERIA if c not in scores]
    result["passed"] = not missing and all(s >= PASS_SCORE for s in scores.values())
    result["missing_criteria"] = missing
    result["judged_at"] = datetime.now().isoformat(timespec="seconds")
    out = run.dir("evals") / f"segment{n}.json"
    out.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    line = ", ".join(f"{k} {scores.get(k, '-')}" for k in CRITERIA)
    print(f"segment {n}: {'PASS' if result['passed'] else 'FAIL'}  ({line})  -> {out}")
    return result


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("run", help="run id (folder name under backend/runs/) or a run folder path")
    ap.add_argument("--segment", type=int, help="judge one segment (default: every built segment)")
    ap.add_argument("--dry-run", action="store_true", help="print the prompts and make no model call")
    a = ap.parse_args()
    run = open_run(a.run)
    numbers = [a.segment] if a.segment else run.segments()
    if not numbers:
        sys.exit("this run has no segment plans yet")
    claude = None
    if not a.dry_run:
        from backend.agent.llm import Claude
        claude = Claude()
    results = [judge(run, n, claude, a.dry_run) for n in numbers]
    judged = [r for r in results if r]
    if judged and not all(r["passed"] for r in judged):
        sys.exit(1)


if __name__ == "__main__":
    main()
