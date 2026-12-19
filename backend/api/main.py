"""Studio API. Run with:  python -m uvicorn backend.api.main:app --port 8575   (from the repository root)

The frontend talks only to this. Runs execute in background threads in this process; their state lives in
backend/runs/<id>/manifest.json, so a restart loses nothing but the threads (POST /runs/{id}/resume restarts one).
"""
from __future__ import annotations

import asyncio
import json
import mimetypes
import sys

import yaml
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.agent import config, runs
from backend.agent.orchestrator import GateError, Orchestrator

sys.path.insert(0, str(config.ENGINE))
import brand  # noqa: E402  (backend/engine/brand.py: backend/brand/brand.yaml)

config.load_env()
app = FastAPI(title="Video content pipeline studio", version="2.0.0")
orchestrator = Orchestrator()

# Generated video pages run LLM-written animation code. They are served with a CSP sandbox, so they get an opaque
# origin: they cannot read the studio's storage or call its API as the studio. These are the permissions they keep.
SANDBOX_CSP = "sandbox allow-scripts allow-downloads allow-popups allow-modals allow-forms"


@app.middleware("http")
async def same_origin_writes(request: Request, call_next):
    """Refuse a state-changing request sent from another origin (another website, or a sandboxed video page).

    A browser always sends Origin on a cross-origin POST, even a "simple" one that CORS would let through, so this
    is what stops a page from approving a gate or starting a run behind the user's back. Tools without a browser
    (curl, tests) send no Origin and are allowed.
    """
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        origin = request.headers.get("origin")
        own = f"{request.url.scheme}://{request.headers.get('host', '')}"
        if origin is not None and origin != own:
            return JSONResponse({"detail": f"cross-origin request refused (origin {origin})"}, status_code=403)
    return await call_next(request)


# ------------------------------------------------------------------ models
class Voice(BaseModel):
    engine: str | None = Field(None, pattern="^(edge|openai)$")   # None: llm-config voice.default_engine
    voice: str | None = None
    rate: str | None = Field(None, pattern=r"^[+-]\d{1,3}%$")


class NewRun(BaseModel):
    profile: str
    unit_name: str = Field(..., min_length=1, max_length=120)
    module_inputs: str = Field(..., min_length=20, description="the full module-inputs.md text")
    links: list[str] = Field(default_factory=list, max_length=50)
    voice: Voice = Field(default_factory=Voice)
    start: bool = True


class Revise(BaseModel):
    notes: str = ""
    segments: dict[int, str] = Field(default_factory=dict, description="gate 2: notes per segment number")


class Feedback(BaseModel):
    segment: int | None = None
    rating: int | None = Field(None, ge=1, le=5)
    notes: str = Field(..., min_length=1)


# ------------------------------------------------------------------ helpers
def _run(run_id: str) -> runs.Run:
    try:
        return runs.get(run_id)
    except KeyError:
        raise HTTPException(404, f"no run {run_id}")


def _state(run: runs.Run) -> dict:
    m = run.manifest()
    m["active"] = orchestrator.is_active(run)
    m["segments"] = run.segments()
    return m


# ------------------------------------------------------------------ endpoints
@app.get("/api/health")
def health():
    return {"ok": True, "version": app.version}


@app.get("/api/profiles")
def profiles():
    out = []
    for p in sorted(config.PROFILES.glob("*/profile.yaml")):
        if p.parent.name.startswith("_"):
            continue
        data = yaml.safe_load(p.read_text(encoding="utf-8")) or {}
        out.append({"name": p.parent.name, "program": data.get("program"), "unit": data.get("unit"),
                    "intro_outro": bool(data.get("intro_outro"))})
    return out


@app.get("/api/brand")
def brand_settings():
    """The colours and font from backend/brand/brand.yaml, so the studio matches the videos."""
    return brand.browser_config()


@app.get("/api/config")
def llm_settings():
    """The model and voice settings, without secrets, so the studio can show what a run will use."""
    cfg = config.llm_config()
    return {"stages": cfg.get("stages", {}), "voice": cfg.get("voice", {})}


@app.get("/api/templates/module-inputs")
def module_inputs_template():
    """The hand-written module-inputs.md template, for the new-run form."""
    path = config.KNOWLEDGE / "templates" / "module-inputs-template.md"
    return {"text": path.read_text(encoding="utf-8")}


@app.get("/api/runs/{run_id}/usage")
def usage(run_id: str):
    """Token use and estimated cost per stage, summed from logs/llm.jsonl."""
    log = _run(run_id).path / "logs" / "llm.jsonl"
    stages: dict[str, dict] = {}
    if log.is_file():
        for line in log.read_text(encoding="utf-8").splitlines():
            rec = json.loads(line)
            s = stages.setdefault(rec.get("stage", "?"), {"calls": 0, "input_tokens": 0, "output_tokens": 0,
                                                          "cache_read": 0, "cost_usd": 0.0, "seconds": 0.0})
            s["calls"] += 1
            for k in ("input_tokens", "output_tokens", "cache_read", "cost_usd", "seconds"):
                s[k] += rec.get(k) or 0
    total = {k: round(sum(s[k] for s in stages.values()), 4) for k in ("input_tokens", "output_tokens", "cost_usd")}
    return {"stages": stages, "total": total}


@app.post("/api/runs", status_code=201)
def create_run(body: NewRun):
    if not (config.PROFILES / body.profile / "profile.yaml").is_file() or body.profile.startswith("_"):
        raise HTTPException(400, f"unknown profile {body.profile!r}")
    for link in body.links:
        if not link.startswith(("http://", "https://")):
            raise HTTPException(400, f"not a web link: {link!r}")
    run = runs.create(body.profile, body.unit_name, body.module_inputs, body.links, body.voice.model_dump(exclude_none=True))
    if body.start:
        orchestrator.start(run)
    return _state(run)


@app.get("/api/runs")
def list_runs():
    return runs.list_runs()


@app.get("/api/runs/{run_id}")
def get_run(run_id: str):
    return _state(_run(run_id))


@app.get("/api/runs/{run_id}/events")
def events(run_id: str, since: int = 0):
    return _run(run_id).events(since)


@app.get("/api/runs/{run_id}/stream")
async def stream(run_id: str, request: Request):
    """Server-sent events: one `run_event` per run event, then the run state whenever it changes.

    Each run event carries its index as the SSE id, so when the browser reconnects (it sends Last-Event-ID) the
    stream carries on after the last event the page has, instead of sending the whole history again.
    """
    run = _run(run_id)
    try:
        start = int(request.headers.get("last-event-id") or 0)
    except ValueError:
        start = 0

    async def gen():
        seen, last = start, None
        while True:
            for e in await asyncio.to_thread(run.events, seen):
                seen += 1
                yield f"id: {seen}\nevent: run_event\ndata: {json.dumps(e)}\n\n"
            m = await asyncio.to_thread(_state, run)      # the same shape as GET /runs/{id}: segments, active
            key = (m.get("updated_at"), m.get("active"), tuple(m.get("segments") or []))
            if key != last:
                last = key
                yield f"event: manifest\ndata: {json.dumps(m)}\n\n"
            await asyncio.sleep(1.0)

    return StreamingResponse(gen(), media_type="text/event-stream")


@app.get("/api/runs/{run_id}/files")
def files(run_id: str, path: str = ""):
    """A folder listing (JSON) or one file, inside the run folder only."""
    run = _run(run_id)
    root = run.path.resolve()
    target = (root / path).resolve()
    if target != root and root not in target.parents:
        raise HTTPException(400, "path leaves the run folder")
    if target.is_dir():
        return [{"name": p.name, "dir": p.is_dir(), "size": p.stat().st_size if p.is_file() else None}
                for p in sorted(target.iterdir()) if p.name != "_build"]
    if not target.is_file():
        raise HTTPException(404, "no such file")
    media = mimetypes.guess_type(target.name)[0] or ("text/markdown" if target.suffix == ".md" else "application/octet-stream")
    headers = {"X-Content-Type-Options": "nosniff"}
    if media in ("text/html", "image/svg+xml"):
        headers["Content-Security-Policy"] = SANDBOX_CSP
    return FileResponse(target, media_type=media, headers=headers)


@app.post("/api/runs/{run_id}/gates/{gate}/approve")
def approve(run_id: str, gate: int):
    run = _run(run_id)
    try:
        orchestrator.approve(run, gate)
    except GateError as e:
        raise HTTPException(409, str(e))
    orchestrator.start(run)
    return _state(run)


@app.post("/api/runs/{run_id}/gates/{gate}/revise")
def revise(run_id: str, gate: int, body: Revise):
    run = _run(run_id)
    try:
        orchestrator.revise(run, gate, body.notes, body.segments)
    except GateError as e:
        raise HTTPException(409, str(e))
    orchestrator.start(run)
    return _state(run)


@app.post("/api/runs/{run_id}/resume")
def resume(run_id: str):
    """Restart a run that failed (retry its stage) or whose thread stopped (server restart)."""
    run = _run(run_id)
    m = run.manifest()
    if orchestrator.is_active(run):
        raise HTTPException(409, "run is already running")
    if m["status"] == "failed":
        orchestrator.retry(run)
    elif m["status"].startswith("waiting_for_gate") or m["status"] == "done":
        raise HTTPException(409, f"run is {m['status']}")
    orchestrator.start(run)
    return _state(run)


@app.post("/api/runs/{run_id}/feedback", status_code=201)
def feedback(run_id: str, body: Feedback):
    run = _run(run_id)
    d = run.dir("feedback")
    n = len(list(d.glob("*.json"))) + 1
    (d / f"{n:03d}.json").write_text(json.dumps(body.model_dump(), indent=2, ensure_ascii=False), encoding="utf-8")
    run.event("feedback", segment=body.segment)
    return {"saved": f"feedback/{n:03d}.json"}


# ------------------------------------------------------------------ the studio frontend, when it exists
_studio = config.ROOT / "frontend" / "studio"
if (_studio / "index.html").is_file():
    app.mount("/", StaticFiles(directory=_studio, html=True), name="studio")
