# Provenance: Segment 11, Criteria and Test Sets

Module: Foundations and Prompting for Agents. Documents cited: research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | A shipment-delay agent that reads the carrier API and drafts emails (the running example) | research-brief-claude | 1 | not cited in the document |  |  | |
| 1 | The vibe check, three ad-hoc prompts and a hope that a change helped, as against a repeatable test suite | research-brief-gemini | 1 | https://hamel.dev/blog/posts/evals/index.html 2026-12-15 |  |  | |
| 3 | Anthropic defines an eval as "a test for an AI system: give an AI an input, then apply grading logic to its output to measure success" | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 3 | Anthropic's task is inputs plus success criteria; the order and the three criteria lines are an illustrative case to picture | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 3 | A test set is the fixed cases an agent runs against; the floor of twenty or more cases | research-brief-openai, research-brief-gemini | 2 | not cited in the document |  |  | |
| 4 | The weak list "The report is accurate, well-cited and professionally formatted" and its five-line rewrite (source file and cell, two decimal places, no figure outside Q3 changed, urgent items first, one table in the review folder) stated as practice | research-brief-claude | 1 | not cited in the document |  |  | |
| 4 | The finance team and the quarterly report are an illustrative case to picture | research-brief-claude | 1 | not cited in the document |  |  | |
| 5 | The rules for a criteria line (one requirement, yes or no, check by looking, counting or searching, under a minute, five to seven lines, two prompts when the list keeps growing), stated as practice | research-brief-claude | 1 | not cited in the document |  |  | |
| 6 | Name the mistakes to rule out; cover both halves of an edit; restate the stopping condition as a check, stated as practice | research-brief-claude | 1 | not cited in the document |  |  | |
| 6 | The shipment agent stops at eight steps or fifty cents per case | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | Add a closing line asking the agent to check its answer against these criteria (paraphrase of "Before you finish, verify your answer against these criteria"); treat the self-check as a first pass; never let the session that produced the work grade it; a person reviews anything that moves money, changes policy or sends a message | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | The supplier payment is an illustrative case to picture | research-brief-claude | 1 | not cited in the document |  |  | |
| 8 | Anthropic says 20-50 simple tasks drawn from real failures is a great start (paraphrased on screen and in narration as enough to start), because early changes have large effect sizes | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 8 | Anthropic recommends eval-driven development, building evals before agents can fulfill them | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 8 | The floor of twenty cases before the first feature is stated as practice, with Anthropic named for the 20-50 range | research-brief-claude, research-brief-openai, research-brief-gemini | 3 | not cited in the document |  |  | |
| 8 | Hamel Husain's guide of 1 September 2026 says repeatable suites often grow to 100+ cases | research-brief-gemini | 1 | https://hamel.dev/blog/posts/evals-faq/how-many-examples-do-i-need-for-an-eval.html 2026-12-15 |  |  | |
| 9 | 25 SQL questions with known answers, graded by exact match; a failure traced to a missing table description is fixed by adding context | research-brief-claude | 1 | not cited in the document |  |  | |
| 9 | A test set of 20+ sample inputs covering normal and edge cases | research-brief-openai | 1 | not cited in the document |  |  | |
| 9 | A good task is one where "two domain experts would independently reach the same pass/fail verdict" | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 9 | Order 8812, the customs hold and the port closure are an illustrative case to picture | research-brief-claude | 1 | not cited in the document |  |  | |
| 10 | Anthropic observes that teams procrastinate, thinking they need hundreds of tasks, and that evals become much harder to reverse-engineer after launch | research-brief-gemini | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 10 | Hamel Husain, "Start with error analysis, not infrastructure." | research-brief-gemini | 1 | https://hamel.dev/blog/posts/evals-faq/ 2026-12-15 |  |  | |
| 10 | The first five cases from real failures before the next feature is stated as practice | research-brief-claude | 1 | not cited in the document |  |  | |
| 11 | Recap of the points taught in this segment, with the cases and criteria as stated earlier | research-brief-claude | 1 | not cited in the document |  |  | |

## Single-source claims

- Scene 1: A shipment-delay agent that reads the carrier API and drafts emails (the running example) (research-brief-claude)
- Scene 1: The vibe check, three ad-hoc prompts and a hope that a change helped, as against a repeatable test suite (research-brief-gemini)
- Scene 3: Anthropic's task is inputs plus success criteria; the order and the three criteria lines are an illustrative case to picture (research-brief-claude)
- Scene 4: The weak list "The report is accurate, well-cited and professionally formatted" and its five-line rewrite (source file and cell, two decimal places, no figure outside Q3 changed, urgent items first, one table in the review folder) stated as practice (research-brief-claude)
- Scene 4: The finance team and the quarterly report are an illustrative case to picture (research-brief-claude)
- Scene 5: The rules for a criteria line (one requirement, yes or no, check by looking, counting or searching, under a minute, five to seven lines, two prompts when the list keeps growing), stated as practice (research-brief-claude)
- Scene 6: Name the mistakes to rule out; cover both halves of an edit; restate the stopping condition as a check, stated as practice (research-brief-claude)
- Scene 6: The shipment agent stops at eight steps or fifty cents per case (research-brief-claude)
- Scene 7: Add a closing line asking the agent to check its answer against these criteria (paraphrase of "Before you finish, verify your answer against these criteria"); treat the self-check as a first pass; never let the session that produced the work grade it; a person reviews anything that moves money, changes policy or sends a message (research-brief-claude)
- Scene 7: The supplier payment is an illustrative case to picture (research-brief-claude)
- Scene 8: Anthropic recommends eval-driven development, building evals before agents can fulfill them (research-brief-claude)
- Scene 8: Hamel Husain's guide of 1 September 2026 says repeatable suites often grow to 100+ cases (research-brief-gemini)
- Scene 9: 25 SQL questions with known answers, graded by exact match; a failure traced to a missing table description is fixed by adding context (research-brief-claude)
- Scene 9: A test set of 20+ sample inputs covering normal and edge cases (research-brief-openai)
- Scene 9: A good task is one where "two domain experts would independently reach the same pass/fail verdict" (research-brief-claude)
- Scene 9: Order 8812, the customs hold and the port closure are an illustrative case to picture (research-brief-claude)
- Scene 10: Anthropic observes that teams procrastinate, thinking they need hundreds of tasks, and that evals become much harder to reverse-engineer after launch (research-brief-gemini)
- Scene 10: Hamel Husain, "Start with error analysis, not infrastructure." (research-brief-gemini)
- Scene 10: The first five cases from real failures before the next feature is stated as practice (research-brief-claude)
- Scene 11: Recap of the points taught in this segment, with the cases and criteria as stated earlier (research-brief-claude)

## Contradictions and the side taken

None.

## MONITOR flags

None.

## Topic and learning outcomes

- Topic: Evals and guardrails for this week: a first test set before features, with success criteria
- Learning outcome: Write a short, concrete success criteria list to check an output in a few minutes, and a test set of at least 20 cases before adding features (supported by all three briefs; the few-minutes timing is a practice, not a measured figure)
