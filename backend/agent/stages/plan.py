"""Stages 3 and 4: reconcile the briefs, then plan the module (one segment per conceptual topic).

reconcile -> animated-video/plan/reconciliation.md
plan      -> animated-video/plan/segment-plan.md and plan/segment_plans/segment{N}.md
Gate 1 notes (a revise) are passed to the plan stage on its next run.
"""
from __future__ import annotations

import json
import shutil

from .. import prompts
from .sources import StageError

PLANNING_REFS = ("references/writing.md", "references/narration-style.md", "references/segment-planning.md",
                 "references/narrative-arc.md", "references/scene-kinds.md", "references/scene-design.md",
                 "references/provenance.md")

PLAN_SCHEMA = {
    "type": "object",
    "properties": {
        "module_plan": {"type": "string", "description": "the full module-level plan, markdown"},
        "segments": {"type": "array", "items": {
            "type": "object",
            "properties": {
                "number": {"type": "integer"},
                "title": {"type": "string"},
                "plan": {"type": "string", "description": "the complete segment plan, markdown"},
            },
            "required": ["number", "title", "plan"], "additionalProperties": False}},
    },
    "required": ["module_plan", "segments"], "additionalProperties": False,
}


def _briefs(run_) -> str:
    files = sorted((run_.path / "research").glob("research-brief-*.md"))
    if not files:
        raise StageError("no research briefs found")
    return "\n\n".join(f'<brief file="{f.name}">\n{f.read_text(encoding="utf-8")}\n</brief>' for f in files)


def reconcile(run_, ctx) -> None:
    m = run_.manifest()
    prof = prompts.profile(m["profile"])
    system = prompts.render("reconcile", knowledge=prompts.bundle("references/writing.md", "references/segment-planning.md",
                                                                   "references/provenance.md"),
                            profile_yaml=prof["yaml"])
    user = (f"<module_inputs>\n{(run_.path / 'input' / 'module-inputs.md').read_text(encoding='utf-8')}\n</module_inputs>\n\n"
            f"{_briefs(run_)}\n\nWrite reconciliation.md now.")
    text = ctx.claude.text(run_, "reconcile", system, user, label="reconcile")
    out = run_.out / "plan"
    out.mkdir(parents=True, exist_ok=True)
    (out / "reconciliation.md").write_text(text.strip() + "\n", encoding="utf-8")


def plan(run_, ctx) -> None:
    m = run_.manifest()
    prof = prompts.profile(m["profile"])
    system = prompts.render(
        "plan",
        knowledge=prompts.bundle(*PLANNING_REFS, "templates/module-plan-template.md", "templates/segment-plan-template.md"),
        profile_yaml=prof["yaml"], profile_writing=prof["writing"] or "None.")
    notes = (m.get("gate_notes") or {}).get("1")
    plan_dir = run_.out / "plan"
    previous = plan_dir / "segment-plan.md"
    revise = ""
    if notes and previous.is_file():
        revise = (f"\n\n<previous_plan>\n{previous.read_text(encoding='utf-8')}\n</previous_plan>\n\n"
                  f"<reviewer_notes>\n{notes}\n</reviewer_notes>\n\nRevise the plan to answer every note.")
    user = (f"<module_inputs>\n{(run_.path / 'input' / 'module-inputs.md').read_text(encoding='utf-8')}\n</module_inputs>\n\n"
            f"<reconciliation>\n{(plan_dir / 'reconciliation.md').read_text(encoding='utf-8')}\n</reconciliation>\n\n"
            f"{_briefs(run_)}{revise}\n\nReturn the module plan and one plan per segment.")
    data = ctx.claude.json(run_, "plan", system, user, PLAN_SCHEMA, label="plan")

    segs = sorted(data["segments"], key=lambda s: s["number"])
    if not segs:
        raise StageError("the plan has no segments")
    if [s["number"] for s in segs] != list(range(1, len(segs) + 1)):
        raise StageError(f"segment numbers must run 1..N, got {[s['number'] for s in segs]}")
    sp = plan_dir / "segment_plans"
    if sp.exists():
        shutil.rmtree(sp)
    sp.mkdir(parents=True)
    previous.write_text(data["module_plan"].strip() + "\n", encoding="utf-8")
    for s in segs:
        (sp / f"segment{s['number']}.md").write_text(s["plan"].strip() + "\n", encoding="utf-8")
    run_.update(plan={"segments": [{"number": s["number"], "title": s["title"]} for s in segs]})
    run_.event("plan_written", segments=len(segs))
