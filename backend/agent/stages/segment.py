"""Stage 5: build every segment with its own agent, in parallel.

Each agent is a tool-using loop on the Messages API: it reads the references and its own plan, writes its spec and
animation, runs the engine's build and checks, looks at contact sheets, fixes, and calls `finish` with a report.
Tools are sandboxed by path: it reads only knowledge/, its profile, and this run; it writes only the four files
it owns inside its segment folder. After the loop the orchestrator runs the checks itself (never trust the
agent's own grade) and records the segment as passed or needs_attention.

Paths the agent sees are virtual: knowledge/..., profile/..., run/..., segment/...
"""
from __future__ import annotations

import base64
import json
import traceback
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from .. import config, prompts
from ..engine import run_engine
from ..llm import LLMRefusal
from .sources import StageError

MAX_TOOL_OUTPUT = 20_000
MAX_READ = 200_000

ACTIONS = {
    "build": lambda seg, n: ("build_scenes.py", [seg]),
    "build_draft": lambda seg, n: ("build_scenes.py", [seg, "--no-voice"]),
    "suggest_cues": lambda seg, n: ("build_scenes.py", [seg, "--suggest"]),
    "check": lambda seg, n: ("check_animate.py", [seg]),
    "check_review": lambda seg, n: ("check_animate.py", [seg, "--review"]),
    "verify_check": lambda seg, n: ("verify.py", ["check", seg / f"Segment{n}_video.html", seg / "scenes" / "script.json"]),
    "make_sheets": lambda seg, n: ("verify.py", ["sheets", seg / f"Segment{n}_video.html", seg / "scenes" / "script.json",
                                                 seg / "_build" / "sheets"]),
    "monologue": lambda seg, n: ("monologue.py", [seg]),
}


def _tool(name, description, props, required):
    return {"name": name, "description": description, "eager_input_streaming": True,
            "input_schema": {"type": "object", "properties": props, "required": required, "additionalProperties": False}}


TOOLS = [
    _tool("read_file", "Read a text file. Paths start with knowledge/, profile/, run/ or segment/.",
          {"path": {"type": "string"}}, ["path"]),
    _tool("list_files", "List files under a folder. Paths start with knowledge/, profile/, run/ or segment/.",
          {"path": {"type": "string"}}, ["path"]),
    _tool("write_file", "Create or replace one of the files this segment owns: segment/segment{N}.yaml, "
          "segment/scenes/scenes.js, segment/intro_outro/Segment{N}_intro.txt, segment/intro_outro/outro.yaml.",
          {"path": {"type": "string"}, "content": {"type": "string"}}, ["path", "content"]),
    _tool("run", "Run an engine step on this segment and return its output. build: yaml to script.json, voice and "
          "HTML (needs internet for the voice). build_draft: same without the voice, fast. suggest_cues: print cue "
          "blocks to paste. check: frame, narration and subtitle checks (JSON). check_review: the same plus the flow "
          "sheet. verify_check: overlap and bounds check of every frame. make_sheets: contact sheets into "
          "segment/_build/sheets/. monologue: the narration read as one talk.",
          {"action": {"type": "string", "enum": sorted(ACTIONS)}}, ["action"]),
    _tool("view_image", "Look at one contact sheet PNG under segment/_build/sheets/.",
          {"path": {"type": "string"}}, ["path"]),
    _tool("finish", "End the work and hand in the report (under 200 words, the delivery criterion of the brief).",
          {"report": {"type": "string"}}, ["report"]),
]


class ToolError(Exception):
    pass


def _validate(name: str, args) -> dict:
    """Streamed tool input is not validated by the API: check it here before running anything."""
    spec = next((t for t in TOOLS if t["name"] == name), None)
    if spec is None:
        raise ToolError(f"unknown tool {name!r}")
    if not isinstance(args, dict):
        raise ToolError("INVALID_JSON: tool input must be an object")
    schema = spec["input_schema"]
    for k in schema["required"]:
        if not isinstance(args.get(k), str):
            raise ToolError(f"INVALID_INPUT: {k!r} is required and must be a string")
    extra = set(args) - set(schema["properties"])
    if extra:
        raise ToolError(f"INVALID_INPUT: unexpected fields {sorted(extra)}")
    enum = schema["properties"].get("action", {}).get("enum")
    if enum and args.get("action") not in enum:
        raise ToolError(f"INVALID_INPUT: action must be one of {enum}")
    return args


class SegmentAgent:
    def __init__(self, run_, n: int, ctx, notes: str = ""):
        self.run, self.n, self.ctx, self.notes = run_, n, ctx, notes
        self.profile = run_.manifest()["profile"]
        self.seg = run_.out / f"segment{n}"
        self.seg.mkdir(parents=True, exist_ok=True)
        self.roots = {"knowledge": config.KNOWLEDGE, "profile": config.PROFILES / self.profile,
                      "run": run_.path, "segment": self.seg}
        self.owned = {f"segment{n}.yaml", "scenes/scenes.js", f"intro_outro/Segment{n}_intro.txt", "intro_outro/outro.yaml"}
        self.report = ""

    # ---------------------------------------------------------------- path sandbox
    def _resolve(self, vpath: str) -> tuple[str, Path]:
        vpath = vpath.replace("\\", "/").lstrip("/")
        root_name, _, rest = vpath.partition("/")
        if root_name not in self.roots:
            raise ToolError(f"path must start with one of {sorted(self.roots)}/")
        root = self.roots[root_name].resolve()
        target = (root / rest).resolve()
        if target != root and root not in target.parents:
            raise ToolError("path leaves its folder")
        return root_name, target

    # ---------------------------------------------------------------- tools
    def t_read_file(self, path):
        _, p = self._resolve(path)
        if not p.is_file():
            raise ToolError(f"no such file: {path}")
        text = p.read_text(encoding="utf-8", errors="replace")
        if len(text) > MAX_READ:
            return text[:MAX_READ] + f"\n[file cut: showing {MAX_READ} of {len(text)} characters]"
        return text

    def t_list_files(self, path):
        _, p = self._resolve(path)
        if not p.is_dir():
            raise ToolError(f"no such folder: {path}")
        items = sorted(x.relative_to(p).as_posix() + ("/" if x.is_dir() else "") for x in p.rglob("*")
                       if "_build" not in x.parts or x.suffix == ".png")
        return "\n".join(items[:500]) or "(empty)"

    def t_write_file(self, path, content):
        root, p = self._resolve(path)
        rel = p.relative_to(self.seg.resolve()).as_posix() if root == "segment" else None
        if rel not in self.owned:
            raise ToolError(f"you may write only {sorted('segment/' + x for x in self.owned)}")
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")
        return f"wrote {path} ({len(content)} characters)"

    def t_run(self, action):
        script, args = ACTIONS[action](self.seg, self.n)
        code, out = run_engine(self.run, script, *args, timeout=1800)
        if len(out) > MAX_TOOL_OUTPUT:
            out = f"[output cut: first {len(out) - MAX_TOOL_OUTPUT} characters omitted]\n" + out[-MAX_TOOL_OUTPUT:]
        return f"exit code {code}\n{out}"

    def t_view_image(self, path):
        _, p = self._resolve(path)
        sheets = (self.seg / "_build" / "sheets").resolve()
        if sheets not in p.parents or p.suffix.lower() != ".png" or not p.is_file():
            raise ToolError("view_image takes a PNG under segment/_build/sheets/")
        data = base64.standard_b64encode(p.read_bytes()).decode()
        return [{"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": data}},
                {"type": "text", "text": f"{path}"}]

    def t_finish(self, report):
        self.report = report
        return "report received"

    # ---------------------------------------------------------------- loop
    def brief(self) -> str:
        m = self.run.manifest()
        prof = prompts.profile(self.profile)
        titles = {s["number"]: s["title"] for s in (m.get("plan") or {}).get("segments", [])}
        briefs = sorted(p.name for p in (self.run.path / "research").glob("research-brief-*.md"))
        return prompts.render(
            "segment_agent", n=self.n, title=titles.get(self.n, f"Segment {self.n}"), total=len(titles) or "?",
            profile=self.profile, audience=(prof["settings"].get("audience") or "").strip(),
            prerequisites=(prof["settings"].get("prerequisites") or "").strip()
            or "None named in the profile; see the Prerequisites section of run/input/module-inputs.md, if any.",
            intro_outro="yes" if prof["settings"].get("intro_outro") else "no",
            briefs="\n".join(f"- run/research/{b}" for b in briefs) or "- (none)",
            notes=self.notes.strip() or "None: this is the first build.")

    def run_loop(self) -> str:
        cfg = config.stage("segment")
        max_turns = int(cfg.get("max_turns", 80))
        system = prompts.render("segment_agent_system")
        messages: list = [{"role": "user", "content": self.brief()}]
        nudges = 0
        for turn in range(max_turns):
            msg = self.ctx.claude.turn(self.run, "segment", system, messages, TOOLS, label=f"segment{self.n}")
            messages.append({"role": "assistant", "content": msg.content})
            uses = [b for b in msg.content if b.type == "tool_use"]
            if msg.stop_reason == "max_tokens":
                results = [{"type": "tool_result", "tool_use_id": u.id, "is_error": True,
                            "content": "Your message was cut off by max_tokens before this call was complete. "
                                       "Send it again in smaller parts."} for u in uses]
                messages.append({"role": "user", "content": results or "You were cut off. Continue in smaller steps."})
                continue
            if not uses:
                if nudges >= 2:
                    break
                nudges += 1
                messages.append({"role": "user", "content": "Continue the work, or call finish with your report."})
                continue
            results = []
            for u in uses:
                try:
                    args = _validate(u.name, u.input)
                    out = getattr(self, f"t_{u.name}")(**args)
                    results.append({"type": "tool_result", "tool_use_id": u.id, "content": out})
                    ok = True
                except ToolError as e:
                    results.append({"type": "tool_result", "tool_use_id": u.id, "content": str(e), "is_error": True})
                    ok = False
                except Exception as e:   # a tool that broke (disk, encoding...): tell the agent, keep the loop alive
                    results.append({"type": "tool_result", "tool_use_id": u.id, "is_error": True,
                                    "content": f"the tool failed: {type(e).__name__}: {e}"[:2000]})
                    ok = False
                self.run.log("tools", {"tool": u.name, "segment": self.n, "ok": ok,
                                       "args": {k: (v if k != "content" else f"<{len(v)} chars>") for k, v in
                                                (u.input or {}).items()} if isinstance(u.input, dict) else None})
            messages.append({"role": "user", "content": results})
            if self.report:
                break
        (self.seg / "_agent_report.md").write_text(self.report or "(the agent ended without a report)\n", encoding="utf-8")
        return self.report


def acceptance(run_, n: int) -> dict:
    """The orchestrator's own checks of a built segment."""
    seg = run_.out / f"segment{n}"
    html = seg / f"Segment{n}_video.html"
    if not html.is_file():
        return {"status": "needs_attention", "reason": "no video was built"}
    code, out = run_engine(run_, "check_animate.py", seg)
    try:
        start = out.find("{")
        report = json.JSONDecoder().raw_decode(out[start:])[0]
    except (ValueError, IndexError):
        report = {"errors": [f"could not read check output (exit {code})"], "warnings": []}
    vcode, vout = run_engine(run_, "verify.py", "check", html, seg / "scenes" / "script.json")
    verify_ok = "no overlaps, nothing outside GL.AREA, no scene errors" in vout
    status = "passed" if not report.get("errors") and verify_ok else "needs_attention"
    return {"status": status, "errors": report.get("errors", []), "warnings": len(report.get("warnings", [])),
            "info": report.get("info", {}), "verify": "clean" if verify_ok else vout.strip().splitlines()[-1:]}


def run(run_, ctx) -> None:
    """Build the segments that still need it. A segment whose agent crashes is recorded as needs_attention and the
    others carry on; a retry of this stage rebuilds only segments that have not passed (or the gate 2 rework)."""
    m = run_.manifest()
    rework = {int(k): v for k, v in (m.get("rework") or {}).items()}
    status = dict(m.get("segment_status") or {})
    if rework:
        numbers = sorted(rework)
    else:
        numbers = [n for n in run_.segments() if (status.get(str(n)) or {}).get("status") != "passed"]
        if not numbers and run_.segments():
            return                                    # every segment already passed (a resumed run)
    if not numbers:
        raise StageError("no segment plans to build")
    concurrency = int(config.stage("segment").get("concurrency", 4))
    build = getattr(ctx, "segment_agent", None) or (lambda r, n, notes: SegmentAgent(r, n, ctx, notes).run_loop())

    def one(n):
        run_.event("segment_started", segment=n)
        try:
            report = build(run_, n, rework.get(n, ""))
        except LLMRefusal:
            raise                                     # policy decline: stop the stage, a human must look
        except Exception as e:
            err = f"{type(e).__name__}: {e}"[:500]
            run_.log("errors", {"stage": "segments", "segment": n, "error": err, "traceback": traceback.format_exc()[-6000:]})
            run_.event("segment_failed", segment=n, error=err)
            return n, {"status": "needs_attention", "reason": f"the agent stopped: {err}", "errors": [err]}
        result = acceptance(run_, n)
        result["report"] = (report or "")[:2000]
        return n, result

    with ThreadPoolExecutor(max_workers=max(1, min(concurrency, len(numbers)))) as pool:
        for f in as_completed([pool.submit(one, n) for n in numbers]):
            n, result = f.result()
            status[str(n)] = result
            run_.update(segment_status=status)
            run_.event("segment_done", segment=n, status=result["status"])
    run_.update(rework={})
