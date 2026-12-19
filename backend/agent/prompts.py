"""Prompt templates in backend/prompts/*.md with {{name}} placeholders, plus the knowledge files they embed."""
from __future__ import annotations

import re
from pathlib import Path

import yaml

from . import config


def read(rel: str) -> str:
    """A knowledge file by path relative to backend/knowledge (or an absolute path)."""
    p = Path(rel)
    p = p if p.is_absolute() else config.KNOWLEDGE / rel
    return p.read_text(encoding="utf-8")


def bundle(*rels: str) -> str:
    """Several knowledge files, each under its own heading, for a system prompt."""
    return "\n\n".join(f'<document path="{r}">\n{read(r)}\n</document>' for r in rels)


def render(name: str, **values) -> str:
    text = (config.PROMPTS / f"{name}.md").read_text(encoding="utf-8")
    missing = set(re.findall(r"\{\{(\w+)\}\}", text)) - set(values)
    if missing:
        raise KeyError(f"prompt {name}: no value for {sorted(missing)}")
    return re.sub(r"\{\{(\w+)\}\}", lambda m: str(values[m.group(1)]), text)


def profile(name: str) -> dict:
    """The profile's settings plus its writing additions (text) and research prompt (text, may be empty)."""
    d = config.PROFILES / name
    data = yaml.safe_load((d / "profile.yaml").read_text(encoding="utf-8")) or {}
    writing = d / (data.get("writing_additions") or "writing.md")
    research = d / (data.get("research_prompt") or "research-prompt.md")
    return {
        "settings": data,
        "yaml": (d / "profile.yaml").read_text(encoding="utf-8"),
        "writing": writing.read_text(encoding="utf-8") if writing.is_file() else "",
        "research_prompt": research.read_text(encoding="utf-8") if research.is_file() else "",
        "path": d,
    }
