"""Stage 1: check the profile and the unit inputs, then fetch every link the user gave.

Writes input/inputs.json (the parsed inputs) and sources/S{n}.md + sources/sources.json. A link that fails is
recorded and skipped; it never stops the run. Long sources are cut at MAX_CHARS and marked `truncated` in
sources.json and in the file header, so the research prompt and the reviewer both see it.
"""
from __future__ import annotations

import io
import json

from ..engine import run_engine

MAX_CHARS = 60_000
USER_AGENT = "video-content-pipeline/2.0 (research fetcher)"


class StageError(RuntimeError):
    pass


def _parse_json(out: str) -> dict:
    start = out.find("{")
    if start < 0:
        raise StageError(f"no JSON in engine output:\n{out[-1500:]}")
    return json.JSONDecoder().raw_decode(out[start:])[0]


def _fetch(url: str) -> tuple[str, str]:
    """(title, text) of a web page or a PDF."""
    import httpx
    r = httpx.get(url, follow_redirects=True, timeout=60, headers={"User-Agent": USER_AGENT})
    r.raise_for_status()
    ctype = r.headers.get("content-type", "").lower()
    if "pdf" in ctype or url.lower().split("?")[0].endswith(".pdf"):
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(r.content))
        pages = [f"[page {i}]\n{p.extract_text() or ''}" for i, p in enumerate(reader.pages, 1)]
        title = (reader.metadata.title if reader.metadata and reader.metadata.title else url)
        return title, "\n\n".join(pages)
    import trafilatura
    text = trafilatura.extract(r.text, include_links=False, include_tables=True) or ""
    meta = trafilatura.extract_metadata(r.text)
    return (meta.title if meta and meta.title else url), text


def run(run_, ctx) -> None:
    m = run_.manifest()
    code, out = run_engine(run_, "program_profile.py", m["profile"])
    if code != 0:
        raise StageError(f"profile {m['profile']!r} does not load:\n{out[-1500:]}")

    inputs_md = run_.path / "input" / "module-inputs.md"
    code, out = run_engine(run_, "intake.py", "check", "--profile", m["profile"], inputs_md)
    parsed = _parse_json(out)
    if parsed.get("errors"):
        raise StageError("module-inputs.md has errors:\n- " + "\n- ".join(parsed["errors"]))
    (run_.path / "input" / "inputs.json").write_text(json.dumps(parsed, indent=2, ensure_ascii=False), encoding="utf-8")

    links = json.loads((run_.path / "input" / "links.json").read_text(encoding="utf-8"))
    src = run_.dir("sources")
    index = []
    for i, url in enumerate(links, 1):
        sid = f"S{i}"
        try:
            title, text = ctx.fetch(url) if hasattr(ctx, "fetch") else _fetch(url)
            truncated = len(text) > MAX_CHARS
            body = text[:MAX_CHARS]
            note = f"\n\n[TRUNCATED: first {MAX_CHARS} of {len(text)} characters]" if truncated else ""
            (src / f"{sid}.md").write_text(f"# {sid}: {title}\nURL: {url}\n\n{body}{note}\n", encoding="utf-8")
            index.append({"id": sid, "url": url, "title": title, "chars": len(text), "truncated": truncated, "ok": bool(text.strip())})
        except Exception as e:  # one bad link must not stop the run
            index.append({"id": sid, "url": url, "ok": False, "error": f"{type(e).__name__}: {e}"})
        run_.event("source", id=sid, url=url, ok=index[-1]["ok"])
    (src / "sources.json").write_text(json.dumps(index, indent=2, ensure_ascii=False), encoding="utf-8")
