# Studio API

FastAPI on `localhost:8575`. The frontend talks only to this.

Run: `.venv\\Scripts\\python -m uvicorn backend.api.main:app --port 8575`. All paths start with `/api`. Interactive docs at `/docs`.

Endpoints:

| Method | Path | Does |
|---|---|---|
| GET | `/profiles` | list programme profiles |
| POST | `/runs` | start a run: profile, unit inputs, links, voice engine |
| GET | `/runs`, `/runs/{id}` | list runs; one run's manifest and stage |
| GET | `/runs/{id}/events?since=N` | the run's events as JSON |
| GET | `/runs/{id}/stream` | live progress (server-sent events) |
| POST | `/runs/{id}/resume` | retry a failed stage, or restart after a server restart |
| GET | `/config` | model and voice settings (no secrets) |
| GET | `/runs/{id}/files/{path}` | plan files, videos, provenance, review sheet |
| POST | `/runs/{id}/gates/{1or2}/approve` | approve the plan, or the videos |
| POST | `/runs/{id}/gates/{1or2}/revise` | send notes; the run goes back a stage |
| POST | `/runs/{id}/export` | MP4 + SRT for approved segments |
| POST | `/runs/{id}/feedback` | store notes as JSON |
