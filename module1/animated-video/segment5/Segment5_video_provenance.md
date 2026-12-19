# Provenance: Segment 5, Building the Harness

Module: Foundations and Prompting for Agents. Documents cited: research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | A capable contractor with a building badge, a spending card with a hard daily cap, an approved-vendor list and a sign-off gate, as the picture of a harness | research-brief-gemini | 1 | https://code.claude.com/docs/en/permissions 2026-12-15 |  |  | |
| 1 | A shipment-delay agent may read the carrier system and draft emails but not send them | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 3 | A harness is the code around the model that decides what the agent may touch and when it must stop; it does four jobs (allow-list of tools, step count, time and spend, input and output checks) | research-brief-claude, research-brief-gemini, research-brief-openai | 3 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 4 | A shipment-delay agent may read the carrier API and draft emails but not send them | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 4 | Harnesses gate every tool through allow and deny lists and risk tiers (low, medium or high) based on read-only versus write access, reversibility, permissions and financial impact | research-brief-gemini | 1 | https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/ 2026-12-15 |  |  | |
| 4 | If tools are not restricted the agent might use anything by default, such as web search or file access | research-brief-openai | 1 | 2026-12-15 |  |  | |
| 5 | Harness excerpt: MAX_STEPS, MAX_COST, MAX_SECONDS = 8, 0.50, 120; an ALLOWED set filters the toolset; each call is charged at list price; limits hand the case back | research-brief-claude | 1 | https://platform.claude.com/docs/en/models/overview 2026-12-15 |  |  | |
| 5 | The shipment-delay agent stops at 8 steps or $0.50 per case | research-brief-claude | 1 | 2026-12-15 |  |  | |
| 5 | Set a deadline and a maximum number of function calls, and stop if either limit is reached | research-brief-openai | 1 | 2026-12-15 |  |  | |
| 6 | Claude Sonnet 5.5 list price is $2 per million input tokens and $10 per million output tokens | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/models/overview 2026-12-15 |  | yes | |
| 6 | Illustrative arithmetic: one step of 60,000 input and 2,000 output tokens costs $0.14; four steps $0.56; eight steps $1.12; a turn limit alone does not cap cost | research-brief-claude | 1 | 2026-12-15 |  |  | |
| 6 | A limit is only as good as its unit; turns, tokens and dollars differ | research-brief-claude | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 6 | Teams check cumulative spend inside per-step hooks to abort mid-run | research-brief-gemini | 1 | https://openai.github.io/openai-agents-python/ref/run/ 2026-12-15 |  |  | |
| 7 | A CI triage agent runs in a container, rejects inputs over 20,000 characters, and blocks outputs containing secrets | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 7 | Input guardrails screen for relevance, prompt-injection attempts, length limits and prohibited terms; output guardrails validate schemas, filter personal data and check policy | research-brief-gemini | 1 | https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/ 2026-12-15 |  |  | |
| 7 | Tool content can carry indirect prompt injection | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 8 | Permission rules are enforced by Claude Code, not by the model; instructions in a prompt or CLAUDE.md do not change these rules | research-brief-gemini | 1 | https://code.claude.com/docs/en/permissions 2026-12-15 |  |  | |
| 8 | Kevin Welter, practitioner, September 2026, "Claude Code's Memory is context, not law. A hook is law." (shortened on screen and in narration; exact wording of the brief's quotation) | research-brief-gemini | 1 | https://kevinwelter.com/en/blog/claude-code-hooks 2026-12-15 |  |  | |
| 8 | In OpenAI's Agents SDK, handoffs skip the destination agent's input guardrails by default unless configured otherwise | research-brief-gemini | 1 | https://openai.github.io/openai-agents-python/ref/run/ 2026-12-15 |  |  | |
| 9 | Rules-based checks (input length, regex, tool allowlists, turn caps) add near-zero latency and cost; LLM-based classifiers add extra model calls | research-brief-gemini | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 9 | Anthropic's parallelization pattern recommends running guardrails in a separate model instance | research-brief-gemini | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 9 | OpenAI's practical guide to building agents emphasizes layered defense and says no single guardrail provides sufficient protection alone | research-brief-gemini | 1 | https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/ 2026-12-15 |  |  | |
| 10 | A less constrained scaffold plus grading fixes moved Opus 4.5 on CORE-Bench from 42% to 95% | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  | yes | |
| 10 | Overly tight turn or budget caps prematurely abort valid multi-step work | research-brief-gemini | 1 | https://code.claude.com/docs/en/permissions 2026-12-15 |  |  | |

## Single-source claims

- Scene 1: A capable contractor with a building badge, a spending card with a hard daily cap, an approved-vendor list and a sign-off gate, as the picture of a harness (research-brief-gemini)
- Scene 1: A shipment-delay agent may read the carrier system and draft emails but not send them (research-brief-claude)
- Scene 4: A shipment-delay agent may read the carrier API and draft emails but not send them (research-brief-claude)
- Scene 4: Harnesses gate every tool through allow and deny lists and risk tiers (low, medium or high) based on read-only versus write access, reversibility, permissions and financial impact (research-brief-gemini)
- Scene 4: If tools are not restricted the agent might use anything by default, such as web search or file access (research-brief-openai)
- Scene 5: Harness excerpt: MAX_STEPS, MAX_COST, MAX_SECONDS = 8, 0.50, 120; an ALLOWED set filters the toolset; each call is charged at list price; limits hand the case back (research-brief-claude)
- Scene 5: The shipment-delay agent stops at 8 steps or $0.50 per case (research-brief-claude)
- Scene 5: Set a deadline and a maximum number of function calls, and stop if either limit is reached (research-brief-openai)
- Scene 6: Illustrative arithmetic: one step of 60,000 input and 2,000 output tokens costs $0.14; four steps $0.56; eight steps $1.12; a turn limit alone does not cap cost (research-brief-claude)
- Scene 6: A limit is only as good as its unit; turns, tokens and dollars differ (research-brief-claude)
- Scene 6: Teams check cumulative spend inside per-step hooks to abort mid-run (research-brief-gemini)
- Scene 7: A CI triage agent runs in a container, rejects inputs over 20,000 characters, and blocks outputs containing secrets (research-brief-claude)
- Scene 7: Input guardrails screen for relevance, prompt-injection attempts, length limits and prohibited terms; output guardrails validate schemas, filter personal data and check policy (research-brief-gemini)
- Scene 7: Tool content can carry indirect prompt injection (research-brief-claude)
- Scene 8: Permission rules are enforced by Claude Code, not by the model; instructions in a prompt or CLAUDE.md do not change these rules (research-brief-gemini)
- Scene 8: Kevin Welter, practitioner, September 2026, "Claude Code's Memory is context, not law. A hook is law." (shortened on screen and in narration; exact wording of the brief's quotation) (research-brief-gemini)
- Scene 8: In OpenAI's Agents SDK, handoffs skip the destination agent's input guardrails by default unless configured otherwise (research-brief-gemini)
- Scene 9: Rules-based checks (input length, regex, tool allowlists, turn caps) add near-zero latency and cost; LLM-based classifiers add extra model calls (research-brief-gemini)
- Scene 9: Anthropic's parallelization pattern recommends running guardrails in a separate model instance (research-brief-gemini)
- Scene 9: OpenAI's practical guide to building agents emphasizes layered defense and says no single guardrail provides sufficient protection alone (research-brief-gemini)
- Scene 10: A less constrained scaffold plus grading fixes moved Opus 4.5 on CORE-Bench from 42% to 95% (research-brief-claude)
- Scene 10: Overly tight turn or budget caps prematurely abort valid multi-step work (research-brief-gemini)

## Contradictions and the side taken

None.

## MONITOR flags

- Scene 6: Claude Sonnet 5.5 list price is $2 per million input tokens and $10 per million output tokens
- Scene 10: A less constrained scaffold plus grading fixes moved Opus 4.5 on CORE-Bench from 42% to 95%

## Topic and learning outcomes

- Topic: A simple harness: the tools the agent may use; limits on steps, time and cost; checks on inputs and outputs
- Learning outcome: Wrap an agent in a simple harness with step and cost limits and checks on inputs and outputs (supported by all three briefs; the cost cap is custom code)
