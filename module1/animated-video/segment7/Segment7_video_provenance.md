# Provenance: Segment 7, Instructions and Examples

Module: Foundations and Prompting for Agents. Documents cited: prompt-template-seed, research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | A common mistake is a vague or contradictory prompt, which leaves the model to guess | research-brief-openai | 1 | 2026-12-15 |  |  | |
| 1 | Setting a role in the system prompt focuses the model's behavior and tone | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 3 | The system prompt is the standing brief the agent reads on every call: role, rules, tools guidance and stop rules | research-brief-claude | 1 | 2026-12-15 |  |  | |
| 3 | An agent's system prompt is the standing operating manual sent at the start of every turn | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 3 | A system prompt provides high-level instructions: who the agent is, its role, what tools it can use, and any rules or examples | research-brief-openai | 1 | 2026-12-15 |  |  | |
| 4 | A system prompt holds role, rules, tools guidance and stop rules | research-brief-claude | 1 | 2026-12-15 |  |  | |
| 4 | Anthropic's Messages API takes a top-level system parameter alongside messages; OpenAI's Responses API takes a top-level instructions parameter alongside input | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 4 | Wrap instructions, context, examples and inputs in XML tags to prevent misparsing | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 5 | Phrase constraints positively: "Write in plain prose paragraphs" works better than "do not use markdown" | prompt-template-seed | 1 | 2026-12-15 |  |  | |
| 5 | Models generalize from the reason behind an instruction | prompt-template-seed | 1 | 2026-12-15 |  |  | |
| 5 | Anthropic's prompting guide advises explaining the motivation behind rules so the model generalizes accurately | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 6 | Current models follow instructions literally, so "can you suggest changes" gets suggestions, while "change this function" gets changes | prompt-template-seed | 1 | 2026-12-15 |  |  | |
| 7 | Include 3 to 5 examples for best results (Anthropic) | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 7 | A code-review agent's prompt adds three worked review examples, and the eval pass rate is compared before merging (an illustrative case) | research-brief-claude | 1 | 2026-12-15 |  |  | |
| 7 | Examples must be kept up to date; stale examples can mislead the agent | research-brief-openai | 1 | 2026-12-15 |  |  | |
| 7 | Supply diverse examples that cover edge cases | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 8 | Setting a role in the system prompt focuses Claude's behavior and tone; even a single sentence makes a difference | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 8 | A role helps set tone and framing; it does not raise factual accuracy, and in some tests it lowered it | prompt-template-seed | 1 | 2026-12-15 |  |  | |
| 8 | Write clear, direct instructions that pass the colleague test: if a colleague with minimal context would be confused, the model will be too | research-brief-gemini, prompt-template-seed | 2 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 2026-12-15 |  |  | |
| 9 | Cache reads cost a tenth of a fresh input token (about a 90 percent saving) | prompt-template-seed, research-brief-gemini | 2 | https://platform.claude.com/docs/en/about-claude/pricing 2026-12-15 | Gemini brief: cached reads lower input cost by 90% to 97.5%, depending on the Claude tier | yes | |
| 9 | Keeping tool definitions, system prompt and examples unchanged at the front of each request enables prompt caching | research-brief-gemini | 1 | https://platform.claude.com/docs/en/about-claude/pricing 2026-12-15 |  | yes | |
| 9 | Mutating the system prompt or prepending tools mid-conversation invalidates the cache prefix and raises latency and cost | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/troubleshooting-tool-use 2026-12-15 |  |  | |
| 10 | Stuffing every edge case into a sprawling system prompt causes whack-a-mole regressions, where fixing one edge case breaks another | research-brief-gemini | 1 | https://hamel.dev/blog/posts/evals/index.html 2026-12-15 |  |  | |
| 10 | Anthropic: "Not every success criterion or failing eval is best solved by prompt engineering"; latency and cost may be fixed more easily by choosing a different model | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview 2026-12-15 |  |  | |

## Single-source claims

- Scene 1: A common mistake is a vague or contradictory prompt, which leaves the model to guess (research-brief-openai)
- Scene 1: Setting a role in the system prompt focuses the model's behavior and tone (research-brief-claude)
- Scene 3: The system prompt is the standing brief the agent reads on every call: role, rules, tools guidance and stop rules (research-brief-claude)
- Scene 3: An agent's system prompt is the standing operating manual sent at the start of every turn (research-brief-gemini)
- Scene 3: A system prompt provides high-level instructions: who the agent is, its role, what tools it can use, and any rules or examples (research-brief-openai)
- Scene 4: A system prompt holds role, rules, tools guidance and stop rules (research-brief-claude)
- Scene 4: Anthropic's Messages API takes a top-level system parameter alongside messages; OpenAI's Responses API takes a top-level instructions parameter alongside input (research-brief-gemini)
- Scene 4: Wrap instructions, context, examples and inputs in XML tags to prevent misparsing (research-brief-gemini)
- Scene 5: Phrase constraints positively: "Write in plain prose paragraphs" works better than "do not use markdown" (prompt-template-seed)
- Scene 5: Models generalize from the reason behind an instruction (prompt-template-seed)
- Scene 5: Anthropic's prompting guide advises explaining the motivation behind rules so the model generalizes accurately (research-brief-gemini)
- Scene 6: Current models follow instructions literally, so "can you suggest changes" gets suggestions, while "change this function" gets changes (prompt-template-seed)
- Scene 7: A code-review agent's prompt adds three worked review examples, and the eval pass rate is compared before merging (an illustrative case) (research-brief-claude)
- Scene 7: Examples must be kept up to date; stale examples can mislead the agent (research-brief-openai)
- Scene 7: Supply diverse examples that cover edge cases (research-brief-gemini)
- Scene 8: Setting a role in the system prompt focuses Claude's behavior and tone; even a single sentence makes a difference (research-brief-claude)
- Scene 8: A role helps set tone and framing; it does not raise factual accuracy, and in some tests it lowered it (prompt-template-seed)
- Scene 9: Keeping tool definitions, system prompt and examples unchanged at the front of each request enables prompt caching (research-brief-gemini)
- Scene 9: Mutating the system prompt or prepending tools mid-conversation invalidates the cache prefix and raises latency and cost (research-brief-gemini)
- Scene 10: Stuffing every edge case into a sprawling system prompt causes whack-a-mole regressions, where fixing one edge case breaks another (research-brief-gemini)
- Scene 10: Anthropic: "Not every success criterion or failing eval is best solved by prompt engineering"; latency and cost may be fixed more easily by choosing a different model (research-brief-claude)

## Contradictions and the side taken

- Scene 9: Cache reads cost a tenth of a fresh input token (about a 90 percent saving). Contradiction: Gemini brief: cached reads lower input cost by 90% to 97.5%, depending on the Claude tier. Side taken: Used the tenth (ninety percent) figure, which holds at the low end of both readings.

## MONITOR flags

- Scene 9: Cache reads cost a tenth of a fresh input token (about a 90 percent saving)
- Scene 9: Keeping tool definitions, system prompt and examples unchanged at the front of each request enables prompt caching

## Topic and learning outcomes

- Topic: Prompt engineering for agents: system prompts; instructions and examples; prompts kept as versioned code
- Learning outcome: Write a complete G/T C S prompt for their own work, keep an agent's system prompt as a versioned file, and tell TCR from GCS (LO4; this segment covers system prompts, instructions and examples; supported by all three research briefs)
