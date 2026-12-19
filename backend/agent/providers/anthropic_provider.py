"""Research brief from Claude, with Anthropic's server-side web search."""
from __future__ import annotations

from .base import Brief, Provider


class AnthropicProvider(Provider):
    name = "anthropic"

    def __init__(self, settings: dict, claude):
        super().__init__(settings)
        self.claude = claude

    def ready(self):
        return super().ready()   # credentials may also come from `ant auth login`, so no key check here

    def write_brief(self, run, system, user):
        searches = int(self.settings.get("max_searches", 20)) if self.settings.get("web_search", True) else 0
        # The model, effort and token limit set on this provider in llm-config.yaml win over the stage defaults.
        overrides = {k: self.settings.get(k) for k in ("model", "effort", "max_output_tokens", "timeout_seconds")}
        text = self.claude.text(run, "research", system, user, web_search=searches, label="anthropic",
                                overrides=overrides)
        return Brief(self.name, self.model, text)
