# Video content pipeline v2.0.0

Turns one unit of a programme (a week, a module) into narrated, animated videos with subtitles on the Great Learning
look. v2 packages the v1 `module-animator` Claude Code skill as a software system with a backend API and a studio
frontend, and adds automated research.

## Status

| Part | State |
|---|---|
| `backend/engine/` build, voice, checks, render | **Working.** Moved from v1 unchanged except for paths; unit tests and a regression rebuild pass. |
| `backend/knowledge/`, `backend/prompts/`, `backend/data/profiles/` | **Moved.** The reference docs still name v1 paths (`scripts/...`, `assets/...`); they are rewritten with the stage prompts. |
| `backend/agent/` research, plan, segment, review, export | **Built.** Tested offline end to end with fake LLMs; not yet run against the real APIs. |
| `backend/api/` studio API on :8575 | **Built.** Starts and serves; endpoints tested. |
| `frontend/studio/` | **Built.** Runs list, new run, run page with live progress, gate 1 plan review, gate 2 video review, cost per stage, files, feedback. Served by the API at http://localhost:8575. |
| `integrations/claude-code/` | The v1 skill, kept as the second way to run the pipeline. Rewired to call the backend in phase 2. |

## Flow

1. **Sources.** The user gives the unit inputs and, optionally, links to papers and pages.
2. **Research.** Three LLMs (Anthropic, OpenAI, Gemini) each write one brief from the same prompt and sources.
3. **Reconcile.** The three briefs are compared: what all agree on, what only one says, contradictions.
4. **Plan.** One segment per topic, scene by scene. **Gate 1:** the user approves the plan in the studio.
5. **Segments.** One agent per segment, in parallel: writes the spec and animation, builds, checks, fixes.
6. **Review.** Cross-segment checks and the review sheet. **Gate 2:** the user watches each video.
7. **Export.** MP4 and SRT, with the voice the user chose for the run (Edge, free; or OpenAI, paid).

## Layout

```
backend/
  api/          studio API (FastAPI, localhost:8575)                         phase 2
  agent/        LLM orchestration: stages, gates, provider adapters, tracing   phase 2
  engine/       deterministic code, no LLM: build, voice, checks, render; paths in engine_paths.py
  prompts/      one template per stage (GOAL / CONTEXT / SUCCESS CRITERIA)
  knowledge/    references (writing, arc, scene kinds), templates, examples
  player/       the video runtime bundled into every video (with fonts, backgrounds)
  data/         profiles/ per programme; programs/<program>/<unit>/ inputs
  runs/         one folder per run (gitignored): inputs, research, plan, segments, output, logs
frontend/studio/  runs list, plan + gate 1, video review + gate 2, feedback          phase 3
integrations/claude-code/  the /module-animator skill
tests/unit/       engine tests            tests/regression/  fixed module, rebuilt and checked
tests/agentevals/ LLM-judged evals        feedback/          curated gate notes (JSON)
docs/             spec.md (engineering spec), v1 README, generalization plan
```

## Setup

```
python -m venv .venv && .venv\Scripts\activate
pip install -r requirements.txt
python -m playwright install chromium
copy .env.example .env      (fill in the keys)
```

Also needed: `ffmpeg` on the PATH; Node.js 18+ only for `tests/unit/test_mux.py`.

## Run the studio API

```
.venv\Scripts\python -m uvicorn backend.api.main:app --port 8575
```

Then `POST /api/runs` with a profile, the module-inputs.md text, optional links and the voice (`edge` or `openai`).
The run stops at `waiting_for_gate_1`; approve or revise with `POST /api/runs/{id}/gates/1/approve|revise`.
Endpoints: `backend/api/README.md`. Before a real run, set the OpenAI and Gemini model IDs in `llm-config.yaml`
and the keys in `.env` (Claude also works after `ant auth login`). A provider without a key is skipped, not fatal.

## Use the engine directly

```
python backend/engine/profile.py ai_business_value
python backend/engine/intake.py check --profile ai_business_value <unit>/module-inputs.md
python backend/engine/build_scenes.py <segment folder>
python backend/engine/check_animate.py <segment folder> --review
python backend/engine/verify.py check <segment>/SegmentN_video.html <segment>/scenes/script.json
python backend/engine/generate_scene_video.py <segment folder>          (MP4 + SRT)
```

## Tests

```
python tests/unit/test_check_script.py
python tests/unit/test_profile_checks.py
python tests/unit/test_edge_helper.py
python tests/unit/test_tts_common.py
python tests/unit/test_mux.py            (needs Node.js and ffprobe)
.venv\Scripts\python tests/unit/test_agent_offline.py   (agent + API, no network)
```

Regression: see `tests/regression/README.md`.
