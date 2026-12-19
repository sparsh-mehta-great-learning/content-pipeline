"""Run the deterministic engine (backend/engine/*.py) as subprocesses, logged into the run."""
from __future__ import annotations

import os
import subprocess
import sys
import time

from . import config

ALLOWED = {"build_scenes.py", "check_animate.py", "verify.py", "monologue.py", "intake.py", "program_profile.py",
           "generate_scene_video.py"}


def run_engine(run, script: str, *args: str, timeout: int = 900) -> tuple[int, str]:
    """Run one engine script; return (exit code, stdout+stderr). Never raises on a non-zero exit."""
    if script not in ALLOWED:
        raise ValueError(f"engine script not allowed: {script}")
    cmd = [sys.executable, str(config.ENGINE / script), *map(str, args)]
    env = dict(os.environ, PYTHONUTF8="1", PYTHONIOENCODING="utf-8")
    t0 = time.monotonic()
    try:
        p = subprocess.run(cmd, cwd=config.ROOT, capture_output=True, text=True, encoding="utf-8",
                           errors="replace", timeout=timeout, env=env)
        code, out = p.returncode, (p.stdout or "") + (("\n" + p.stderr) if p.stderr else "")
    except subprocess.TimeoutExpired as e:
        code, out = 124, f"timed out after {timeout}s\n{e.stdout or ''}"
    if run is not None:
        run.log("tools", {"tool": "engine", "script": script, "args": list(map(str, args)), "exit": code,
                          "seconds": round(time.monotonic() - t0, 1), "output_tail": out[-2000:]})
    return code, out
