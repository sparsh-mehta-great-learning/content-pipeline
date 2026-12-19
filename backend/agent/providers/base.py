"""One research provider = one LLM that writes one brief. All three share this interface."""
from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Brief:
    provider: str
    model: str
    text: str
    meta: dict = field(default_factory=dict)   # tokens, sources the provider reported, request id


class Provider:
    name = "base"

    def __init__(self, settings: dict):
        self.settings = settings
        self.model = settings.get("model", "")

    def ready(self) -> str | None:
        """None when the provider can run; otherwise the reason it cannot (missing key, unset model)."""
        if not self.model or self.model == "SET-ME":
            return f"{self.name}: set its model in llm-config.yaml"
        return None

    def write_brief(self, run, system: str, user: str) -> Brief:
        raise NotImplementedError
