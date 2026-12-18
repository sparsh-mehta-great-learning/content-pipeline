# Provenance: Segment 1, The Agent Loop

Module: Foundations and Prompting for Agents. Documents cited: module-inputs, research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | Illustrative case of a fluent answer with an invented clause (the clause number and the one
hundred and fifty dollar limit are made up for the case)
 | research-brief-claude, research-brief-gemini, research-brief-openai | 3 | https://openai.com/index/why-language-models-hallucinate/ 2026-12-15 |  |  | |
| 3 | The module has six outcomes, the last being a test set of at least twenty cases run before
adding features
 | module-inputs | 1 | not cited in the document |  |  | |
| 4 | Anthropic separates workflows (predefined code paths) from agents (the model directs its own
tool use); chat is one prompt and one answer
 | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 4 | Support example (apology email as chat, ticket routing as a fixed workflow, refund request as an
agent) and engineering contrast (CI diff summary as a fixed workflow, fixing a failing test as
an agent)
 | research-brief-gemini | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 4 | Software developer Simon Willison wrote in September 2025 "An LLM agent runs tools in a loop to
achieve a goal."
 | research-brief-gemini | 1 | https://simonwillison.net/2025/Sep/18/agents/ 2026-12-15 |  |  | |
| 4 | Memory is part of the definition of an agent in the course outcomes; the Claude brief lists
memory as an augmentation of the model, not a strict part of the definition
 | research-brief-claude, research-brief-gemini, research-brief-openai | 3 | not cited in the document | Claude brief, scope note, "Present memory as an augmentation of the model, not a strict part of
the definition of an agent."
 |  | |
| 5 | Kalai, Nachum and co-authors (OpenAI and Georgia Tech), "Why Language Models Hallucinate", 4
September 2025
 | research-brief-claude, research-brief-gemini | 2 | https://arxiv.org/pdf/2509.04664v1 2025-09-04 |  |  | |
| 5 | If 20% of birthday facts appear exactly once in pretraining data, base models are expected to
hallucinate on at least 20% of birthday facts
 | research-brief-claude | 1 | https://arxiv.org/pdf/2509.04664v1 2025-09-04 |  |  | |
| 5 | Accuracy-only evaluations score "I don't know" the same as a wrong answer, rewarding confident
guessing
 | research-brief-claude, research-brief-gemini | 2 | https://openai.com/index/why-language-models-hallucinate/ 2026-12-15 |  |  | |
| 5 | OpenAI states hallucinations are not inevitable "because language models can abstain when
uncertain"
 | research-brief-claude | 1 | https://openai.com/index/why-language-models-hallucinate/ 2026-12-15 |  |  | |
| 5 | During execution the agent needs "ground truth" from the environment at each step, such as tool
results or code output
 | research-brief-claude | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 6 | Agentic systems trade latency and cost for better task performance; agents add higher costs and
the potential for compounding errors; optimising single calls with retrieval and in-context
examples is usually enough
 | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 6 | Single-turn prompts cost fractions of a cent and run in seconds; fixed workflows give
predictability, bounded latency and controlled token spend at the cost of upkeep
 | research-brief-gemini | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 6 | Wrapping a plain workflow in an agent loop adds latency, unpredictability and token burn without
improving accuracy
 | research-brief-gemini | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 7 | The model proposes an action, surrounding code carries it out, and the result goes back into the
model's context; the model never runs code itself
 | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 7 | Surrounding code maintains a messages list, sends it with the tool catalogue on each call, runs
the requested tool and appends the result; the underlying model APIs are stateless
 | research-brief-gemini, research-brief-openai | 2 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 7 | Remote analyst and office clerk picture for the loop | research-brief-gemini | 1 | not cited in the document |  |  | |
| 8 | Order 8812 inventory triage example (get_order, SKU-42 backordered, get_supplier_eta, 48-hour
customs delay, root-cause note); the brief frames it as an example to picture
 | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview 2026-12-15 |  |  | |
| 8 | The tool-calling flow is request with tools, tool call from the model, run the tool, send the
output back, final response or more calls; the loop ends when the model replies without a tool
call
 | research-brief-openai, research-brief-claude | 2 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 9 | Loop pattern follows Anthropic's tool-call handling (stop_reason of tool_use, tool_result blocks
with is_error, repeat while the model asks for tools)
 | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 9 | Code excerpt uses the model ID claude-sonnet-5-5, a step limit of 10 and max_tokens 2048 | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/models/overview 2026-12-15 |  | yes | |
| 9 | Analyst SQL agent reads a missing-column error, calls a schema tool and reruns the corrected
query
 | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 9 | Anthropic suggests starting with LLM APIs directly because frameworks "can obscure the
underlying prompts and responses"; SDK loops such as OpenAI's Runner give turn limits, tracing
and guardrails
 | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 10 | ReAct, Yao et al., Princeton and Google Research, ICLR 2023 | research-brief-claude, research-brief-gemini | 2 | https://arxiv.org/html/2210.03629v3 2026-12-15 |  |  | |
| 10 | On HotpotQA, hallucination was 56% of failures for reasoning alone and 0% for ReAct; reasoning
errors including repeated steps 16% against 47%; empty or unhelpful search results none against
23%
 | research-brief-gemini | 1 | https://arxiv.org/pdf/2210.03629 2026-12-15 |  |  | |
| 11 | Recap of the claims made in the earlier scenes of this segment | research-brief-claude, research-brief-gemini, research-brief-openai | 3 | not cited in the document |  |  | |

## Single-source claims

- Scene 3: The module has six outcomes, the last being a test set of at least twenty cases run before
adding features
 (module-inputs)
- Scene 4: Support example (apology email as chat, ticket routing as a fixed workflow, refund request as an
agent) and engineering contrast (CI diff summary as a fixed workflow, fixing a failing test as
an agent)
 (research-brief-gemini)
- Scene 4: Software developer Simon Willison wrote in September 2025 "An LLM agent runs tools in a loop to
achieve a goal."
 (research-brief-gemini)
- Scene 5: If 20% of birthday facts appear exactly once in pretraining data, base models are expected to
hallucinate on at least 20% of birthday facts
 (research-brief-claude)
- Scene 5: OpenAI states hallucinations are not inevitable "because language models can abstain when
uncertain"
 (research-brief-claude)
- Scene 5: During execution the agent needs "ground truth" from the environment at each step, such as tool
results or code output
 (research-brief-claude)
- Scene 6: Single-turn prompts cost fractions of a cent and run in seconds; fixed workflows give
predictability, bounded latency and controlled token spend at the cost of upkeep
 (research-brief-gemini)
- Scene 6: Wrapping a plain workflow in an agent loop adds latency, unpredictability and token burn without
improving accuracy
 (research-brief-gemini)
- Scene 7: Remote analyst and office clerk picture for the loop (research-brief-gemini)
- Scene 8: Order 8812 inventory triage example (get_order, SKU-42 backordered, get_supplier_eta, 48-hour
customs delay, root-cause note); the brief frames it as an example to picture
 (research-brief-gemini)
- Scene 10: On HotpotQA, hallucination was 56% of failures for reasoning alone and 0% for ReAct; reasoning
errors including repeated steps 16% against 47%; empty or unhelpful search results none against
23%
 (research-brief-gemini)

## Contradictions and the side taken

- Scene 4: Memory is part of the definition of an agent in the course outcomes; the Claude brief lists
memory as an augmentation of the model, not a strict part of the definition
. Contradiction: Claude brief, scope note, "Present memory as an augmentation of the model, not a strict part of
the definition of an agent."
. Side taken: narration states memory as what the agent carries (the record so far), matching the course
outcome and the other two briefs
.

## MONITOR flags

- Scene 9: Code excerpt uses the model ID claude-sonnet-5-5, a step limit of 10 and max_tokens 2048

## Topic and learning outcomes

- Topic: The agent loop in code: reason; call a tool; read the result; decide the next step; stop
- Learning outcome: Explain to a colleague why a fluent AI answer can still be wrong (supported by all three briefs)

- Learning outcome: Explain what an agent is, tell a one-off prompt from a fixed workflow and from delegated work,
and label each a task or a goal (supported; memory treated as an augmentation of the model in
the Claude brief)

- Learning outcome: Trace one run of the agent loop in code: reason, call a tool, read the result, decide the next
step, stop (supported by all three briefs)

