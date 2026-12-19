"""
tts_common.py: voice settings and helpers used by generate_scene_video.py (animated segments).
"""
import os
import shutil
import sys
from pathlib import Path

TTS_MODEL = "gpt-4o-mini-tts"
VOICE = "cedar"
TONE_INSTRUCTIONS = (
    "Speak like a podcast host thinking out loud with a colleague. Warm, "
    "conversational, unhurried. Use natural micro-pauses between phrases. "
    "Let sentences breathe. Avoid announcer cadence or formal narration. "
    "Emphasize the idea, not the word. "
    "Open every narration as if continuing a conversation already in "
    "progress, not announcing the start of one. Keep your voice consistent "
    "across the entire narration. Do not shift register, pitch, or pace "
    "when the text shifts between statements, invitations, and questions. "
    "Treat the whole narration as ONE CONTINUOUS THOUGHT, delivered at a "
    "steady, even, relaxed pace."
)


def find_tool(name, extra=None):
    if os.name == "nt":
        shim = Path.home() / "scoop" / "shims" / f"{name}.exe"
        if shim.exists():
            return str(shim)
    found = shutil.which(name)
    if found:
        return found
    for c in extra or []:
        if Path(c).exists():
            return c
    sys.exit(
        f"ERROR: '{name}' not found on PATH.\n"
        f"  macOS:  brew install libreoffice ffmpeg poppler\n"
        f"  Ubuntu: sudo apt install libreoffice ffmpeg poppler-utils"
    )
