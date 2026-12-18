# Provenance: Segment 6, Knowing When to Stop

Module: Foundations and Prompting for Agents. Documents cited: prompt-template-seed, research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | Delegating to a junior analyst means defining what finished looks like, a limit before stopping if stuck, and red lines where the analyst pauses and escalates | research-brief-gemini | 1 | not cited in the document |  |  | |
| 1 | A goal prompt needs a stopping condition and a hand-back trigger; the running example asks for the 500 most recent shipments of a courier's on-time performance | prompt-template-seed | 1 | not cited in the document |  |  | |
| 3 | Every run ends in exactly one of three ways, done, give up or hand back | research-brief-claude, research-brief-gemini, research-brief-openai | 3 | not cited in the document |  |  | |
| 3 | Running example, the shipment agent with 500 shipments and a failed feed (illustrative) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 4 | Done is usually the model ending its turn without requesting a tool; in Anthropic's API the stop reason is no longer tool_use | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 4 | The harness ideally verifies done against an external state check; the finish function checks the answer against criteria before returning done | research-brief-claude, research-brief-gemini | 2 | not cited in the document |  |  | |
| 5 | Give up is a harness limit, such as OpenAI's MaxTurnsExceeded | research-brief-claude | 1 | https://openai.github.io/openai-agents-python/running_agents/ 2026-12-15 |  |  | |
| 5 | Stop if you reach either limit, the model refuses, or the response is incomplete; tell the caller why you stopped | research-brief-openai | 1 | not cited in the document |  |  | |
| 5 | Process the 500 most recent shipments, then stop and report how many remain (the remaining count of 212 is illustrative) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 5 | A clear phrase in the system prompt for give up and a distinct one for hand-off | research-brief-openai | 1 | not cited in the document |  |  | |
| 6 | Hand back is a rule written in the prompt and enforced in code | research-brief-claude | 1 | not cited in the document |  |  | |
| 6 | OpenAI's Agents SDK surfaces pending human approvals in result.interruptions and resumes from the saved state without re-running completed tools | research-brief-gemini | 1 | https://openai.github.io/openai-agents-python/results/ 2026-12-15 |  |  | |
| 6 | A pipeline-repair agent is done when tests pass and hands back if the fix would change a production schema | research-brief-claude | 1 | not cited in the document |  |  | |
| 6 | Finance example, hand back any refund over a set amount | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | The first branch trusts the model's stop signal only after an independent criteria check; give up is the harness rule; hand back is the trigger | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | Stopping splits between the model (semantic completion signals) and the harness (deterministic exit enforcement) | research-brief-gemini | 1 | https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf 2026-12-15 |  |  | |
| 8 | Reversible, local actions can run to completion; actions that are hard to reverse, affect shared systems or are visible to others wait for confirmation | prompt-template-seed | 1 | not cited in the document |  |  | |
| 8 | A low hand-back threshold means more human review time and lower risk; a high threshold means more autonomy and more exposure to compounding errors | research-brief-claude | 1 | not cited in the document |  |  | |
| 9 | A technical lead must tune the autonomy boundary between over-escalation (rubber-stamping, ASI09) and under-escalation (irreversible writes, silent retry loops) | research-brief-gemini | 1 | https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/ 2026-12-15 |  |  | |
| 9 | Early in deployment, require human sign-off on all medium and high risk write tools; once eval pass rates stabilize, low-risk actions can move to automated execution | research-brief-gemini | 1 | not cited in the document |  |  | |
| 9 | Stop conditions break down when teams rely on the model's self-reported confidence, because models can be confidently wrong on ambiguous facts | research-brief-gemini | 1 | not cited in the document |  |  | |
| 10 | Anthropic's example of a flight agent that says "Your flight has been booked" when the real test is whether the reservation exists in the database | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 10 | Anthropic's Claude Opus 5.5 guidance, "Treat a text-only end of turn as a report rather than as proof the task is done." | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5 2026-12-15 |  |  | |

## Single-source claims

- Scene 1: Delegating to a junior analyst means defining what finished looks like, a limit before stopping if stuck, and red lines where the analyst pauses and escalates (research-brief-gemini)
- Scene 1: A goal prompt needs a stopping condition and a hand-back trigger; the running example asks for the 500 most recent shipments of a courier's on-time performance (prompt-template-seed)
- Scene 3: Running example, the shipment agent with 500 shipments and a failed feed (illustrative) (prompt-template-seed)
- Scene 4: Done is usually the model ending its turn without requesting a tool; in Anthropic's API the stop reason is no longer tool_use (research-brief-claude)
- Scene 5: Give up is a harness limit, such as OpenAI's MaxTurnsExceeded (research-brief-claude)
- Scene 5: Stop if you reach either limit, the model refuses, or the response is incomplete; tell the caller why you stopped (research-brief-openai)
- Scene 5: Process the 500 most recent shipments, then stop and report how many remain (the remaining count of 212 is illustrative) (prompt-template-seed)
- Scene 5: A clear phrase in the system prompt for give up and a distinct one for hand-off (research-brief-openai)
- Scene 6: Hand back is a rule written in the prompt and enforced in code (research-brief-claude)
- Scene 6: OpenAI's Agents SDK surfaces pending human approvals in result.interruptions and resumes from the saved state without re-running completed tools (research-brief-gemini)
- Scene 6: A pipeline-repair agent is done when tests pass and hands back if the fix would change a production schema (research-brief-claude)
- Scene 6: Finance example, hand back any refund over a set amount (research-brief-claude)
- Scene 7: The first branch trusts the model's stop signal only after an independent criteria check; give up is the harness rule; hand back is the trigger (research-brief-claude)
- Scene 7: Stopping splits between the model (semantic completion signals) and the harness (deterministic exit enforcement) (research-brief-gemini)
- Scene 8: Reversible, local actions can run to completion; actions that are hard to reverse, affect shared systems or are visible to others wait for confirmation (prompt-template-seed)
- Scene 8: A low hand-back threshold means more human review time and lower risk; a high threshold means more autonomy and more exposure to compounding errors (research-brief-claude)
- Scene 9: A technical lead must tune the autonomy boundary between over-escalation (rubber-stamping, ASI09) and under-escalation (irreversible writes, silent retry loops) (research-brief-gemini)
- Scene 9: Early in deployment, require human sign-off on all medium and high risk write tools; once eval pass rates stabilize, low-risk actions can move to automated execution (research-brief-gemini)
- Scene 9: Stop conditions break down when teams rely on the model's self-reported confidence, because models can be confidently wrong on ambiguous facts (research-brief-gemini)
- Scene 10: Anthropic's Claude Opus 5.5 guidance, "Treat a text-only end of turn as a report rather than as proof the task is done." (research-brief-gemini)

## Contradictions and the side taken

None.

## MONITOR flags

None.

## Topic and learning outcomes

- Topic: Stop conditions: done; give up; hand back to a person
- Learning outcome: Write a complete G/T C S prompt for their own work, adding a stopping condition and/or a hand-back trigger when it is a goal (supported by all three briefs and the prompt template)
- Learning outcome: Wrap an agent in a simple harness with step and cost limits and checks on inputs and outputs (supported by all three briefs)
- Learning outcome: Explain to a colleague why a fluent AI answer can still be wrong (the done-is-a-claim scene links to it)
