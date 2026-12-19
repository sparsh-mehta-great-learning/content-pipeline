"""The run as a state machine.

    sources -> research -> reconcile -> plan -> gate_1 -> segments -> review -> gate_2 -> export -> done

Each stage reads and writes files in the run folder, then the manifest's `stage` moves on, so a stopped or failed
run resumes from the stage it was in. At a gate the run waits (status waiting_for_gate_1 / _2) until the studio
calls approve() or revise(). Revise at gate 1 re-runs the plan with the notes; revise at gate 2 rebuilds only the
segments that have notes, then reviews again.
"""
from __future__ import annotations

import threading
import traceback
from dataclasses import dataclass, field
from typing import Callable

from . import config, runs
from .llm import Claude
from .providers import registry
from .stages import export, plan, research, review, segment, sources

STAGE_FUNCS: dict[str, Callable] = {
    "sources": sources.run,
    "research": research.run,
    "reconcile": plan.reconcile,
    "plan": plan.plan,
    "segments": segment.run,
    "review": review.run,
    "export": export.run,
}


@dataclass
class Context:
    """What stages need from outside. Tests swap in fakes."""
    claude: Claude = field(default_factory=Claude)
    providers: Callable = None          # settings list -> provider objects
    segment_agent: Callable | None = None
    fake_voice: bool = False

    def __post_init__(self):
        if self.providers is None:
            self.providers = lambda settings: registry.build(settings, self.claude)


class GateError(RuntimeError):
    pass


class Orchestrator:
    def __init__(self, ctx: Context | None = None):
        config.load_env()          # keys for every provider, however the orchestrator is started
        self.ctx = ctx or Context()
        self._active: set[str] = set()
        self._lock = threading.Lock()

    # ---------------------------------------------------------------- driving a run
    def advance(self, run: runs.Run) -> dict:
        """Run stages until a gate, the end, or a failure. Blocking."""
        with self._lock:
            if run.id in self._active:
                return run.manifest()
            self._active.add(run.id)
        try:
            while True:
                m = run.manifest()
                stage = m["stage"]
                if stage == "done":
                    run.event("done")
                    return run.update(status="done")
                if stage in runs.GATES:
                    n = runs.GATES[stage]
                    run.event("waiting", gate=n)
                    return run.update(status=f"waiting_for_gate_{n}")
                run.update(status="running")
                run.event("stage_started", stage=stage)
                try:
                    STAGE_FUNCS[stage](run, self.ctx)
                except Exception as e:
                    err = {"stage": stage, "error": f"{type(e).__name__}: {e}"[:4000]}
                    run.log("errors", {**err, "traceback": traceback.format_exc()[-6000:]})
                    run.event("stage_failed", **err)
                    return run.update(status="failed", errors=m.get("errors", []) + [err])
                nxt = runs.STAGES[runs.STAGES.index(stage) + 1]
                run.event("stage_done", stage=stage)
                run.update(stage=nxt)
        finally:
            with self._lock:
                self._active.discard(run.id)

    def start(self, run: runs.Run) -> threading.Thread:
        """advance() in a background thread (the API uses this)."""
        t = threading.Thread(target=self.advance, args=(run,), name=f"run-{run.id}", daemon=True)
        t.start()
        return t

    def is_active(self, run: runs.Run) -> bool:
        return run.id in self._active

    # ---------------------------------------------------------------- gates
    def _at_gate(self, run: runs.Run, gate: int) -> dict:
        m = run.manifest()
        if m["stage"] != f"gate_{gate}":
            raise GateError(f"run is at stage {m['stage']!r}, not gate {gate}")
        return m

    def approve(self, run: runs.Run, gate: int) -> dict:
        self._at_gate(run, gate)
        run.event("gate_approved", gate=gate)
        return run.update(stage=runs.STAGES[runs.STAGES.index(f"gate_{gate}") + 1], status="queued")

    def revise(self, run: runs.Run, gate: int, notes: str = "", segment_notes: dict | None = None) -> dict:
        """Gate 1: notes on the plan. Gate 2: notes per segment number (only those segments are rebuilt)."""
        m = self._at_gate(run, gate)
        gate_notes = dict(m.get("gate_notes") or {})
        if gate == 1:
            if not notes.strip():
                raise GateError("revise at gate 1 needs notes")
            gate_notes["1"] = notes
            run.event("gate_revised", gate=1)
            return run.update(gate_notes=gate_notes, stage="plan", status="queued")
        segment_notes = {str(k): v for k, v in (segment_notes or {}).items() if str(v).strip()}
        valid = {str(n) for n in run.segments()}
        bad = set(segment_notes) - valid
        if not segment_notes or bad:
            raise GateError(f"revise at gate 2 needs notes for segments in {sorted(valid)}" + (f"; unknown {sorted(bad)}" if bad else ""))
        gate_notes["2"] = segment_notes
        run.event("gate_revised", gate=2, segments=sorted(segment_notes))
        return run.update(gate_notes=gate_notes, rework=segment_notes, stage="segments", status="queued")

    def retry(self, run: runs.Run) -> dict:
        """Clear a failure so advance() re-runs the stage that failed."""
        m = run.manifest()
        if m["status"] != "failed":
            raise GateError(f"run is {m['status']}, not failed")
        run.event("retry", stage=m["stage"])
        return run.update(status="queued")
