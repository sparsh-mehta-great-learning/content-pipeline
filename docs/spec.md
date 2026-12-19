# Video content pipeline v2.0.0: engineering spec

Status: describes the code as of 19 December 2026. Where the code and this file disagree, the code wins; fix this
file in the same change. This file is the command centre: when a step of the build order (section 13) is built and
tested, mark it with the date and time; write a new build order here before building it.

## 1. Purpose and scope

The pipeline turns one unit of a programme (a week, a module) into narrated, animated videos with subtitles on the
Great Learning look. A person supplies the unit's inputs and optional research links; models research, plan and
write; a deterministic engine builds and checks the videos; a person approves twice.

In scope:

- Automated research by three models (Anthropic, OpenAI, Gemini), from web search and user-supplied links (web pages, PDFs).
- Planning one video per conceptual topic, scene by scene, against shared writing and design guides.
- Building each video with its own agent, in parallel, and checking it mechanically.
- Two human gates (plan, videos), with revise loops.
- Export to MP4 + SRT with a free (Microsoft Edge) or paid (OpenAI) voice, chosen per run.
- A browser studio and an HTTP API.

Out of scope:

- Books and file uploads as research sources (dropped; links only).
- Multi-user accounts, authentication, deployment beyond one machine.
- Hands-on exercises, case studies, take-home work: a profile's deferred sections get no video.
- Editing a video's words in the player: changes go through notes and a rebuild.

**Inputs.** A programme profile (`backend/data/profiles/<name>/`), the unit's `module-inputs.md` text (learning
outcomes, conceptual topics), optional research links, and the voice for the run.

**Outputs.** In the run folder: three research briefs, a reconciliation, the module and segment plans, and per
segment a video page, its script, provenance and agent report; after export, `SegmentN.mp4` and `SegmentN.srt`.

## 2. Glossary

| Term | Meaning |
|---|---|
| Programme / profile | A course family (e.g. AI for Business Value) and its settings file, `backend/data/profiles/<name>/profile.yaml`. |
| Unit | One week or module of a programme; one run builds one unit. |
| `module-inputs.md` | The unit's source of truth: unit number and name, learning outcomes, conceptual topics with subtopics, tools, deferred sections. |
| Segment | One video. One segment per conceptual topic. |
| Scene | One visual idea inside a segment, about a minute of narration. |
| Brief | One provider's research report, `research/research-brief-<provider>.md`. |
| Reconciliation | The claim-by-claim comparison of the briefs. |
| Gate | A stop where a person approves or sends notes. Gate 1: the plan. Gate 2: the videos. |
| Run | One execution of the pipeline for one unit; one folder under `backend/runs/`. |

## 3. Users and flows

One role: the course designer, working in the studio.

**Create a run.** Pick a profile, give the unit a name, paste `module-inputs.md` (or start from the template), add
research links (optional), choose the voice (`edge` or `openai`, optional voice name and rate). The run starts at once.

**Gate 1.** The run stops after planning. The studio shows the module plan, each segment plan, the reconciliation,
each brief and the inputs. Approve, or send notes: the plan stage re-runs with the previous plan and the notes, then
stops at gate 1 again.

**Gate 2.** The run stops after every segment is built and reviewed. The studio shows each video with its check
results, an in-page player, its provenance, script and agent report. Approve, or send notes per video: only the
videos with notes are rebuilt (each agent gets its notes), review re-runs, and the run stops at gate 2 again.

**Export and done.** After gate 2 approval, export renders MP4 + SRT per segment into `output/`.

**Failure and retry.** A failing stage marks the run `failed` with the error. After fixing the cause, Retry re-runs
that stage. A run whose thread stopped (server restart) is restarted with the same call.

## 4. Architecture

```
frontend/studio  ──HTTP JSON + SSE──▶  backend/api  ──▶  backend/agent (orchestrator + stages)
                                                            │            │
                                     Anthropic, OpenAI, ◀──┘            └──▶ backend/engine (subprocess)
                                     Gemini, the web                              │
                                                                                  └──▶ Microsoft Edge TTS
                         every layer reads and writes backend/runs/<id>/
```

| Layer | Path | Responsibility |
|---|---|---|
| Studio | `frontend/studio/` | Plain HTML, CSS, JS; no build step; offline (no CDN). |
| API | `backend/api/main.py` | Validation, one background thread per run, safe file serving, live events. |
| Orchestrator | `backend/agent/orchestrator.py` | Stage order, gates, revise, retry. State lives in the run's manifest. |
| Stages | `backend/agent/stages/` | One module per stage. |
| Model access | `backend/agent/llm.py`, `providers/` | All Claude calls; research adapters for three providers. |
| Engine | `backend/engine/` | Deterministic: build, voice, checks, verify, render. From v1; paths in `engine_paths.py`. |
| Knowledge | `backend/knowledge/`, `backend/prompts/`, `backend/data/profiles/` | Guides, templates, examples, stage prompts, profiles. |

Design rules:

1. Models make judgment calls; the engine does everything that can be checked mechanically.
2. The orchestrator trusts the engine's checks, never an agent's own report.
3. Every stage communicates through files in the run folder; nothing is held only in memory.
4. The agent calls the engine only through `agent/engine.py`, which allows a fixed list of scripts.

## 5. Run lifecycle

### 5.1 Stages

`runs.STAGES = [sources, research, reconcile, plan, gate_1, segments, review, gate_2, export, done]`

`Orchestrator.advance(run)` loops: read `manifest.stage`; if `done`, set status `done` and return; if a gate, set
status `waiting_for_gate_N` and return; otherwise set status `running`, run the stage function, and on success move
`stage` to the next entry. On an exception it appends `{stage, error}` to `manifest.errors`, writes the traceback to
`logs/errors.jsonl`, sets status `failed` and returns. `advance` is blocking; `start(run)` runs it in a daemon thread.
A per-run guard stops two threads advancing the same run.

### 5.2 Statuses

| Status | Set by | Meaning |
|---|---|---|
| `queued` | create, approve, revise, retry | Ready for `advance`. |
| `running` | `advance` | A stage is executing. |
| `waiting_for_gate_1` / `_2` | `advance` | Stopped for a person. |
| `failed` | `advance` | The current stage raised; see `errors`. |
| `done` | `advance` | Export finished. |

### 5.3 Gate transitions

| Call | Precondition | Effect |
|---|---|---|
| `approve(run, 1)` | `stage == gate_1` | `stage = segments`, status `queued` |
| `revise(run, 1, notes)` | `stage == gate_1`, notes not blank | `gate_notes["1"] = notes`, `stage = plan` |
| `approve(run, 2)` | `stage == gate_2` | `stage = export` |
| `revise(run, 2, segment_notes)` | `stage == gate_2`; at least one non-blank note; every key is an existing segment number | `gate_notes["2"]` and `rework` set to the notes, `stage = segments` |
| `retry(run)` | status `failed` | status `queued` (the same stage re-runs) |

A precondition failure raises `GateError`. The caller (API) then calls `start(run)`.

## 6. Stage specifications

### 6.1 sources (`stages/sources.py`)

- Runs `engine/program_profile.py <profile>`; non-zero exit fails the stage.
- Runs `engine/intake.py check --profile <profile> input/module-inputs.md`; any entry in its `errors` fails the
  stage with the list. Writes the parsed result to `input/inputs.json`.
- Fetches each link with httpx (60 s timeout, redirects followed). PDFs (by content type or `.pdf`) go through pypdf
  with `[page N]` markers; other pages through trafilatura. Writes `sources/S{n}.md` with title and URL.
- Text over 60,000 characters is cut, marked `[TRUNCATED: ...]` in the file and `truncated: true` in `sources/sources.json`.
- A link that fails is recorded (`ok: false`, `error`) and skipped. It never fails the stage.

### 6.2 research (`stages/research.py`)

- Prompts: `research_system.md` (profile yaml, the profile's `research-prompt.md`) and `research.md` (module inputs,
  all fetched sources). Criteria: a section per topic, every claim sourced (S-id or URL) or marked UNSOURCED,
  MONITOR on time-sensitive claims, a final claim audit per learning outcome.
- Providers come from `llm-config.yaml` `stages.research.providers`. Each provider's `ready()` returns a reason when it
  cannot run (model unset or `SET-ME`, key missing); those are recorded as `skipped` and logged as events.
- Ready providers run in parallel threads. Each brief goes to `research/research-brief-<provider>.md` with a
  provider and model comment on its first line. An empty brief or exception is recorded as `failed`.
- `manifest.research = {briefs, skipped, failed}`. The stage fails only when no brief is written.

| Provider | SDK | Web search | Key |
|---|---|---|---|
| anthropic | `llm.Claude.text` (stage `research`) | server tool, up to 20 searches | `ANTHROPIC_API_KEY` or `ant auth login` |
| openai | `openai` Responses API | `{"type": "web_search"}` tool | `OPENAI_API_KEY`; `OPENAI_BASE_URL` for a gateway |
| gemini | `google-genai` `generate_content` | Google Search grounding | `GEMINI_API_KEY` or `GOOGLE_API_KEY` |

### 6.3 reconcile (`stages/plan.py: reconcile`)

One Claude text call. System: `reconcile.md` with `writing.md`, `segment-planning.md`, `provenance.md` and the profile
yaml. User: the inputs and every brief. Output: `animated-video/plan/reconciliation.md` with the seven sections of
segment-planning.md step 1.

### 6.4 plan (`stages/plan.py: plan`)

One Claude structured-output call against `PLAN_SCHEMA`:
`{module_plan: string, segments: [{number: int, title: string, plan: string}]}`.

- System: `plan.md` with the planning guides and both plan templates, the profile yaml and its writing additions.
- On a gate 1 revise, the user message adds the previous plan and the notes.
- Fails when there are no segments or the numbers are not exactly `1..N`.
- Writes `plan/segment-plan.md`, replaces `plan/segment_plans/` with one `segment{N}.md` per segment, and sets
  `manifest.plan.segments = [{number, title}]`.

### 6.5 segments (`stages/segment.py`)

Builds `manifest.rework` keys if set (gate 2 revise), otherwise every planned segment that has not passed (a resumed
run skips segments already built; if all passed, the stage does nothing). Runs up to
`stages.segment.concurrency` (default 4) segments in parallel. Each segment: agent loop, then `acceptance()`.
Clears `rework` at the end.

**Agent loop** (`SegmentAgent.run_loop`), Messages API, manual loop:

- System `segment_agent_system.md`; first user message `segment_agent.md` (number, title, audience, intro/outro flag,
  brief paths, reviewer notes, reading order, work order, scenes.js API, seven success criteria).
- Up to `stages.segment.max_turns` turns (default 80). Each assistant turn is appended unchanged (thinking blocks
  included). All tool results of a turn go back in one user message.
- A turn cut by `max_tokens` gets an error result for each tool call it held. A turn with no tool call gets a nudge,
  at most twice, then the loop ends. The loop ends when `finish` is called.
- The report goes to `segment{N}/_agent_report.md`.

**Tools.** Inputs stream (`eager_input_streaming: true`) and are validated locally (`_validate`): required string
fields, no extra fields, `action` in its enum. Invalid input returns an error result, never runs.

| Tool | Does | Limits |
|---|---|---|
| `read_file(path)` | Read text | Roots `knowledge/`, `profile/`, `run/`, `segment/`; 200,000 characters, then a cut marker |
| `list_files(path)` | List a folder | Same roots; 500 entries; `_build` hidden except PNGs |
| `write_file(path, content)` | Write | Only `segment{N}.yaml`, `scenes/scenes.js`, `intro_outro/Segment{N}_intro.txt`, `intro_outro/outro.yaml` |
| `run(action)` | Engine step | `build`, `build_draft`, `suggest_cues`, `check`, `check_review`, `verify_check`, `make_sheets`, `monologue`; 30 min timeout; output tail of 20,000 characters |
| `view_image(path)` | One contact sheet as an image | PNG under `segment/_build/sheets/` only |
| `finish(report)` | End the loop | |

Paths are resolved and must stay inside their root (no `..` escape). Every call is logged to `logs/tools.jsonl`
(file contents logged as length only).

**Acceptance** (`acceptance(run, n)`): no HTML is `needs_attention`. Otherwise runs `check_animate.py` (JSON) and
`verify.py check`. `passed` needs zero check errors and verify printing "no overlaps, nothing outside GL.AREA, no
scene errors". Result in `manifest.segment_status[n] = {status, errors, warnings (count), info, verify, report}`.

### 6.6 review (`stages/review.py`)

No model call. Re-runs acceptance for every segment (updating `segment_status`) and `monologue.py --joins`, and writes
`plan/review-sheet.md`: one table row per segment (status, scenes, lines, words, minutes, errors, warnings, verify,
video path) and the scene joins for the read-aloud pass.

### 6.7 export (`stages/export.py`)

For each segment, in order: `generate_scene_video.py <segment> --engine <edge|openai> [--voice V] [--rate R]`
(2 h timeout). Copies every `.mp4` and `.srt` outside `_build/` to `output/`. Fails listing the segments with a
non-zero exit or no MP4. Unknown voice engines fail the stage.

## 7. Data

### 7.1 Run folder

```
backend/runs/<YYYY-MM-DD_HHMMSS>_<profile>_<unit-slug>_<4 hex>/
  manifest.json
  input/        module-inputs.md, links.json, inputs.json
  sources/      S1.md ..., sources.json
  research/     research-brief-<provider>.md
  animated-video/plan/          reconciliation.md, segment-plan.md, segment_plans/segmentN.md, review-sheet.md
  animated-video/segmentN/      segmentN.yaml, scenes/, intro_outro/, SegmentN_video.html, _video_script.md,
                                _video_provenance.md, _agent_report.md, _build/ (cache, sheets)
  output/       SegmentN.mp4, SegmentN.srt
  feedback/     001.json ...
  logs/         events.jsonl, llm.jsonl, tools.jsonl, errors.jsonl
  evals/        segmentN.json (only after `evals/judge_segment.py` runs)
```

`backend/runs/` is gitignored. `PIPELINE_RUNS_DIR` moves it.

### 7.2 manifest.json

| Field | Type | Written by |
|---|---|---|
| `id`, `profile`, `unit_name` | string | create |
| `voice` | `{engine, voice?, rate?}` | create |
| `status`, `stage` | string | orchestrator |
| `gate_notes` | `{"1": str, "2": {seg: str}}` | revise |
| `errors` | `[{stage, error}]` | orchestrator |
| `research` | `{briefs, skipped, failed}` | research |
| `plan` | `{segments: [{number, title}]}` | plan |
| `segment_status` | `{seg: {status, errors, warnings, info, verify, report?}}` | segments, review |
| `rework` | `{seg: notes}` | revise gate 2; cleared by segments |
| `created_at`, `updated_at` | ISO 8601 UTC | runs.py |

Writes go through `Run.update()` under a process-wide lock.

### 7.3 Logs (JSON lines, each with `t`)

| File | One record per | Fields |
|---|---|---|
| `events.jsonl` | Lifecycle event | `kind` (`created`, `stage_started`, `stage_done`, `stage_failed`, `source`, `research_skipped`, `brief_written`, `brief_failed`, `plan_written`, `waiting`, `gate_approved`, `gate_revised`, `segment_started`, `segment_done`, `segment_failed`, `exported`, `retry`, `feedback`, `done`) plus its data |
| `llm.jsonl` | Model call | `stage`, `label`, `model`, `stop_reason`, `input_tokens`, `output_tokens`, `cache_read`, `cache_write`, `cost_usd`, `seconds`, `request_id` (OpenAI and Gemini: tokens and seconds only) |
| `tools.jsonl` | Engine run or agent tool call | engine: `script`, `args`, `exit`, `seconds`, `output_tail`; agent: `tool`, `segment`, `ok`, `args` |
| `errors.jsonl` | Stage failure | `stage`, `error`, `traceback` |

### 7.4 Configuration

`llm-config.yaml` (repository root; `PIPELINE_LLM_CONFIG` overrides the path):

| Key | Used by | Default |
|---|---|---|
| `defaults.timeout_seconds`, `defaults.retries` | every Claude call | 600, 3 |
| `stages.<stage>.model` | Claude calls | `claude-opus-5-5` |
| `stages.<stage>.effort` | Claude calls (`output_config.effort`) | `high` |
| `stages.<stage>.max_output_tokens` | Claude calls | 64,000 |
| `stages.research.providers[]` | research | `name`, `model`, `web_search`; optional `max_searches`, `effort`, `max_output_tokens`, `timeout_seconds` |
| `stages.segment.concurrency`, `max_turns` | segments | 4, 80 |
| `stages.eval` | `evals/judge_segment.py` | as other stages |
| `voice.default_engine` | run creation (when the request names no engine), the studio's preselected engine | `edge` |
| `voice.engines.<engine>` | studio display only | the voice actually used: `--voice` from the run, else the profile's `voice.edge_voice`/`edge_rate` (Edge) or `tts_common.py` (OpenAI) |

`.env` (gitignored, loaded by the orchestrator and the API): `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`,
`OPENAI_BASE_URL` (also used by the OpenAI voice), `GEMINI_API_KEY` (the studio's host and port are uvicorn arguments). Existing environment variables win.

## 8. API

Base `http://127.0.0.1:8575`. JSON in and out. Interactive docs at `/docs`. No CORS: the studio is served from the
same origin, and POSTs carrying another `Origin` are refused (403).

| Method | Path | Body / query | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | | `{ok, version}` | |
| GET | `/api/profiles` | | `[{name, program, unit, intro_outro}]` (no `_` profiles) | |
| GET | `/api/config` | | `{stages, voice}` from llm-config (no secrets) | |
| GET | `/api/templates/module-inputs` | | `{text}` | |
| POST | `/api/runs` | `{profile, unit_name (1-120), module_inputs (min 20), links[] (max 50), voice {engine? edge\|openai (default `voice.default_engine`), voice?, rate? "+N%" (Edge only)}, start=true}` | 201, run state | 400 unknown profile or non-http(s) link; 422 schema |
| GET | `/api/runs` | | manifests, newest first | |
| GET | `/api/runs/{id}` | | manifest + `active`, `segments` | 404 |
| GET | `/api/runs/{id}/events` | `since` (index) | events | 404 |
| GET | `/api/runs/{id}/stream` | | SSE: `run_event` per event, `manifest` on change, 1 s poll | 404 |
| GET | `/api/runs/{id}/files` | `path` | folder: `[{name, dir, size}]` (hides `_build`); file: the file | 400 outside the run; 404 |
| GET | `/api/runs/{id}/usage` | | `{stages: {<stage>: {calls, input_tokens, output_tokens, cache_read, cost_usd, seconds}}, total: {input_tokens, output_tokens, cost_usd}}` | 404 |
| POST | `/api/runs/{id}/gates/{n}/approve` | | run state | 409 not at that gate |
| POST | `/api/runs/{id}/gates/{n}/revise` | `{notes, segments: {n: notes}}` | run state | 409 precondition (5.3) |
| POST | `/api/runs/{id}/resume` | | run state | 409 already running, waiting or done |
| POST | `/api/runs/{id}/feedback` | `{segment?, rating? 1-5, notes}` | 201 `{saved}` | 422 |

Run ids must match `[A-Za-z0-9_-]+`. Every run thread lives in the API process: a restart leaves runs in their last
status, and `/resume` restarts them.

## 9. Models and cost

| Stage | Model (default) | Effort | Notes |
|---|---|---|---|
| research | Claude Opus 5.5, OpenAI `gpt-6.2-sol` (gateway), Gemini (unset) | high | Parallel; web search |
| reconcile | Claude Opus 5.5 | high | Text |
| plan | Claude Opus 5.5 | high | Structured output |
| segment | Claude Opus 5.5 | medium | Tool loop |
| review, export | none | | Deterministic |

Every Claude call (`llm.Claude._stream`): `client.beta.messages.stream`, adaptive thinking, `output_config.effort`
from config, top-level `cache_control: ephemeral`, server-side refusal fallbacks
(`betas=["server-side-fallback-2026-07-01"]`, `fallbacks="default"`), timeout and retries from config. A `refusal`
stop raises `LLMRefusal`; `max_tokens` on text or JSON calls raises `LLMError`; `pause_turn` is resumed up to 8 times.
`cost_usd` in the log is an estimate from the `PRICES` table in `llm.py` (Opus 5.5 $4/$20, Sonnet 5.5 $2/$10, Haiku
5.5 $0.10/$0.50 per million tokens; cache writes 1.25x, reads 0.1x input).

Estimate for a 10-minute video (two segments), first pass, not yet measured: about $13 on Claude Opus 5.5, about $7
if every stage ran on GPT-6.2 Sol. Segment agents are about 75% of it; prompt caching on the agent loop is the
assumption that matters most. Each gate-2 rework adds about $2 to $5. Voice: Edge free; OpenAI about $0.20.

## 10. Non-functional requirements

**Security.** Secrets only in `.env` (gitignored) or the environment; `/api/config` never returns keys. The agent's
filesystem access is sandboxed by root and an owned-file list; it cannot run arbitrary commands, only the eight engine
actions. `engine.py` runs only allow-listed scripts, with an argument list (no shell). The API refuses non-web links,
path traversal in `/files`, and malformed run ids. The studio escapes all markdown and only links `http(s)` URLs.
Edge TTS and the model providers receive content (scene text, inputs, briefs): treat inputs as shared with them.

**Reliability.** State is on disk after every stage; `/resume` re-runs a failed stage or a stopped thread. One link
or one research provider failing does not fail a run. The SDKs retry transient API errors.

**Observability.** Events, model calls (tokens, cost, seconds, request id), engine and tool calls, and tracebacks are
logged per run. The studio shows activity and cost per stage live.

**Performance.** Research and segments run in parallel (segments capped by `concurrency`). Export runs one segment at
a time (Chromium and ffmpeg are heavy; about 4 s of wall time per second of video).

## 11. Testing

Run everything after every change: `.venv\Scripts\python tests/run_all.py` (add `--regression` to rebuild the
fixture too). It runs the happy path first, then the unit tests, and exits non-zero on any failure.

| Test | Command | Covers |
|---|---|---|
| Happy path: agent + API, offline | `.venv\Scripts\python tests/unit/test_agent_offline.py` | Full run through both gates and both revise paths with fake models and the fixture; failure and retry; agent sandbox and tool validation; prompts render; API validation and gate errors. 40 checks. |
| Engine units | `python tests/unit/test_check_script.py`, `test_profile_checks.py`, `test_edge_helper.py`, `test_tts_common.py`, `test_mux.py` | Subtitle checker, profiles and intake, Edge helper, voice settings, MP4 muxer (`test_mux` needs Node.js) |
| Regression fixture | `tests/regression/README.md` | Rebuild of the one-segment fixture through the engine |
| Studio demo data | `tests/regression/seed_demo_runs.py <folder>` | Runs at gate 1, gate 2, failed and done, for studio work |
| Evals, offline | `python tests/unit/test_evals_offline.py` | The segment judge's prompts render, scores pass or fail, results saved |

Evals (`evals/`, model-graded, need a key): `evals/judge_segment.py <run>` judges each finished segment against its
plan on six criteria. Its prompts are `backend/prompts/eval_segment_judge*.md`. See `evals/README.md`.

No test calls a live model API.

## 12. Known gaps and open items

1. **Not run against live APIs.** Every model path is tested with fakes only. The first real run should measure cost per stage and the cache hit rate.
2. **OpenAI model blocked.** The gateway returns "Model: gpt-6.2-sol is not allowed" for the current key on both API routes. The provider is skipped until the gateway enables it. Gemini has no model or key set (`model: SET-ME` in `llm-config.yaml`).
3. **Claude-only judgment stages.** Reconcile, plan and the segment agent call Claude only. Running them on GPT needs an OpenAI structured-output path and an OpenAI tool loop.
4. **Cross-segment checks missing.** v1's step 8 checks that need judgment (one running example across segments, hand-off lines between segments, distinct titles) are not implemented; review covers per-segment mechanical checks only. `evals/judge_segment.py` judges one segment at a time against its plan, run by hand.
5. **No Claude Code entry point.** The v1 `/module-animator` skill was removed (it named the v1 layout); the studio is the way to run the pipeline.
6. **Template versus profile.** The studio's template uses "Week" headings; profiles with `unit: Module` need them renamed, or intake fails.
7. **Cost for non-Claude providers** is not priced in the log (tokens only).
8. **Single process.** Runs live in API threads; no queue, no multi-worker deployment, no authentication.
9. **Engine is one flat folder.** Splitting into `voice/`, `render/`, `checks/` waits for broader tests.
10. **Framework choice.** The orchestrator is hand-written. LangGraph was considered and deferred: it would not change model cost; revisit if model swapping, hosted tracing or branching flows become needs.

## 13. Build order

Build one step at a time; after each step, run `tests/run_all.py`, read what changed, and mark the step here with
the date and time it was built and tested. A new version's build order is written here before any of it is built.

### V1: the pipeline end to end (done)

| # | Step | Built and tested |
|---|---|---|
| 1 | Scaffold: backend (agent, API, engine, knowledge, prompts, profiles), frontend studio, tests, run folders | 2026-12-19 11:51 |
| 2 | Engine from v1: build, voice, checks, verify, render; regression fixture | 2026-12-19 11:51 |
| 3 | Agent: orchestrator, sources, research (three providers), reconcile, plan, gate 1 | 2026-12-19 11:51 |
| 4 | Agent: segment agents in parallel, review, gate 2, export | 2026-12-19 11:51 |
| 5 | API and studio: runs, live progress, gates, files, cost per stage | 2026-12-19 11:51 |
| 6 | Branding in `backend/brand/`; review bug fixes; unused files removed | 2026-12-19 13:27 |
| 7 | Instructions made consistent (guides, prompts, checkers, docs); voice defaults wired; one test command (`tests/run_all.py`); segment eval (`evals/`); this build order | 2026-12-19 14:14 |

### V2: next (step 1 done)

Taken from section 12. Order matters: each step needs the one before it.

| # | Step | Built and tested |
|---|---|---|
| 1 | Clearer videos: one continuous storyline per video (`storyline` in the spec, checked per scene); no stale or placeholder text on screen; prerequisites assumed known (profile `prerequisites`, inputs' Prerequisites section; segment 1 says it in one sentence, nothing re-taught); eval criteria for all three | 2026-12-19 14:14 |
| 2 | First live run on one small unit: measure cost per stage and the cache hit rate (gap 1); set the Gemini model (gap 2) | |
| 3 | Run the segment eval on that run; tune `eval_segment_judge*.md` until its scores match a human review | |
| 4 | Cross-segment checks: the same storyline people across segments, hand-off lines, distinct titles (gap 4), as an eval | |
| 5 | Run the eval from the studio and compare two runs' scores | |
| 6 | Price non-Claude providers in the log (gap 7) | |
