# Provenance: Segment 9, Tiers and Prices

Module: Foundations and Prompting for Agents. Documents cited: prompt-template-seed, research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | Sending a frontier model at maximum effort to sort emails into billing or shipping is like paying a senior trial attorney $800 an hour to sort office mail; up to 80 times more per token | research-brief-gemini | 1 | https://platform.claude.com/docs/en/about-claude/pricing 2026-12-15 |  |  | |
| 1 | The ten thousand tickets a month is an illustrative workload to picture, not a reported case | research-brief-gemini | 1 | not cited in the document |  |  | |
| 3 | Choosing a model balances accuracy (capability), cost and latency (speed); providers offer tiers from large models for hardest tasks to smaller ones | research-brief-openai, research-brief-claude | 2 | https://platform.claude.com/docs/en/models/overview 2026-12-15 |  |  | |
| 3 | Learn the tiers (small, middle, top, frontier) rather than the names | prompt-template-seed | 1 | not cited in the document |  |  | |
| 3 | Input tokens and output tokens are billed at separate rates, per million tokens | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/about-claude/pricing 2026-12-15 |  |  | |
| 4 | Claude Fable 5.2 $8 input / $40 output per million tokens, moderate speed, demanding reasoning and long-horizon agentic work | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/models/overview 2026-12-15 | The OpenAI brief lists Fable at about $10 / $50, Opus about $5 / $25, Sonnet about $3 / $15 and Haiku about $1 / $5 per million tokens. | yes | |
| 4 | Claude Opus 5.5 $4 / $20 (long-running agentic coding and knowledge work), Claude Sonnet 5.5 $2 / $10 ("best combination of speed and intelligence", fast), Claude Haiku 5.5 from $0.10 / $0.50 (fastest) | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/models/overview 2026-12-15 |  | yes | |
| 4 | OpenAI and Google sell the same four-step tier shape under other names (GPT-6.3 Astra to GPT-6 Luna; Gemini 4 Carbon to Gemini Flash) | research-brief-claude, research-brief-gemini | 2 | https://developers.openai.com/api/docs/pricing 2026-12-15 |  |  | |
| 4 | Expect the names to change; learn the tiers (small, middle, top, frontier) rather than the names | prompt-template-seed | 1 | not cited in the document |  |  | |
| 5 | Output tokens on the top tier cost 80 times those of the bottom tier at both vendors ($40 against $0.50) | research-brief-claude | 1 | https://platform.claude.com/docs/en/models/overview 2026-12-15 |  | yes | |
| 5 | Thinking tokens are billed at the output rate, 5 times the input rate across every major tier; input $8 against $0.10 is also 80 times | research-brief-gemini, research-brief-claude | 2 | https://platform.claude.com/docs/en/about-claude/pricing 2026-12-15 |  | yes | |
| 6 | 10,000 tickets a month at 1,500 input and 400 output tokens each (15M in, 4M out); small tier $1.50 + $2.00 = $3.50, Opus $60 + $80 = $140, frontier $120 + $160 = $280; an 80-fold difference before retries or thinking tokens | research-brief-gemini | 1 | https://platform.claude.com/docs/en/about-claude/pricing 2026-12-15 |  | yes | |
| 7 | Compare models on cost per completed task, not cost per token; a cheap model that needs three runs and a human repair costs more than an expensive model that gets it right once | prompt-template-seed | 1 | not cited in the document |  |  | |
| 7 | A cheap model that retries five times or fails tool calls can cost more than a mid-tier model that finishes cleanly on turn one (OpenAI's practical guide to building agents) | research-brief-gemini | 1 | https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/ 2026-12-15 |  |  | |
| 7 | OpenAI's token help page says a lower price per million tokens does not necessarily produce a lower total cost; Anthropic's cost guide says to compare per completed task | prompt-template-seed | 1 | not cited in the document |  |  | |
| 8 | Anthropic describes an efficiency-first path, start with Claude Haiku 5.5, test, and "Upgrade only if necessary" | research-brief-claude | 1 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model 2026-12-15 |  |  | |
| 8 | OpenAI's pragmatic sequence is to set up evals, hit the accuracy target with the strongest model first, then replace larger models with smaller ones step by step wherever evals continue to pass | research-brief-gemini | 1 | https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/ 2026-12-15 |  |  | |
| 8 | Tasks start in the middle tier and goals start at the top, because a task's failure costs one glance and a goal's failure may surface only after an hour of agent time | prompt-template-seed | 1 | not cited in the document |  |  | |
| 9 | An overnight job extracting structured fields from 50,000 archived PDFs runs on a small-tier model on asynchronous batch pricing (halving standard rates) and escalates only schema-check failures to a stronger tier | research-brief-gemini | 1 | https://platform.claude.com/docs/en/about-claude/pricing 2026-12-15 |  | yes | |
| 9 | Routing easy questions to smaller models and hard ones to capable models is a documented workflow pattern | research-brief-claude | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 9 | FrugalGPT matched GPT-4 accuracy with up to 98 percent lower cost by sending queries to cheaper models first and escalating on low confidence | prompt-template-seed | 1 | https://arxiv.org/abs/2305.05176 |  |  | |
| 10 | In the field experiment on 758 BCG knowledge workers, AI raised quality and speed on tasks inside the model's competence and made participants 19 percent less likely to produce a correct answer on a task designed to sit just outside it | prompt-template-seed | 1 | https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4573321 2023 |  |  | |
| 10 | A smaller model is enough only when your own eval says so | research-brief-claude | 1 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model 2026-12-15 |  |  | |

## Single-source claims

- Scene 1: Sending a frontier model at maximum effort to sort emails into billing or shipping is like paying a senior trial attorney $800 an hour to sort office mail; up to 80 times more per token (research-brief-gemini)
- Scene 1: The ten thousand tickets a month is an illustrative workload to picture, not a reported case (research-brief-gemini)
- Scene 3: Learn the tiers (small, middle, top, frontier) rather than the names (prompt-template-seed)
- Scene 4: Expect the names to change; learn the tiers (small, middle, top, frontier) rather than the names (prompt-template-seed)
- Scene 5: Output tokens on the top tier cost 80 times those of the bottom tier at both vendors ($40 against $0.50) (research-brief-claude)
- Scene 6: 10,000 tickets a month at 1,500 input and 400 output tokens each (15M in, 4M out); small tier $1.50 + $2.00 = $3.50, Opus $60 + $80 = $140, frontier $120 + $160 = $280; an 80-fold difference before retries or thinking tokens (research-brief-gemini)
- Scene 7: Compare models on cost per completed task, not cost per token; a cheap model that needs three runs and a human repair costs more than an expensive model that gets it right once (prompt-template-seed)
- Scene 7: A cheap model that retries five times or fails tool calls can cost more than a mid-tier model that finishes cleanly on turn one (OpenAI's practical guide to building agents) (research-brief-gemini)
- Scene 7: OpenAI's token help page says a lower price per million tokens does not necessarily produce a lower total cost; Anthropic's cost guide says to compare per completed task (prompt-template-seed)
- Scene 8: Anthropic describes an efficiency-first path, start with Claude Haiku 5.5, test, and "Upgrade only if necessary" (research-brief-claude)
- Scene 8: OpenAI's pragmatic sequence is to set up evals, hit the accuracy target with the strongest model first, then replace larger models with smaller ones step by step wherever evals continue to pass (research-brief-gemini)
- Scene 8: Tasks start in the middle tier and goals start at the top, because a task's failure costs one glance and a goal's failure may surface only after an hour of agent time (prompt-template-seed)
- Scene 9: An overnight job extracting structured fields from 50,000 archived PDFs runs on a small-tier model on asynchronous batch pricing (halving standard rates) and escalates only schema-check failures to a stronger tier (research-brief-gemini)
- Scene 9: Routing easy questions to smaller models and hard ones to capable models is a documented workflow pattern (research-brief-claude)
- Scene 9: FrugalGPT matched GPT-4 accuracy with up to 98 percent lower cost by sending queries to cheaper models first and escalating on low confidence (prompt-template-seed)
- Scene 10: In the field experiment on 758 BCG knowledge workers, AI raised quality and speed on tasks inside the model's competence and made participants 19 percent less likely to produce a correct answer on a task designed to sit just outside it (prompt-template-seed)
- Scene 10: A smaller model is enough only when your own eval says so (research-brief-claude)

## Contradictions and the side taken

- Scene 4: Claude Fable 5.2 $8 input / $40 output per million tokens, moderate speed, demanding reasoning and long-horizon agentic work. Contradiction: The OpenAI brief lists Fable at about $10 / $50, Opus about $5 / $25, Sonnet about $3 / $15 and Haiku about $1 / $5 per million tokens.. Side taken: Used the Claude and Gemini briefs, which both cite the vendor's pricing page with the same figures; the OpenAI brief gives approximate values and mixes per-thousand and per-million units..

## MONITOR flags

- Scene 4: Claude Fable 5.2 $8 input / $40 output per million tokens, moderate speed, demanding reasoning and long-horizon agentic work
- Scene 4: Claude Opus 5.5 $4 / $20 (long-running agentic coding and knowledge work), Claude Sonnet 5.5 $2 / $10 ("best combination of speed and intelligence", fast), Claude Haiku 5.5 from $0.10 / $0.50 (fastest)
- Scene 5: Output tokens on the top tier cost 80 times those of the bottom tier at both vendors ($40 against $0.50)
- Scene 5: Thinking tokens are billed at the output rate, 5 times the input rate across every major tier; input $8 against $0.10 is also 80 times
- Scene 6: 10,000 tickets a month at 1,500 input and 400 output tokens each (15M in, 4M out); small tier $1.50 + $2.00 = $3.50, Opus $60 + $80 = $140, frontier $120 + $160 = $280; an 80-fold difference before retries or thinking tokens
- Scene 9: An overnight job extracting structured fields from 50,000 archived PDFs runs on a small-tier model on asynchronous batch pricing (halving standard rates) and escalates only schema-check failures to a stronger tier

## Topic and learning outcomes

- Topic: Choosing models: capability, cost and speed; when a smaller model is enough
- Learning outcome: Pick a model tier, effort level and token surface for a prompt or agent, and justify the choice on accuracy, cost and speed (this segment covers the tier and the price; supported by all three briefs)
