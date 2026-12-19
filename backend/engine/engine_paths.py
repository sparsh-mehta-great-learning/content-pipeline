"""Every folder the engine reads from or writes to. Change a location here, nowhere else."""
from pathlib import Path

ENGINE = Path(__file__).resolve().parent          # backend/engine
BACKEND = ENGINE.parent                            # backend
ROOT = BACKEND.parent                              # repository root (.env, llm-config.yaml)

PLAYER = BACKEND / "player"                        # video runtime bundled into every video
FONTS = PLAYER / "fonts"
BACKGROUNDS = PLAYER / "backgrounds"

KNOWLEDGE = BACKEND / "knowledge"
REFERENCES = KNOWLEDGE / "references"
TEMPLATES = KNOWLEDGE / "templates"
EXAMPLES = KNOWLEDGE / "examples"

PROMPTS = BACKEND / "prompts"
PROFILES = BACKEND / "data" / "profiles"
PROGRAMS = BACKEND / "data" / "programs"
RUNS = BACKEND / "runs"
