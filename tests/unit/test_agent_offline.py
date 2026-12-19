"""Offline test of the agent and the API: no network, no API keys, no LLM calls.

    python tests/unit/test_agent_offline.py        (use the project's .venv python)

Drives a run through every stage and both gates with fake LLMs and the regression fixture: sources, research (three
fake providers, one not ready), reconcile, plan, gate 1 revise then approve, segments (a fake agent copies the
fixture's spec and animation and builds a silent draft), review, gate 2 revise then approve, and a stand-in export.
Also checks the segment agent's path sandbox and the API's endpoints and gate errors.
"""
import json
import os
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TMP = Path(tempfile.mkdtemp(prefix="pipeline-test-"))
os.environ["PIPELINE_RUNS_DIR"] = str(TMP)
sys.path.insert(0, str(ROOT))

from backend.agent import runs  # noqa: E402
from backend.agent.engine import run_engine  # noqa: E402
from backend.agent.orchestrator import Context, GateError, Orchestrator, STAGE_FUNCS  # noqa: E402
from backend.agent.providers.base import Brief, Provider  # noqa: E402
from backend.agent.stages import segment as segment_stage  # noqa: E402

FX = ROOT / "tests" / "regression" / "fixtures" / "measuring-ai-pilots"
bad = []


def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok:
        bad.append(what)


# ------------------------------------------------------------------ fakes
class FakeClaude:
    def __init__(self):
        self.calls = []

    def text(self, run, stage, system, user, **kw):
        self.calls.append(stage)
        assert "<brief" in user, "reconcile must see the briefs"
        return (FX / "animated-video/plan/reconciliation.md").read_text(encoding="utf-8")

    def json(self, run, stage, system, user, schema, **kw):
        self.calls.append(stage)
        plan = (FX / "animated-video/plan/segment_plans/segment1.md").read_text(encoding="utf-8")
        return {"module_plan": (FX / "animated-video/plan/segment-plan.md").read_text(encoding="utf-8"),
                "segments": [{"number": 1, "title": "Does It Pay Back", "plan": plan}]}


class FakeProvider(Provider):
    def __init__(self, name, ready=True):
        super().__init__({"model": "fake"})
        self.name, self._ready = name, ready

    def ready(self):
        return None if self._ready else f"{self.name}: no key"

    def write_brief(self, run, system, user):
        assert "Measuring AI Pilots" in user and "S1" in user
        return Brief(self.name, "fake", (FX / "research/research-brief-1.md").read_text(encoding="utf-8"))


built = []


def fake_segment_agent(run, n, notes):
    """Stands in for the LLM agent: copies the fixture's four owned files and builds a silent draft."""
    built.append((n, notes))
    src, dst = FX / "animated-video" / f"segment{n}", run.out / f"segment{n}"
    shutil.copytree(src, dst, dirs_exist_ok=True)
    code, out = run_engine(run, "build_scenes.py", dst, "--no-voice")
    assert code == 0, out
    return "fake report"


ctx = Context(claude=FakeClaude(),
              providers=lambda settings: [FakeProvider("anthropic"), FakeProvider("openai"), FakeProvider("gemini", ready=False)],
              segment_agent=fake_segment_agent)
ctx.fetch = lambda url: ("Example source", "Baseline cost per task matters. " * 20)
orch = Orchestrator(ctx)
exported = []
STAGE_FUNCS["export"] = lambda run, c: exported.append(run.id)

# ------------------------------------------------------------------ a full run
run = runs.create("ai_business_value", "Measuring AI Pilots", (FX / "module-inputs.md").read_text(encoding="utf-8"),
                  links=["https://example.com/paper"], voice={"engine": "edge"})
m = orch.advance(run)
check(m["status"] == "waiting_for_gate_1" and m["stage"] == "gate_1", f"run stops at gate 1 (got {m['status']}, {m['stage']})")
check((run.path / "input/inputs.json").is_file(), "sources stage wrote the parsed inputs")
src = json.loads((run.path / "sources/sources.json").read_text())
check(src[0]["ok"] and (run.path / "sources/S1.md").is_file(), "the link was fetched into sources/S1.md")
check(sorted(p.name for p in (run.path / "research").glob("*.md")) ==
      ["research-brief-anthropic.md", "research-brief-openai.md"], "two briefs written, the unready provider skipped")
check(m["research"]["skipped"][0]["provider"] == "gemini", "the skipped provider is recorded with its reason")
check((run.out / "plan/reconciliation.md").is_file() and (run.out / "plan/segment_plans/segment1.md").is_file(),
      "reconciliation and segment plan written")
check(run.segments() == [1], "the run knows its segments")

try:
    orch.approve(run, 2)
    check(False, "approving the wrong gate is refused")
except GateError:
    check(True, "approving the wrong gate is refused")

orch.revise(run, 1, "Shorten the cover.")
m = orch.advance(run)
check(m["stage"] == "gate_1" and ctx.claude.calls.count("plan") == 2, "gate 1 revise re-runs the plan only")
check(m["gate_notes"]["1"] == "Shorten the cover.", "gate 1 notes are kept")

orch.approve(run, 1)
m = orch.advance(run)
check(m["status"] == "waiting_for_gate_2", f"run stops at gate 2 (got {m['status']}: {m.get('errors')})")
check((run.out / "segment1/Segment1_video.html").is_file(), "the segment was built")
st = m["segment_status"]["1"]
check(st["status"] == "needs_attention" and any("voice" in e.lower() for e in st["errors"]),
      "acceptance runs the real checks (a silent draft needs attention)")
check((run.out / "plan/review-sheet.md").is_file(), "review sheet written")

try:
    orch.revise(run, 2, segment_notes={7: "x"})
    check(False, "gate 2 notes for an unknown segment are refused")
except GateError:
    check(True, "gate 2 notes for an unknown segment are refused")
orch.revise(run, 2, segment_notes={1: "Slow down scene 4."})
m = orch.advance(run)
check(m["stage"] == "gate_2" and built[-1] == (1, "Slow down scene 4."), "gate 2 revise rebuilds the segment with its notes")

orch.approve(run, 2)
m = orch.advance(run)
check(m["status"] == "done" and exported == [run.id], "approve at gate 2 exports and finishes")
ev = [e["kind"] for e in run.events()]
check("gate_approved" in ev and "segment_done" in ev and ev[-1] == "done", "events record the history")

# ------------------------------------------------------------------ failure and retry
run2 = runs.create("ai_business_value", "Broken", "# not a valid inputs file\n" + "x" * 30)
m = orch.advance(run2)
check(m["status"] == "failed" and m["errors"][0]["stage"] == "sources", "bad inputs fail the sources stage")
orch.retry(run2)
check(run2.manifest()["status"] == "queued", "retry re-queues a failed run")

# ------------------------------------------------------------------ a segment agent that crashes
def crashing_agent(run, n, notes):
    raise OSError("disk full")


ctx3 = Context(claude=FakeClaude(), providers=ctx.providers, segment_agent=crashing_agent)
ctx3.fetch = ctx.fetch
orch3 = Orchestrator(ctx3)
run3 = runs.create("ai_business_value", "Crash", (FX / "module-inputs.md").read_text(encoding="utf-8"))
orch3.advance(run3)
orch3.approve(run3, 1)
m = orch3.advance(run3)
st = (m.get("segment_status") or {}).get("1", {})
check(m["status"] == "waiting_for_gate_2" and st.get("status") == "needs_attention" and "disk full" in str(st.get("errors")),
      f"a crashed segment agent is recorded as needs_attention and the run goes on (got {m['status']}, {st})")

# ------------------------------------------------------------------ LLM wrapper: provider settings, paused turns
from types import SimpleNamespace as NS  # noqa: E402
from backend.agent.llm import Claude  # noqa: E402
from backend.agent.providers.anthropic_provider import AnthropicProvider  # noqa: E402

seen = {}


class RecordingClaude:
    def text(self, run, stage, system, user, **kw):
        seen.update(kw)
        return "brief"


AnthropicProvider({"name": "anthropic", "model": "claude-x", "effort": "low"}, RecordingClaude()).write_brief(None, "s", "u")
check(seen.get("overrides", {}).get("model") == "claude-x" and seen["overrides"].get("effort") == "low",
      "the Anthropic research brief uses the model and effort set on its provider")

replies = iter([NS(stop_reason="pause_turn", content=[NS(type="text", text="Part one. ")]),
                NS(stop_reason="end_turn", content=[NS(type="text", text="Part two.")])])
cl = Claude(client=object())
cl._stream = lambda *a, **k: next(replies)
check(cl.text(None, "research", "s", "u", web_search=5) == "Part one. Part two.",
      "text from a paused (pause_turn) web-search turn is kept, not only the last part")

# ------------------------------------------------------------------ the agent's sandbox
agent = segment_stage.SegmentAgent(run, 1, ctx)
for path, what in [("segment/Segment1_video.html", "a generated file"), ("run/manifest.json", "the run folder"),
                   ("segment/../../manifest.json", "a path that climbs out"), ("knowledge/references/writing.md", "knowledge")]:
    try:
        agent.t_write_file(path, "x")
        check(False, f"write to {what} is refused")
    except segment_stage.ToolError:
        check(True, f"write to {what} is refused")
try:
    agent.t_read_file("segment/../../../../.env")
    check(False, "reading outside the roots is refused")
except segment_stage.ToolError:
    check(True, "reading outside the roots is refused")
check("Writing guide" in agent.t_read_file("knowledge/references/writing.md"), "the agent can read knowledge")
check(agent.t_write_file("segment/scenes/scenes.js", "// x").startswith("wrote"), "the agent can write its own files")
for name, args, what in [("run", {"action": "rm -rf"}, "an unknown action"), ("read_file", {}, "a missing field"),
                         ("write_file", {"path": "a", "content": "b", "extra": 1}, "an extra field")]:
    try:
        segment_stage._validate(name, args)
        check(False, f"tool input with {what} is refused")
    except segment_stage.ToolError:
        check(True, f"tool input with {what} is refused")
check("You are the writer" in __import__("backend.agent.prompts", fromlist=["x"]).render("segment_agent_system")
      and "Segment 1" in agent.brief(), "the segment prompts render")

# ------------------------------------------------------------------ the API
from fastapi.testclient import TestClient  # noqa: E402
from backend.api import main as api  # noqa: E402

api.orchestrator = orch
c = TestClient(api.app)
check(c.get("/api/health").json()["ok"], "API health")
check(any(p["name"] == "ai_business_value" for p in c.get("/api/profiles").json()), "API lists profiles")
r = c.post("/api/runs", json={"profile": "nope", "unit_name": "x", "module_inputs": "y" * 30, "start": False})
check(r.status_code == 400, "API refuses an unknown profile")
r = c.post("/api/runs", json={"profile": "ai_business_value", "unit_name": "x", "module_inputs": "y" * 30,
                              "links": ["file:///etc/passwd"], "start": False})
check(r.status_code == 400, "API refuses a non-web link")
r = c.post("/api/runs", json={"profile": "ai_business_value", "unit_name": "API run", "module_inputs": "y" * 30,
                              "voice": {"engine": "openai"}, "start": False})
check(r.status_code == 201 and r.json()["voice"]["engine"] == "openai", "API creates a run with the chosen voice")
rid = r.json()["id"]
check(c.post(f"/api/runs/{rid}/gates/1/approve").status_code == 409, "API refuses a gate the run is not at")
check(c.get(f"/api/runs/{rid}/files", params={"path": "../.."}).status_code == 400, "API refuses files outside the run")
check(c.get(f"/api/runs/{run.id}/files", params={"path": "animated-video/plan/review-sheet.md"}).status_code == 200,
      "API serves a run file")
check(c.post(f"/api/runs/{run.id}/feedback", json={"segment": 1, "rating": 4, "notes": "Good"}).status_code == 201,
      "API stores feedback")
r = c.get(f"/api/runs/{run.id}/files", params={"path": "animated-video/segment1/Segment1_video.html"})
check(r.status_code == 200 and "sandbox" in r.headers.get("content-security-policy", ""),
      "API serves generated video pages sandboxed (they run LLM-written code)")
check(c.post(f"/api/runs/{rid}/resume", headers={"Origin": "https://evil.example"}).status_code == 403,
      "API refuses a POST from another origin")
check(c.post(f"/api/runs/{run.id}/feedback", json={"notes": "ok"}, headers={"Origin": "http://testserver"}).status_code == 201,
      "API accepts a POST from its own origin")
b = c.get("/api/brand").json()
check(b["colors"]["navy"].startswith("#") and b["font"], "API serves the brand colours and font")

shutil.rmtree(TMP, ignore_errors=True)
print("\n" + ("all passed" if not bad else f"{len(bad)} FAILED"))
sys.exit(1 if bad else 0)
