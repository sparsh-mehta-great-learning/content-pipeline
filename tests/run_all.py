"""Run every test in one command: the happy path (whole pipeline offline) first, then the unit tests.

    .venv\\Scripts\\python tests/run_all.py                (after every change: nothing that worked may break)
    .venv\\Scripts\\python tests/run_all.py --regression   (also rebuild and check the regression fixture;
                                                         the first build calls the Edge voice service)

Exit code 0 only when everything passed. test_mux needs Node.js and ffprobe; without them it is reported as failed,
not skipped, so a missing tool is never mistaken for a pass.
"""
import argparse
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UNIT = ROOT / "tests" / "unit"
HAPPY_PATH = "test_agent_offline.py"     # every stage and both gates with fake models
ENGINE = ROOT / "backend" / "engine"
FIXTURE = ROOT / "tests" / "regression" / "fixtures" / "measuring-ai-pilots" / "animated-video" / "segment1"


def run(label: str, cmd: list[str], timeout: int = 1800) -> bool:
    t0 = time.monotonic()
    try:
        p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace",
                           timeout=timeout)
        ok, out = p.returncode == 0, (p.stdout + p.stderr).strip()
    except subprocess.TimeoutExpired:
        ok, out = False, f"timed out after {timeout} s"
    print(f"{'PASS' if ok else 'FAIL'}  {label}  ({time.monotonic() - t0:.0f} s)")
    if not ok:
        print("      " + "\n      ".join(out.splitlines()[-15:]))
    return ok


def regression() -> list[bool]:
    work = Path(tempfile.mkdtemp(prefix="pipeline-regression-")) / "segment1"
    shutil.copytree(FIXTURE, work)
    py = sys.executable
    return [
        run("regression: build", [py, str(ENGINE / "build_scenes.py"), str(work)]),
        run("regression: check_animate", [py, str(ENGINE / "check_animate.py"), str(work)]),
        run("regression: verify", [py, str(ENGINE / "verify.py"), "check", str(work / "Segment1_video.html"),
                                   str(work / "scenes" / "script.json")]),
    ]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--regression", action="store_true", help="also rebuild and check the regression fixture")
    a = ap.parse_args()
    tests = sorted(UNIT.glob("test_*.py"), key=lambda p: (p.name != HAPPY_PATH, p.name))
    results = [run(t.name, [sys.executable, str(t)]) for t in tests]
    if a.regression:
        results += regression()
    failed = results.count(False)
    print(f"\n{len(results) - failed} passed, {failed} failed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
