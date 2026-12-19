"""Make demo runs for working on the studio, offline: one waiting at gate 1, one at gate 2, one failed, one done.

    .venv\\Scripts\\python tests/regression/seed_demo_runs.py <runs folder>
    set PIPELINE_RUNS_DIR=<runs folder> && .venv\\Scripts\\python -m uvicorn backend.api.main:app --port 8575

Uses fake LLMs and the regression fixture; the gate-2 video is a silent draft built by the real engine.
"""
import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if len(sys.argv) != 2:
    sys.exit(__doc__)
os.environ["PIPELINE_RUNS_DIR"] = str(Path(sys.argv[1]).resolve())
Path(sys.argv[1]).mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(ROOT))

from backend.agent import runs  # noqa: E402
from backend.agent.engine import run_engine  # noqa: E402
from backend.agent.orchestrator import STAGE_FUNCS, Context, Orchestrator  # noqa: E402
from backend.agent.providers.base import Brief, Provider  # noqa: E402

FX = ROOT / "tests" / "regression" / "fixtures" / "measuring-ai-pilots"
INPUTS = (FX / "module-inputs.md").read_text(encoding="utf-8")


class FakeClaude:
    def text(self, run, stage, system, user, **kw):
        run.log("llm", {"stage": stage, "model": "fake", "input_tokens": 42000, "output_tokens": 9000, "cost_usd": 0.35, "seconds": 40})
        return (FX / "animated-video/plan/reconciliation.md").read_text(encoding="utf-8")

    def json(self, run, stage, system, user, schema, **kw):
        run.log("llm", {"stage": stage, "model": "fake", "input_tokens": 58000, "output_tokens": 19000, "cost_usd": 0.61, "seconds": 95})
        return {"module_plan": (FX / "animated-video/plan/segment-plan.md").read_text(encoding="utf-8"),
                "segments": [{"number": 1, "title": "Does It Pay Back",
                              "plan": (FX / "animated-video/plan/segment_plans/segment1.md").read_text(encoding="utf-8")}]}


class FakeProvider(Provider):
    def __init__(self, name, ready=True):
        super().__init__({"model": "fake"})
        self.name, self._ready = name, ready

    def ready(self):
        return None if self._ready else f"{self.name}: GEMINI_API_KEY is not set"

    def write_brief(self, run, system, user):
        run.log("llm", {"stage": "research", "label": self.name, "model": "fake", "input_tokens": 61000, "output_tokens": 10000, "cost_usd": 0.42})
        return Brief(self.name, "fake", (FX / "research/research-brief-1.md").read_text(encoding="utf-8"))


def fake_agent(run, n, notes):
    dst = run.out / f"segment{n}"
    shutil.copytree(FX / "animated-video" / f"segment{n}", dst, dirs_exist_ok=True)
    run_engine(run, "build_scenes.py", dst, "--no-voice")
    (dst / "_agent_report.md").write_text("Demo report: 10 scenes, 122 lines, built as a silent draft.\n", encoding="utf-8")
    run.log("llm", {"stage": "segment", "model": "fake", "input_tokens": 4800000, "output_tokens": 98000, "cost_usd": 5.2})
    return "demo"


ctx = Context(claude=FakeClaude(), segment_agent=fake_agent,
              providers=lambda s: [FakeProvider("anthropic"), FakeProvider("openai"), FakeProvider("gemini", ready=False)])
ctx.fetch = lambda url: ("A demo source", "Baseline cost per task is the unit that travels well. " * 30)
orch = Orchestrator(ctx)


def demo_export(run, c):
    out = run.dir("output")
    (out / "Segment1.srt").write_text("1\n00:00:00,500 --> 00:00:03,000\nDemo subtitle\n", encoding="utf-8")


STAGE_FUNCS["export"] = demo_export

r1 = runs.create("ai_business_value", "Demo: plan to approve", INPUTS, ["https://example.com/a"])
orch.advance(r1)
r2 = runs.create("ai_business_value", "Demo: videos to review", INPUTS, ["https://example.com/a"], {"engine": "openai"})
orch.advance(r2); orch.approve(r2, 1); orch.advance(r2)
r3 = runs.create("ai_business_value", "Demo: failed inputs", "# not an inputs file\n" + "x" * 40)
orch.advance(r3)
r4 = runs.create("ai_business_value", "Demo: finished", INPUTS)
orch.advance(r4); orch.approve(r4, 1); orch.advance(r4); orch.approve(r4, 2); orch.advance(r4)
for r in (r1, r2, r3, r4):
    m = r.manifest()
    print(f"{m['status']:<20} {r.id}")
