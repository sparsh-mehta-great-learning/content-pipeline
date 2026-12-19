# Evals

Model-graded checks of what the pipeline produces. The tests in `tests/` prove the pipeline runs and that nothing
that worked has broken; evals judge whether the output is good.

| File | Does |
|---|---|
| `judge_segment.py` | Judges each finished segment of a run against its segment plan on eight criteria (plan coverage, one idea per scene, storyline, accuracy, spoken voice, ending, focus on the topic over prerequisites, clarity), 1 to 5 each. A segment passes when every criterion scores 4 or more. |

The judge's instructions are prompts, kept with every other prompt: `backend/prompts/eval_segment_judge_system.md`
and `backend/prompts/eval_segment_judge.md`. To change what is judged, edit those, not the Python. The model and
effort are `stages.eval` in `llm-config.yaml`.

```
.venv\Scripts\python evals/judge_segment.py <run id> --dry-run     (see the prompt; no model call)
.venv\Scripts\python evals/judge_segment.py <run id>               (needs ANTHROPIC_API_KEY or `ant auth login`)
```

Results: `backend/runs/<run id>/evals/segment<N>.json`. The cost is logged with the run's other model calls (stage
`eval`), so the studio's cost panel includes it. Offline test: `tests/unit/test_evals_offline.py`.

Not built yet: running the eval from the studio, and comparing two runs' scores.
