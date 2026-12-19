"""Settings: llm-config.yaml (models per stage) and .env (keys). Read once per process."""
from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"
ENGINE = BACKEND / "engine"
PROMPTS = BACKEND / "prompts"
KNOWLEDGE = BACKEND / "knowledge"
PROFILES = BACKEND / "data" / "profiles"
RUNS = Path(os.environ.get("PIPELINE_RUNS_DIR", BACKEND / "runs"))


def load_env() -> None:
    """Load .env from the repository root if python-dotenv is installed and the file exists."""
    env = ROOT / ".env"
    if not env.is_file():
        return
    try:
        from dotenv import load_dotenv
    except ImportError:
        return
    load_dotenv(env, override=False)


@lru_cache(maxsize=1)
def llm_config() -> dict:
    path = Path(os.environ.get("PIPELINE_LLM_CONFIG", ROOT / "llm-config.yaml"))
    return yaml.safe_load(path.read_text(encoding="utf-8")) or {}


def stage(name: str) -> dict:
    """The settings of one stage, with the defaults filled in."""
    cfg = llm_config()
    merged = dict(cfg.get("defaults", {}))
    merged.update(cfg.get("stages", {}).get(name, {}))
    return merged


def voice_settings() -> dict:
    return llm_config().get("voice", {})
