"""One run = one folder under backend/runs/. The manifest is the run's state; events.jsonl is its history.

Layout of a run folder:
    manifest.json            status, stage, inputs summary, gate notes, errors
    input/                   module-inputs.md, links.json, inputs.json (snapshot of what the user gave)
    sources/                 fetched link text + sources.json
    research/                research-brief-<provider>.md, one per provider
    animated-video/plan/     reconciliation.md, segment-plan.md, segment_plans/segmentN.md, review-sheet.md
    feedback/                notes sent from the studio, 001.json ...
    animated-video/segmentN/ the engine's segment folder (spec, scenes.js, generated video)
    output/                  exported MP4 + SRT
    logs/                    events.jsonl, llm.jsonl, tools.jsonl, errors.jsonl
"""
from __future__ import annotations

import json
import os
import re
import threading
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path

from . import config

# Stages in order. A run moves forward through them; the two gates pause it.
STAGES = ["sources", "research", "reconcile", "plan", "gate_1", "segments", "review", "gate_2", "export", "done"]
GATES = {"gate_1": 1, "gate_2": 2}

_lock = threading.RLock()


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40] or "run"


class Run:
    def __init__(self, path: Path):
        self.path = Path(path)
        self.id = self.path.name

    # ---- folders
    @property
    def out(self) -> Path:
        """The engine's output folder: plan/ and segmentN/ live here."""
        return self.path / "animated-video"

    def dir(self, name: str) -> Path:
        d = self.path / name
        d.mkdir(parents=True, exist_ok=True)
        return d

    # ---- manifest
    @property
    def manifest_path(self) -> Path:
        return self.path / "manifest.json"

    def manifest(self) -> dict:
        with _lock:
            return json.loads(self.manifest_path.read_text(encoding="utf-8"))

    def update(self, **fields) -> dict:
        with _lock:
            m = self.manifest()
            m.update(fields)
            m["updated_at"] = _now()
            _write_atomic(self.manifest_path, json.dumps(m, indent=2, ensure_ascii=False))
            return m

    # ---- history
    def event(self, kind: str, **data) -> None:
        rec = {"t": _now(), "kind": kind, **data}
        with _lock:
            with open(self.dir("logs") / "events.jsonl", "a", encoding="utf-8") as f:
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    def log(self, name: str, record: dict) -> None:
        """Append one record to logs/<name>.jsonl (llm calls, tool calls)."""
        rec = {"t": _now(), **record}
        with _lock:
            with open(self.dir("logs") / f"{name}.jsonl", "a", encoding="utf-8") as f:
                f.write(json.dumps(rec, ensure_ascii=False, default=str) + "\n")

    def events(self, since: int = 0) -> list[dict]:
        """Events from index `since` on. Read under the same lock the writers use, so no line is half written."""
        p = self.path / "logs" / "events.jsonl"
        with _lock:
            if not p.is_file():
                return []
            lines = p.read_text(encoding="utf-8").splitlines()
        return [json.loads(x) for x in lines[since:] if x.strip()]

    def segments(self) -> list[int]:
        plans = self.out / "plan" / "segment_plans"
        nums = [int(m.group(1)) for p in plans.glob("segment*.md") if (m := re.match(r"segment(\d+)\.md$", p.name))]
        return sorted(nums)


def _write_atomic(path: Path, text: str) -> None:
    """Write to a temporary file, then rename over the target: a crash never leaves half a manifest."""
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)


def create(profile: str, unit_name: str, module_inputs: str, links: list[str] | None = None,
           voice: dict | None = None, runs_dir: Path | None = None) -> Run:
    """Make a new run folder with its inputs snapshot. Validation of the inputs happens in the sources stage."""
    runs_dir = Path(runs_dir or config.RUNS)
    stamp = datetime.now().strftime("%Y-%m-%d_%H%M%S")
    path = runs_dir / f"{stamp}_{_slug(profile)}_{_slug(unit_name)}_{uuid.uuid4().hex[:4]}"
    path.mkdir(parents=True)
    run = Run(path)
    inp = run.dir("input")
    (inp / "module-inputs.md").write_text(module_inputs, encoding="utf-8")
    (inp / "links.json").write_text(json.dumps(links or [], indent=2), encoding="utf-8")
    _write_atomic(run.manifest_path, json.dumps({
        "id": run.id, "profile": profile, "unit_name": unit_name,
        "voice": {"engine": config.voice_settings().get("default_engine", "edge"), **(voice or {})},
        "status": "queued", "stage": STAGES[0], "gate_notes": {}, "errors": [],
        "created_at": _now(), "updated_at": _now(),
    }, indent=2, ensure_ascii=False))
    run.event("created", profile=profile, unit_name=unit_name, links=len(links or []))
    return run


def get(run_id: str, runs_dir: Path | None = None) -> Run:
    runs_dir = Path(runs_dir or config.RUNS)
    if not re.fullmatch(r"[A-Za-z0-9_\-]+", run_id):
        raise KeyError(run_id)
    path = runs_dir / run_id
    if not (path / "manifest.json").is_file():
        raise KeyError(run_id)
    return Run(path)


def list_runs(runs_dir: Path | None = None) -> list[dict]:
    runs_dir = Path(runs_dir or config.RUNS)
    out = []
    for p in sorted(runs_dir.glob("*/manifest.json"), reverse=True):
        try:
            out.append(json.loads(p.read_text(encoding="utf-8")))
        except (OSError, json.JSONDecodeError):
            continue
    return out

