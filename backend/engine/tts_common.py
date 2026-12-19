"""
tts_common.py: voice settings and helpers used by generate_scene_video.py (animated segments).
"""
import os
import re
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


# The Edge speaking rate: a sign, 1 to 3 digits and a percent sign ("+0%", "-10%", "+100%"). The one check every
# module uses (profile, build, voice, export); edge_tts_helper.py carries a copy because it travels alone.
RATE_RE = re.compile(r"^[+-]\d{1,3}%$")


def rate_problem(rate):
    """Why `rate` is not a valid Edge speaking rate, or None when it is."""
    if RATE_RE.match(str(rate)):
        return None
    return f"edge rate {rate!r} must look like +0%, -10% or +15% (a sign, a number, a percent sign)"


def find_tool(name, extra=None):
    """The path of a command-line tool (ffmpeg, ffprobe); exits with install help when it is missing."""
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
    sys.exit(                                   # never returns None: callers need no check of their own
        f"ERROR: '{name}' not found on PATH.\n"
        f"  Windows: winget install Gyan.FFmpeg   (or: scoop install ffmpeg), then open a new terminal\n"
        f"  macOS:   brew install ffmpeg\n"
        f"  Ubuntu:  sudo apt install ffmpeg"
    )
