"""Guards the shared voice settings in backend/engine/tts_common.py.

    python test_tts_common.py        (no network, no API key, no ffmpeg needed)

Checks that generate_scene_video.py takes TONE_INSTRUCTIONS / TTS_MODEL / VOICE / find_tool from tts_common, and
that the OpenAI model and voice are unchanged.
"""
import ast
import sys
from pathlib import Path

PIPES = Path(__file__).resolve().parents[2] / "backend" / "engine"
sys.path.insert(0, str(PIPES))
sys.dont_write_bytecode = True

bad = []


def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok:
        bad.append(what)


def imported_modules(path):
    tree = ast.parse(path.read_text(encoding="utf-8"))
    names = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Import):
            names.update(a.name.split(".")[0] for a in n.names)
        elif isinstance(n, ast.ImportFrom) and n.module:
            names.add(n.module.split(".")[0])
    return names


import tts_common as C  # noqa: E402
import generate_scene_video as S  # noqa: E402

for name in ("TONE_INSTRUCTIONS", "TTS_MODEL", "VOICE", "find_tool"):
    check(getattr(S, name) is getattr(C, name), f"generate_scene_video.{name} is the tts_common one")

check("tts_common" in imported_modules(PIPES / "generate_scene_video.py"),
      "generate_scene_video.py takes its voice settings from tts_common")
check(C.TTS_MODEL == "gpt-4o-mini-tts" and C.VOICE == "cedar", "OpenAI model and voice unchanged")

print("\n" + ("all passed" if not bad else f"{len(bad)} FAILED"))
sys.exit(1 if bad else 0)
