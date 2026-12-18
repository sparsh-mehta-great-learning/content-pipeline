# Provenance: Segment 8, Prompts as Code

Module: Foundations and Prompting for Agents. Documents cited: prompt-template-seed, research-brief-claude, research-brief-gemini.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | Stuffing every edge case into a sprawling system prompt causes whack-a-mole regressions, where fixing one edge case quietly breaks another | research-brief-gemini | 1 | https://hamel.dev/blog/posts/evals/index.html 2026-12-15 |  |  | |
| 1 | An unversioned prompt edited in place makes regressions impossible to trace | research-brief-claude | 1 | https://developers.openai.com/api/docs/guides/prompt-engineering 2026-12-15 |  |  | |
| 1 | The operations lead and her shipment agent are an illustrative case to picture, not a reported event | prompt-template-seed | 1 | not cited in the document |  |  | |
| 3 | A task is a bounded piece of work with a known output; a goal is an outcome where the route is open and needs a stopping condition and a hand-back trigger (finance examples) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 4 | One question sorts the work: could we write the steps ourselves, and would we want the AI to follow them; marketing email rewrite and operations courier review as examples | prompt-template-seed | 1 | not cited in the document |  |  | |
| 4 | A one-off prompt is usually a task, and long-running delegated work toward an outcome is usually a goal | research-brief-claude | 1 | not cited in the document |  |  | |
| 5 | Every prompt has three blocks in this order (goal or task, context, success criteria); success criteria are five to seven yes-or-no lines; models respond best to clear, direct instructions and to the reason behind each instruction | prompt-template-seed | 1 | not cited in the document |  |  | |
| 5 | The shipment agent prompt (500 most recent shipments, vendor review) is built from the operations goal example | prompt-template-seed | 1 | not cited in the document |  |  | |
| 6 | When you write a task, state the output and leave nothing to inference; current models follow instructions literally; for a goal a general instruction usually beats a hand-written step-by-step plan | prompt-template-seed | 1 | not cited in the document |  |  | |
| 6 | TCR is the shorthand for task-oriented work and GCS for true goal-oriented agentic work (letters not expanded) | research-brief-claude, research-brief-gemini | 2 | not cited in the document |  |  | |
| 7 | Process the 500 most recent shipments, then stop and report how many remain (operations goal example); stop and ask before recommending a cut of more than 30% to any single campaign (marketing goal example) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 7 | Reversible, local actions can run to completion; hard-to-undo, shared or visible actions wait for confirmation; restate the stopping condition as a check | prompt-template-seed | 1 | not cited in the document |  |  | |
| 7 | When a prompt carries more than five to seven hard constraints, split it into two prompts (first reasons in free text, second applies format and carries actions) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 8 | prompts/support_agent.md at v3 adds "hand back any legal threat", and the changelog line records why two eval cases failed (adapted to the shipment agent) | research-brief-claude | 1 | not cited in the document |  |  | |
| 8 | HR benefits-policy agent in prompts/benefits_agent_v2.md; HR lead adds a clarifying rule and two contrast examples in v2.1, logs the ticket in the commit message, reruns the policy test cases (illustrative case) | research-brief-gemini | 1 | https://developers.openai.com/api/docs/guides/prompting 2026-12-15 |  |  | |
| 9 | OpenAI's prompting guide - Treat prompts as application code; keep production prompts in code-managed versioned modules with git history, pull-request reviews, release tags, feature flags and automated evals | research-brief-gemini | 1 | https://developers.openai.com/api/docs/guides/prompting 2026-12-15 |  |  | |
| 9 | OpenAI recommends pinning production applications to specific model snapshots; even different snapshots of models within the same family could produce different results | research-brief-claude, research-brief-gemini | 2 | https://developers.openai.com/api/docs/guides/prompt-engineering 2026-12-15 |  |  | |
| 9 | OpenAI hosted prompt objects and the /v1/prompts endpoint shut down on 30 November 2026; the migration guide moves teams to versioned prompts in application code | research-brief-claude | 1 | https://developers.openai.com/api/docs/guides/prompting/migrate-from-prompt-object 2026-12-15 |  | yes | |
| 10 | Goal versus task is a spectrum; a task that requires reading forty files behaves like a goal; a task grows into a goal when the input outruns what you can check by eye or the AI must act on external systems | prompt-template-seed | 1 | not cited in the document |  |  | |

## Single-source claims

- Scene 1: Stuffing every edge case into a sprawling system prompt causes whack-a-mole regressions, where fixing one edge case quietly breaks another (research-brief-gemini)
- Scene 1: An unversioned prompt edited in place makes regressions impossible to trace (research-brief-claude)
- Scene 1: The operations lead and her shipment agent are an illustrative case to picture, not a reported event (prompt-template-seed)
- Scene 3: A task is a bounded piece of work with a known output; a goal is an outcome where the route is open and needs a stopping condition and a hand-back trigger (finance examples) (prompt-template-seed)
- Scene 4: One question sorts the work: could we write the steps ourselves, and would we want the AI to follow them; marketing email rewrite and operations courier review as examples (prompt-template-seed)
- Scene 4: A one-off prompt is usually a task, and long-running delegated work toward an outcome is usually a goal (research-brief-claude)
- Scene 5: Every prompt has three blocks in this order (goal or task, context, success criteria); success criteria are five to seven yes-or-no lines; models respond best to clear, direct instructions and to the reason behind each instruction (prompt-template-seed)
- Scene 5: The shipment agent prompt (500 most recent shipments, vendor review) is built from the operations goal example (prompt-template-seed)
- Scene 6: When you write a task, state the output and leave nothing to inference; current models follow instructions literally; for a goal a general instruction usually beats a hand-written step-by-step plan (prompt-template-seed)
- Scene 7: Process the 500 most recent shipments, then stop and report how many remain (operations goal example); stop and ask before recommending a cut of more than 30% to any single campaign (marketing goal example) (prompt-template-seed)
- Scene 7: Reversible, local actions can run to completion; hard-to-undo, shared or visible actions wait for confirmation; restate the stopping condition as a check (prompt-template-seed)
- Scene 7: When a prompt carries more than five to seven hard constraints, split it into two prompts (first reasons in free text, second applies format and carries actions) (prompt-template-seed)
- Scene 8: prompts/support_agent.md at v3 adds "hand back any legal threat", and the changelog line records why two eval cases failed (adapted to the shipment agent) (research-brief-claude)
- Scene 8: HR benefits-policy agent in prompts/benefits_agent_v2.md; HR lead adds a clarifying rule and two contrast examples in v2.1, logs the ticket in the commit message, reruns the policy test cases (illustrative case) (research-brief-gemini)
- Scene 9: OpenAI's prompting guide - Treat prompts as application code; keep production prompts in code-managed versioned modules with git history, pull-request reviews, release tags, feature flags and automated evals (research-brief-gemini)
- Scene 9: OpenAI hosted prompt objects and the /v1/prompts endpoint shut down on 30 November 2026; the migration guide moves teams to versioned prompts in application code (research-brief-claude)
- Scene 10: Goal versus task is a spectrum; a task that requires reading forty files behaves like a goal; a task grows into a goal when the input outruns what you can check by eye or the AI must act on external systems (prompt-template-seed)

## Contradictions and the side taken

None.

## MONITOR flags

- Scene 9: OpenAI hosted prompt objects and the /v1/prompts endpoint shut down on 30 November 2026; the migration guide moves teams to versioned prompts in application code

## Topic and learning outcomes

- Topic: Prompt engineering for agents: prompts kept as versioned code, with task and goal, G/T C S, TCR and GCS
- Learning outcome: Explain what an agent is, tell a one-off prompt from a prompt for long-running delegated work or a fixed workflow, and label each a task or a goal (LO2, task and goal taught here; supported by the course prompt template and both vendor briefs)
- Learning outcome: Write a complete G/T C S prompt, add a stopping condition and a hand-back trigger for a goal, keep the system prompt as a versioned file that records why each change was made, and tell TCR from GCS (LO4; the framework terms are stated as practice, the versioning practice is supported by two briefs)
