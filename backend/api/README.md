# Studio API

FastAPI on `localhost:8575`. The frontend talks only to this.

Run: `.venv\\Scripts\\python -m uvicorn backend.api.main:app --port 8575`. All paths start with `/api`. Interactive docs at `/docs`.

Endpoints:

| Method | Path | Does |
|---|---|---|
| GET | `/health` | `{ok, version}` |
| GET | `/profiles` | list programme profiles |
| GET | `/brand` | colours and font from `backend/brand/brand.yaml` (the studio uses them) |
| GET | `/templates/module-inputs` | the module-inputs.md template for the new-run form |
| POST | `/runs` | start a run: profile, unit name, unit inputs, links, voice (engine defaults to `llm-config.yaml` `voice.default_engine`) |
| GET | `/runs`, `/runs/{id}` | list runs; one run's manifest and stage |
| GET | `/runs/{id}/events?since=N` | the run's events as JSON |
| GET | `/runs/{id}/stream` | live progress (server-sent events; resumes after `Last-Event-ID`) |
| GET | `/runs/{id}/usage` | calls, tokens, cache reads, estimated cost and seconds per stage, plus totals |
| POST | `/runs/{id}/resume` | retry a failed stage, or restart after a server restart |
| GET | `/config` | model and voice settings (no secrets) |
| GET | `/runs/{id}/files?path=...` | a folder listing, or one file (plans, videos, provenance, review sheet) |
| POST | `/runs/{id}/gates/{1or2}/approve` | approve the plan, or the videos |
| POST | `/runs/{id}/gates/{1or2}/revise` | send notes; the run goes back a stage |
| POST | `/runs/{id}/feedback` | store notes as JSON |

Security: the API binds to 127.0.0.1 and has no login, so keep it off the network. Any POST that carries an `Origin`
header other than the API's own is refused (403); generated video pages are served with a CSP sandbox, so the
LLM-written animation code in them cannot call the API or read the studio's data. Export runs on its own after gate 2
is approved.
