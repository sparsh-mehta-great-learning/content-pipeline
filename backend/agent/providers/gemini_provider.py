"""Research brief from Gemini (google-genai SDK, optional Google Search grounding). Needs GEMINI_API_KEY."""
from __future__ import annotations

import os
import time

from .base import Brief, Provider


class GeminiProvider(Provider):
    name = "gemini"

    def ready(self):
        key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
        return super().ready() or (None if key else "gemini: GEMINI_API_KEY is not set")

    def write_brief(self, run, system, user):
        from google import genai
        from google.genai import types
        client = genai.Client()
        tools = [types.Tool(google_search=types.GoogleSearch())] if self.settings.get("web_search", True) else None
        t0 = time.monotonic()
        resp = client.models.generate_content(
            model=self.model, contents=user,
            config=types.GenerateContentConfig(system_instruction=system, tools=tools,
                                               max_output_tokens=self.settings.get("max_output_tokens")))
        usage = getattr(resp, "usage_metadata", None)
        run.log("llm", {"stage": "research", "label": "gemini", "model": self.model,
                        "input_tokens": getattr(usage, "prompt_token_count", None),
                        "output_tokens": getattr(usage, "candidates_token_count", None),
                        "seconds": round(time.monotonic() - t0, 1)})
        return Brief(self.name, self.model, resp.text or "")
