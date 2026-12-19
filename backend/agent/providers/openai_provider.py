"""Research brief from OpenAI (Responses API, optional web search tool). Needs OPENAI_API_KEY."""
from __future__ import annotations

import os
import time

from .base import Brief, Provider


class OpenAIProvider(Provider):
    name = "openai"

    def ready(self):
        return super().ready() or (None if os.environ.get("OPENAI_API_KEY") else "openai: OPENAI_API_KEY is not set")

    def write_brief(self, run, system, user):
        from openai import OpenAI
        client = OpenAI(timeout=float(self.settings.get("timeout_seconds", 600)))
        kwargs = {"model": self.model, "instructions": system, "input": user}
        if self.settings.get("web_search", True):
            kwargs["tools"] = [{"type": "web_search"}]
        if self.settings.get("max_output_tokens"):
            kwargs["max_output_tokens"] = int(self.settings["max_output_tokens"])
        t0 = time.monotonic()
        resp = client.responses.create(**kwargs)
        usage = getattr(resp, "usage", None)
        run.log("llm", {"stage": "research", "label": "openai", "model": self.model,
                        "input_tokens": getattr(usage, "input_tokens", None),
                        "output_tokens": getattr(usage, "output_tokens", None),
                        "seconds": round(time.monotonic() - t0, 1)})
        return Brief(self.name, self.model, resp.output_text)
