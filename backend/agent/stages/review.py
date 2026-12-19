"""Stage 6: the module review sheet. Deterministic: re-runs each segment's checks and the read-aloud joins.

Writes animated-video/plan/review-sheet.md. The human reads it, and watches each video, at gate 2.
"""
from __future__ import annotations

from ..engine import run_engine
from .segment import acceptance


def run(run_, ctx) -> None:
    m = run_.manifest()
    titles = {s["number"]: s["title"] for s in (m.get("plan") or {}).get("segments", [])}
    status = dict(m.get("segment_status") or {})
    rows, joins = [], []
    for n in run_.segments():
        r = acceptance(run_, n)
        status[str(n)] = {**status.get(str(n), {}), **r}
        info = r.get("info", {})
        rows.append(f"| {n} | {titles.get(n, '')} | {r['status']} | {info.get('scenes', '')} | {info.get('subtitle_lines', '')} "
                    f"| {info.get('narration_words', '')} | {info.get('runtime_minutes_at_170wpm', '')} | {len(r.get('errors', []))} "
                    f"| {r.get('warnings', '')} | {r.get('verify') if r.get('verify') == 'clean' else 'see log'} "
                    f"| segment{n}/Segment{n}_video.html |")
        code, out = run_engine(run_, "monologue.py", run_.out / f"segment{n}", "--joins")
        joins.append(f"### Segment {n}\n\n```\n{out.strip()[:4000]}\n```")
    run_.update(segment_status=status)
    sheet = ["# Review sheet", "",
             "| # | Title | Status | Scenes | Lines | Words | Minutes | Errors | Warnings | Verify | Video |",
             "|---|---|---|---|---|---|---|---|---|---|---|", *rows, "",
             "Open each video in Chrome or Edge and press Play. Read each segment's `Segment{N}_video_provenance.md`.",
             "Approve at gate 2, or send notes per segment.", "", "## Joins between scenes (read-aloud pass)", "", *joins]
    (run_.out / "plan" / "review-sheet.md").write_text("\n".join(sheet) + "\n", encoding="utf-8")
