"""Claude calls for every stage: one place for model settings, streaming, refusals and logging.

Every call streams (long outputs never hit HTTP timeouts), uses adaptive thinking with the stage's effort from
llm-config.yaml, opts into server-side refusal fallbacks, and appends one record per call to the run's
logs/llm.jsonl (stage, model, tokens, estimated cost, seconds, stop reason, request id).
"""
from __future__ import annotations

import json
import time
from typing import Any

from . import config

MAX_PAUSES = 8                     # resumed server-tool turns (web search) before a call gives up
FALLBACK_BETA = "server-side-fallback-2026-07-01"
WEB_SEARCH_TOOL = {"type": "web_search_20260318", "name": "web_search"}

# USD per million tokens (input, output). Estimates for the cost column of the log only.
PRICES = {"claude-opus-5-5": (4.0, 20.0), "claude-sonnet-5-5": (2.0, 10.0), "claude-haiku-5-5": (0.10, 0.50)}


class LLMError(RuntimeError):
    pass


class LLMRefusal(LLMError):
    pass


def _text(message) -> str:
    return "".join(b.text for b in message.content if b.type == "text")


def _cost(model: str, usage) -> float:
    pin, pout = PRICES.get(model, (0.0, 0.0))
    cached_read = getattr(usage, "cache_read_input_tokens", 0) or 0
    cached_write = getattr(usage, "cache_creation_input_tokens", 0) or 0
    return round((usage.input_tokens * pin + cached_write * pin * 1.25 + cached_read * pin * 0.1
                  + usage.output_tokens * pout) / 1e6, 4)


class Claude:
    """Thin wrapper over the Anthropic SDK. Tests replace it with a fake that has the same three methods."""

    def __init__(self, client=None):
        self._client = client

    @property
    def client(self):
        if self._client is None:
            import anthropic
            config.load_env()
            self._client = anthropic.Anthropic()
        return self._client

    # ------------------------------------------------------------------ low level
    def _stream(self, run, stage_name: str, *, system: str, messages: list, tools: list | None = None,
                output_format: dict | None = None, max_tokens: int = 64000, label: str = "",
                overrides: dict | None = None) -> Any:
        # Stage settings from llm-config.yaml; `overrides` are a research provider's own settings (model, effort).
        cfg = {**config.stage(stage_name), **{k: v for k, v in (overrides or {}).items() if v is not None}}
        model = cfg.get("model", "claude-opus-5-5")
        params: dict[str, Any] = dict(
            model=model, max_tokens=cfg.get("max_output_tokens", max_tokens),
            system=[{"type": "text", "text": system}],
            messages=messages,
            thinking={"type": "adaptive"},
            output_config={"effort": cfg.get("effort", "high")},
            cache_control={"type": "ephemeral"},
            betas=[FALLBACK_BETA], fallbacks="default",
        )
        if tools:
            params["tools"] = tools
        if output_format:
            params["output_config"]["format"] = output_format
        client = self.client.with_options(timeout=float(cfg.get("timeout_seconds", 600)),
                                          max_retries=int(cfg.get("retries", 2)))
        t0 = time.monotonic()
        with client.beta.messages.stream(**params) as stream:
            message = stream.get_final_message()
        u = message.usage
        if run is not None:
            run.log("llm", {
                "stage": stage_name, "label": label, "model": message.model, "stop_reason": message.stop_reason,
                "input_tokens": u.input_tokens, "output_tokens": u.output_tokens,
                "cache_read": getattr(u, "cache_read_input_tokens", 0), "cache_write": getattr(u, "cache_creation_input_tokens", 0),
                "cost_usd": _cost(message.model, u), "seconds": round(time.monotonic() - t0, 1),
                "request_id": getattr(message, "_request_id", None),
            })
        if message.stop_reason == "refusal":
            details = getattr(message, "stop_details", None)
            raise LLMRefusal(f"{stage_name}: the model declined ({getattr(details, 'category', None)}): "
                             f"{getattr(details, 'explanation', '')}")
        return message

    # ------------------------------------------------------------------ the three calls stages use
    def text(self, run, stage_name: str, system: str, user: str, *, web_search: int = 0, label: str = "",
             overrides: dict | None = None) -> str:
        """One prompt in, text out. With web_search > 0 the model may search the web up to that many times."""
        messages: list = [{"role": "user", "content": user}]
        tools = [{**WEB_SEARCH_TOOL, "max_uses": web_search}] if web_search else None
        parts: list[str] = []
        for _ in range(MAX_PAUSES):
            message = self._stream(run, stage_name, system=system, messages=messages, tools=tools, label=label,
                                   overrides=overrides)
            parts.append(_text(message))       # a resumed turn returns only its new content: keep every part
            if message.stop_reason != "pause_turn":
                break
            # pause_turn: a long server-tool turn is resumed by sending the paused turn back
            messages.append({"role": "assistant", "content": message.content})
        else:
            raise LLMError(f"{stage_name}: the model was still working after {MAX_PAUSES} paused turns")
        if message.stop_reason == "max_tokens":
            raise LLMError(f"{stage_name}: output hit max_tokens; raise max_output_tokens in llm-config.yaml")
        return "".join(parts)

    def json(self, run, stage_name: str, system: str, user: str, schema: dict, *, label: str = "") -> dict:
        """One prompt in, JSON out, validated against `schema` by the API (structured outputs)."""
        message = self._stream(run, stage_name, system=system, messages=[{"role": "user", "content": user}],
                               output_format={"type": "json_schema", "schema": schema}, label=label)
        if message.stop_reason == "max_tokens":
            raise LLMError(f"{stage_name}: output hit max_tokens; raise max_output_tokens in llm-config.yaml")
        return json.loads(_text(message))

    def turn(self, run, stage_name: str, system: str, messages: list, tools: list, *, label: str = ""):
        """One turn of an agent loop. The caller appends message.content and the tool results."""
        return self._stream(run, stage_name, system=system, messages=messages, tools=tools, label=label)
