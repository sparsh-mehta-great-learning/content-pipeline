# Video content pipeline v2.0.0

Turns one unit of a programme (a week, a module) into narrated, animated videos with subtitles on the Great Learning
look. v2 packages the v1 `module-animator` Claude Code skill as a software system with a backend API and a studio
frontend, and adds automated research.

## Status

| Part | State |
|---|---|
| `backend/engine/` build, voice, checks, render | **Working.** Unit tests and a regression rebuild pass. |
| `backend/knowledge/`, `backend/prompts/`, `backend/data/profiles/` | **Working.** Every prompt in `backend/prompts/` is used by a stage; the guides name the v2 paths. |
| `backend/brand/` | **Working.** Colours, font, logo, footer and slide frame for every video, in one file: `backend/brand/brand.yaml`. |
| `backend/agent/` research, plan, segment, review, export | **Built.** Tested offline end to end with fake LLMs; not yet run against the real APIs. |
| `backend/api/` studio API on :8575 | **Built.** Starts and serves; endpoints tested. |
| `frontend/studio/` | **Built.** Runs list, new run, run page with live progress, gate 1 plan review, gate 2 video review, cost per stage, files, feedback. Served by the API at http://localhost:8575. |

## Flow

1. **Sources.** The user gives the unit inputs and, optionally, links to papers and pages.
2. **Research.** Three LLMs (Anthropic, OpenAI, Gemini) each write one brief from the same prompt and sources.
3. **Reconcile.** The three briefs are compared: what all agree on, what only one says, contradictions.
4. **Plan.** One segment per topic, scene by scene. **Gate 1:** the user approves the plan in the studio.
5. **Segments.** One agent per segment, in parallel: writes the spec and animation, builds, checks, fixes.
6. **Review.** Cross-segment checks and the review sheet. **Gate 2:** the user watches each video.
7. **Export.** MP4 and SRT, with the voice the user chose for the run (Edge, free; or OpenAI, paid).

## Where to change things

| To change… | Edit | Then |
|---|---|---|
| Colours, font, logo, footer text, the accent bars, slide background | `backend/brand/brand.yaml` (and `backend/brand/logo.png`, `backend/brand/fonts/`) | `py -3 backend/engine/brand.py preview`, then rebuild the video. Guide: `backend/brand/README.md` |
| Which AI model each stage uses, effort, token limits, web search | `llm-config.yaml` | Nothing: the next run uses it |
| API keys | `.env` (copy `.env.example`) | Restart the studio |
| The default voice engine (Edge or OpenAI) | `llm-config.yaml` → `voice.default_engine` | Next run |
| A programme's Edge voice and speed | its `profile.yaml` → `voice` (a voice name or speed typed in the studio wins for that run) | Next export |
| The OpenAI voice | `backend/engine/tts_common.py` (`VOICE`, `TTS_MODEL`), or a voice name typed in the studio | Next export |
| A programme: audience, unit name, master sheet, rule packs, runtime | `backend/data/profiles/<name>/profile.yaml` (new one: copy `_template/`) | `py -3 backend/engine/program_profile.py <name>` checks it |
| What learners already know (never re-taught) | the profile's `prerequisites`, or a unit's `## Prerequisites` section in module-inputs.md | Next run |
| A programme's writing additions | `backend/data/profiles/<name>/writing.md` | Next run |
| A programme's research rules (audience, sources, time window; not the brief's format) | `backend/data/profiles/<name>/research-prompt.md` | Next run |
| What the segment eval judges | `backend/prompts/eval_segment_judge*.md` | Next eval |
| What an AI stage is told (research, reconcile, plan, segment agent) | `backend/prompts/<stage>.md` (one file per stage, `{{placeholders}}` filled by the code) | Next run |
| Shared writing rules, scene kinds, narration style | `backend/knowledge/references/*.md` | Next run |
| Templates the planner and agents fill in | `backend/knowledge/templates/` | Next run |
| Automatic wording checks (banned words, contrast, AI-speak) | `backend/engine/textrules.py`, `narrationrules.py`, `check_script.py` | `py -3 tests/unit/test_check_script.py` |
| Animation helpers the scenes use (`h.label`, `h.card`, …) | `backend/player/lib.js` | Rebuild the video |
| Where the engine reads and writes | `backend/engine/engine_paths.py` | – |

## Layout

```
llm-config.yaml   models per stage (and for evals), the default voice engine
backend/
  brand/          the look of every video: brand.yaml, logo.png, fonts/ (README.md explains each setting)
  api/            studio API (FastAPI, localhost:8575)
  agent/          LLM orchestration: stages, gates, provider adapters, tracing
  engine/         deterministic code, no LLM: build, voice, checks, render, brand; paths in engine_paths.py
  prompts/        one prompt per AI stage (each is used: research, research_system, reconcile, plan,
                  segment_agent, segment_agent_system) and the eval judge (eval_segment_judge*)
  knowledge/      references (writing, arc, scene kinds), templates, examples
  player/         the video runtime bundled into every video
  data/profiles/  one folder per programme (copy _template/)
  runs/           one folder per run (gitignored): inputs, research, plan, segments, output, logs
frontend/studio/  runs list, plan + gate 1, video review + gate 2, feedback
tests/run_all.py  every test in one command   tests/unit/  engine, agent and eval tests
tests/regression/ fixed module, rebuilt and checked
evals/            model-graded checks of a run's videos (prompts live in backend/prompts/)
docs/spec.md      engineering spec and build order (section 13)
```

## Setup

```
py -3 -m venv .venv && .venv\Scripts\activate
pip install -r requirements.txt
python -m playwright install chromium
copy .env.example .env      (fill in the keys)
```

On Windows, `python` may be the Microsoft Store placeholder until the venv is active; `py -3` always works.

Also needed: `ffmpeg` on the PATH; Node.js 18+ only for `tests/unit/test_mux.py`.

## Run the studio API

```
.venv\Scripts\python -m uvicorn backend.api.main:app --port 8575
```

Then open http://localhost:8575. The API listens on this computer only (127.0.0.1) and has no login: do not expose it
on a network. Generated video pages are shown sandboxed, and the API refuses state-changing requests from other origins.

Then `POST /api/runs` with a profile, the module-inputs.md text, optional links and the voice (`edge` or `openai`).
The run stops at `waiting_for_gate_1`; approve or revise with `POST /api/runs/{id}/gates/1/approve|revise`.
Endpoints: `backend/api/README.md`. Before a real run, put the keys in `.env` and set the Gemini model ID in
`llm-config.yaml` (it is `SET-ME`; the pinned OpenAI model is refused by the gateway until it is enabled: see
`docs/spec.md`, section 12). Claude is required: reconcile, plan and the segment agents use only Claude (a key, or
`ant auth login`). OpenAI and Gemini are optional: a research provider without a key or model is skipped and recorded.

## Use the engine directly

```
python backend/engine/brand.py check
python backend/engine/program_profile.py ai_business_value
python backend/engine/intake.py check --profile ai_business_value <unit>/module-inputs.md
python backend/engine/build_scenes.py <segment folder>
python backend/engine/check_animate.py <segment folder> --review
python backend/engine/verify.py check <segment>/SegmentN_video.html <segment>/scenes/script.json
python backend/engine/generate_scene_video.py <segment folder>          (MP4 + SRT)
```

## Tests

After every change, run everything in one command (happy path first, then the unit tests):

```
.venv\Scripts\python tests/run_all.py
.venv\Scripts\python tests/run_all.py --regression     (also rebuild the regression fixture)
```

One at a time:

```
python tests/unit/test_check_script.py
python tests/unit/test_profile_checks.py
python tests/unit/test_edge_helper.py
python tests/unit/test_tts_common.py
python tests/unit/test_mux.py            (needs Node.js and ffprobe)
.venv\Scripts\python tests/unit/test_agent_offline.py   (agent + API, no network)
```

Regression: see `tests/regression/README.md`. Evals (model-graded quality of a run's videos): see `evals/README.md`.
The build order, and what is done, is in `docs/spec.md`, section 13.
