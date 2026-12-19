"""Stage 2: three LLMs each write one research brief from the same prompt and the same sources, in parallel.

A provider that is not ready (no key, model not set) or that fails is recorded and skipped. The stage fails only
when no brief at all comes back. Briefs go to research/research-brief-<provider>.md.
"""
from __future__ import annotations

import json
from concurrent.futures import ThreadPoolExecutor, as_completed

from .. import config, prompts
from .sources import StageError


def sources_digest(run_) -> str:
    src = run_.path / "sources"
    index = json.loads((src / "sources.json").read_text(encoding="utf-8")) if (src / "sources.json").is_file() else []
    ok = [s for s in index if s.get("ok")]
    if not ok:
        return "No sources were supplied. Research from your own knowledge and web search."
    return "\n\n".join((src / f"{s['id']}.md").read_text(encoding="utf-8") for s in ok)


def run(run_, ctx) -> None:
    m = run_.manifest()
    prof = prompts.profile(m["profile"])
    inputs_md = (run_.path / "input" / "module-inputs.md").read_text(encoding="utf-8")
    system = prompts.render("research_system", profile_yaml=prof["yaml"], program_research_prompt=prof["research_prompt"] or "None.")
    user = prompts.render("research", module_inputs=inputs_md, sources=sources_digest(run_))

    providers = ctx.providers(config.stage("research").get("providers", []))
    ready, skipped = [], []
    for p in providers:
        reason = p.ready()
        (skipped.append({"provider": p.name, "reason": reason}) if reason else ready.append(p))
    for s in skipped:
        run_.event("research_skipped", **s)
    if not ready:
        raise StageError("no research provider can run:\n- " + "\n- ".join(s["reason"] for s in skipped))

    out = run_.dir("research")
    results, failures = [], []
    with ThreadPoolExecutor(max_workers=len(ready)) as pool:
        futures = {pool.submit(p.write_brief, run_, system, user): p for p in ready}
        for f in as_completed(futures):
            p = futures[f]
            try:
                brief = f.result()
                if not brief.text.strip():
                    raise StageError("empty brief")
                (out / f"research-brief-{p.name}.md").write_text(
                    f"<!-- provider: {brief.provider}, model: {brief.model} -->\n{brief.text}\n", encoding="utf-8")
                results.append(p.name)
                run_.event("brief_written", provider=p.name, chars=len(brief.text))
            except Exception as e:
                failures.append({"provider": p.name, "error": f"{type(e).__name__}: {e}"})
                run_.event("brief_failed", provider=p.name, error=str(e)[:500])
    run_.update(research={"briefs": sorted(results), "skipped": skipped, "failed": failures})
    if not results:
        raise StageError("every research provider failed: " + json.dumps(failures)[:1500])
