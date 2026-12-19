from __future__ import annotations

from .anthropic_provider import AnthropicProvider
from .gemini_provider import GeminiProvider
from .openai_provider import OpenAIProvider


def build(settings_list: list[dict], claude) -> list:
    out = []
    for s in settings_list:
        name = s.get("name")
        if name == "anthropic":
            out.append(AnthropicProvider(s, claude))
        elif name == "openai":
            out.append(OpenAIProvider(s))
        elif name == "gemini":
            out.append(GeminiProvider(s))
        else:
            raise ValueError(f"unknown research provider {name!r} in llm-config.yaml")
    return out
