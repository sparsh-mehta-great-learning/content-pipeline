# Agent

LLM orchestration: the v1 `module-animator` skill's steps, as code. The stage prompts are in `backend/prompts/`.

| File | Does |
|---|---|
| `orchestrator.py` | The run as a state machine: `sources -> research -> reconcile -> plan -> gate_1 -> segments -> review -> gate_2 -> export -> done`. Pauses at gates; `approve`, `revise` (gate 1: plan notes; gate 2: notes per segment, only those rebuilt), `retry` after a failure. |
| `runs.py` | Run folders, `manifest.json` (state), `logs/events.jsonl` (history), `logs/llm.jsonl` and `logs/tools.jsonl` (every model and tool call). |
| `llm.py` | Every Claude call: streaming, adaptive thinking, effort per stage, server-side refusal fallbacks, web search, structured outputs, cost per call in the log. |
| `providers/` | One adapter per research LLM (Anthropic, OpenAI, Gemini), same interface. An OpenAI or Gemini provider without a key or model is skipped and recorded; Anthropic is always tried (credentials may come from `ant auth login`), and reconcile, plan and segments need it. |
| `stages/sources.py` | Checks the profile and inputs with the engine, fetches each link (web page or PDF) into `sources/S{n}.md`. |
| `stages/research.py` | The providers in parallel, one brief each. |
| `stages/plan.py` | Reconciliation, then the plan as structured JSON split into `segment-plan.md` and one file per segment. |
| `stages/segment.py` | One tool-using agent per segment, in parallel, on the Messages API. Tools: read, list, write (only its four files), run an engine step, view a contact sheet, finish. Paths are sandboxed. Afterwards the orchestrator runs the checks itself. |
| `stages/review.py` | Re-runs every check, the read-aloud joins, writes `review-sheet.md`. No LLM. |
| `stages/export.py` | MP4 + SRT per segment with the run's voice (Edge free, OpenAI paid) into `output/`. |
| `engine.py` | Runs engine scripts as subprocesses (allow-listed), logged. |
| `prompts.py` | Renders `backend/prompts/*.md` and embeds knowledge files. |

Not built yet: an LLM pass in review (the deterministic review covers the checks), and the cross-segment checks of
v1 step 8 that need judgment (same running example across segments, hand-off lines).
