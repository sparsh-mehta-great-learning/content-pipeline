"""Stage 7: MP4 + SRT per segment with the voice chosen for this run, copied to output/.

voice.engine: edge (free) or openai (paid, needs OPENAI_API_KEY). Renders run one at a time (Chromium + ffmpeg).
"""
from __future__ import annotations

import shutil
import time

from ..engine import run_engine
from .sources import StageError


def run(run_, ctx) -> None:
    m = run_.manifest()
    voice = m.get("voice") or {}
    engine = voice.get("engine", "edge")
    if engine not in ("edge", "openai"):
        raise StageError(f"unknown voice engine {engine!r}")
    args = ["--engine", engine]
    if voice.get("voice"):
        args += ["--voice", voice["voice"]]
    if voice.get("rate"):
        args += ["--rate", voice["rate"]]
    if getattr(ctx, "fake_voice", False):
        args.append("--fake-voice")
    out = run_.dir("output")
    failed = []
    for n in run_.segments():
        seg = run_.out / f"segment{n}"
        started = time.time()
        code, log = run_engine(run_, "generate_scene_video.py", seg, *args, timeout=7200)
        # only files this render wrote: an MP4 left from an earlier export must not pass for a new one
        files = [p for p in seg.rglob("*") if p.suffix.lower() in (".mp4", ".srt") and "_build" not in p.parts
                 and p.stat().st_mtime >= started - 1]
        for p in files:
            shutil.copy2(p, out / p.name)
        run_.event("exported", segment=n, exit=code, files=[p.name for p in files])
        if code != 0 or not any(p.suffix.lower() == ".mp4" for p in files):
            failed.append(n)
    if failed:
        raise StageError(f"export failed for segments {failed}; see logs/tools.jsonl")
