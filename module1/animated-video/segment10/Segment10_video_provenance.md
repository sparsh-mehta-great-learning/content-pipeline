# Provenance: Segment 10, Effort and Tokens

Module: Foundations and Prompting for Agents. Documents cited: prompt-template-seed, research-brief-claude, research-brief-gemini.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | OpenAI's help center says reasoning tokens are billed as output tokens, so a short visible answer can use more tokens than its displayed text suggests | prompt-template-seed | 1 | https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them |  |  | |
| 1 | Anthropic's list prices charge five times as much for output as for input | prompt-template-seed | 1 | https://platform.claude.com/docs/en/about-claude/pricing |  | yes | |
| 1 | Most of what a reasoning model spends is invisible in the chat window | prompt-template-seed | 1 | not cited in the document |  |  | |
| 3 | Claude's effort setting takes low, medium, high, xhigh or max; OpenAI and Google have the same kind of setting under their own names | research-brief-claude, prompt-template-seed | 2 | https://platform.claude.com/docs/en/build-with-claude/effort 2026-12-15 |  | yes | |
| 3 | Thinking is billed as output | prompt-template-seed | 1 | not cited in the document |  |  | |
| 3 | Token surface has no vendor definition and is stated as practice, as everything that goes into and comes out of a call | research-brief-gemini, research-brief-claude | 2 | not cited in the document |  |  | |
| 4 | In Claude, effort sets how many files the model reads, how many tools it calls and how much it verifies | prompt-template-seed, research-brief-claude | 2 | https://platform.claude.com/docs/en/build-with-claude/effort 2026-12-15 |  | yes | |
| 4 | Effort is "a behavioral signal, not a strict token budget" | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/effort 2026-12-15 |  | yes | |
| 4 | Anthropic's illustrative figure is that high effort generates roughly seven times more tokens than low on the same prompt | prompt-template-seed | 1 | https://claude.com/blog/claude-model-and-effort-level-in-claude-code |  | yes | |
| 4 | Defaults differ between products, and the consumer page says defaults suffice for simple questions and general writing | prompt-template-seed | 1 | not cited in the document |  |  | |
| 5 | A local model at default high effort used 22,276 reasoning tokens to produce 3,223 tokens of visible output for a simple drawing request (Simon Willison, 16 August 2026) | prompt-template-seed | 1 | https://simonwillison.net/2026/Aug/16/qwen-38-27b/ 2026-08-16 |  |  | |
| 5 | Epoch AI found reasoning models emit around 8 times more tokens on average than non-reasoning models, and medium to high effort raised OpenAI's reasoning output 1.6 times | prompt-template-seed | 1 | https://epoch.ai/data-insights/output-length 2025-04-17 |  |  | |
| 6 | Each turn resends the conversation so far; "turn 40 is also re-reading the 39 turns before it" (Claude Code team) | prompt-template-seed | 1 | https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions 2026-08-14 |  |  | |
| 6 | Ten turns in one thread cost roughly 5.5 times ten separate one-turn conversations (one practitioner's worked arithmetic) | prompt-template-seed | 1 | https://www.aicodex.to/articles/claude-session-economics 2026-04-17 |  |  | |
| 6 | Changing model or effort mid-conversation invalidates the prompt cache | prompt-template-seed | 1 | not cited in the document |  |  | |
| 6 | Anthropic calls clearing between tasks "the single most effective lever for both quality and cost" | prompt-template-seed | 1 | https://support.claude.com/en/articles/14552983-models-usage-and-limits-in-claude-code 2026-04-15 |  |  | |
| 7 | Anthropic lists math proofs, competition coding, project planning, detailed document analysis and multistep problems as cases where raising effort helps; OpenAI points high effort at hard debugging and deep planning | prompt-template-seed | 1 | https://developers.openai.com/api/docs/guides/reasoning |  | yes | |
| 7 | Easy prompts gain almost nothing from extra compute (test-time compute study) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 7 | OpenAI's cookbook names extraction, formatting, classification and short rewrites as the jobs for minimal reasoning; Anthropic recommends low effort for simpler tasks such as subagents | prompt-template-seed | 1 | https://platform.claude.com/docs/en/build-with-claude/effort |  |  | |
| 8 | Anthropic's cost guide describes running low effort first and re-running only the failures at high; the pass rate held at about half the cost | prompt-template-seed | 1 | https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence |  | yes | |
| 8 | Anthropic: "Tuning effort is often a better lever than switching models" | research-brief-claude, prompt-template-seed | 2 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model 2026-12-15 |  |  | |
| 8 | Claude Academy says a frontier model at medium or low effort often outperforms an older model at high or maximum effort | prompt-template-seed | 1 | https://academy.claude.com/tutorials/how-to-select-the-right-effort-setting-for-claude-cowork-and-chat |  |  | |
| 9 | Cutting output tokens by half cuts response time by about half; cutting the prompt by half saves only 1 to 5 percent (OpenAI) | prompt-template-seed | 1 | https://developers.openai.com/api/docs/guides/latency-optimization |  | yes | |
| 9 | Anthropic's latency guidance says to specify length in sentences or paragraphs, which models track better than word counts | prompt-template-seed | 1 | https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency |  |  | |
| 9 | Anthropic's list prices charge five times as much for output as for input | prompt-template-seed | 1 | https://platform.claude.com/docs/en/about-claude/pricing |  |  | |
| 9 | A pasted document in an agent surface is re-read on every turn; naming the file by path lets the agent read it once or read only the part it needs | prompt-template-seed | 1 | not cited in the document |  |  | |
| 9 | Each tool definition and each tool result is tokens, so unused web search, research and connectors should be disabled | prompt-template-seed | 1 | not cited in the document |  |  | |
| 10 | o1-style models spent 1,953 percent more tokens than conventional models on "2+3=?", with one example running to 13 separate solutions (Chen et al., arXiv 2412.21187, 2024) | prompt-template-seed | 1 | https://arxiv.org/abs/2412.21187 2024-12-30 |  |  | |
| 10 | On agentic software tasks higher overthinking scores correlated with lower success; picking the less overthought trajectory raised success almost 30 percent and cut compute 43 percent (Cuadron et al., 2025) | prompt-template-seed | 1 | https://arxiv.org/abs/2502.08235 |  |  | |
| 10 | A 2026 Findings of ACL paper found models abandoning correct answers under extended reasoning | prompt-template-seed | 1 | https://arxiv.org/abs/2604.10739 |  |  | |
| 10 | Anthropic's effort page says max adds significant cost for relatively small quality gains; OpenAI says to use extra high only when evals show a clear benefit that justifies the extra latency and cost | prompt-template-seed | 1 | https://platform.claude.com/docs/en/build-with-claude/effort |  |  | |
| 10 | Model selection breaks down when teams run a frontier model at max effort on every trivial step without measuring latency or thinking-token spend | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/effort 2026-12-15 |  |  | |

## Single-source claims

- Scene 1: OpenAI's help center says reasoning tokens are billed as output tokens, so a short visible answer can use more tokens than its displayed text suggests (prompt-template-seed)
- Scene 1: Anthropic's list prices charge five times as much for output as for input (prompt-template-seed)
- Scene 1: Most of what a reasoning model spends is invisible in the chat window (prompt-template-seed)
- Scene 3: Thinking is billed as output (prompt-template-seed)
- Scene 4: Effort is "a behavioral signal, not a strict token budget" (research-brief-claude)
- Scene 4: Anthropic's illustrative figure is that high effort generates roughly seven times more tokens than low on the same prompt (prompt-template-seed)
- Scene 4: Defaults differ between products, and the consumer page says defaults suffice for simple questions and general writing (prompt-template-seed)
- Scene 5: A local model at default high effort used 22,276 reasoning tokens to produce 3,223 tokens of visible output for a simple drawing request (Simon Willison, 16 August 2026) (prompt-template-seed)
- Scene 5: Epoch AI found reasoning models emit around 8 times more tokens on average than non-reasoning models, and medium to high effort raised OpenAI's reasoning output 1.6 times (prompt-template-seed)
- Scene 6: Each turn resends the conversation so far; "turn 40 is also re-reading the 39 turns before it" (Claude Code team) (prompt-template-seed)
- Scene 6: Ten turns in one thread cost roughly 5.5 times ten separate one-turn conversations (one practitioner's worked arithmetic) (prompt-template-seed)
- Scene 6: Changing model or effort mid-conversation invalidates the prompt cache (prompt-template-seed)
- Scene 6: Anthropic calls clearing between tasks "the single most effective lever for both quality and cost" (prompt-template-seed)
- Scene 7: Anthropic lists math proofs, competition coding, project planning, detailed document analysis and multistep problems as cases where raising effort helps; OpenAI points high effort at hard debugging and deep planning (prompt-template-seed)
- Scene 7: Easy prompts gain almost nothing from extra compute (test-time compute study) (prompt-template-seed)
- Scene 7: OpenAI's cookbook names extraction, formatting, classification and short rewrites as the jobs for minimal reasoning; Anthropic recommends low effort for simpler tasks such as subagents (prompt-template-seed)
- Scene 8: Anthropic's cost guide describes running low effort first and re-running only the failures at high; the pass rate held at about half the cost (prompt-template-seed)
- Scene 8: Claude Academy says a frontier model at medium or low effort often outperforms an older model at high or maximum effort (prompt-template-seed)
- Scene 9: Cutting output tokens by half cuts response time by about half; cutting the prompt by half saves only 1 to 5 percent (OpenAI) (prompt-template-seed)
- Scene 9: Anthropic's latency guidance says to specify length in sentences or paragraphs, which models track better than word counts (prompt-template-seed)
- Scene 9: Anthropic's list prices charge five times as much for output as for input (prompt-template-seed)
- Scene 9: A pasted document in an agent surface is re-read on every turn; naming the file by path lets the agent read it once or read only the part it needs (prompt-template-seed)
- Scene 9: Each tool definition and each tool result is tokens, so unused web search, research and connectors should be disabled (prompt-template-seed)
- Scene 10: o1-style models spent 1,953 percent more tokens than conventional models on "2+3=?", with one example running to 13 separate solutions (Chen et al., arXiv 2412.21187, 2024) (prompt-template-seed)
- Scene 10: On agentic software tasks higher overthinking scores correlated with lower success; picking the less overthought trajectory raised success almost 30 percent and cut compute 43 percent (Cuadron et al., 2025) (prompt-template-seed)
- Scene 10: A 2026 Findings of ACL paper found models abandoning correct answers under extended reasoning (prompt-template-seed)
- Scene 10: Anthropic's effort page says max adds significant cost for relatively small quality gains; OpenAI says to use extra high only when evals show a clear benefit that justifies the extra latency and cost (prompt-template-seed)
- Scene 10: Model selection breaks down when teams run a frontier model at max effort on every trivial step without measuring latency or thinking-token spend (research-brief-gemini)

## Contradictions and the side taken

None.

## MONITOR flags

- Scene 1: Anthropic's list prices charge five times as much for output as for input
- Scene 3: Claude's effort setting takes low, medium, high, xhigh or max; OpenAI and Google have the same kind of setting under their own names
- Scene 4: In Claude, effort sets how many files the model reads, how many tools it calls and how much it verifies
- Scene 4: Effort is "a behavioral signal, not a strict token budget"
- Scene 4: Anthropic's illustrative figure is that high effort generates roughly seven times more tokens than low on the same prompt
- Scene 7: Anthropic lists math proofs, competition coding, project planning, detailed document analysis and multistep problems as cases where raising effort helps; OpenAI points high effort at hard debugging and deep planning
- Scene 8: Anthropic's cost guide describes running low effort first and re-running only the failures at high; the pass rate held at about half the cost
- Scene 9: Cutting output tokens by half cuts response time by about half; cutting the prompt by half saves only 1 to 5 percent (OpenAI)

## Topic and learning outcomes

- Topic: Effort level and token surface (from LO7)
- Learning outcome: Pick a model tier, effort level and token surface for a prompt or agent, and justify the choice on accuracy, cost and speed (partly supported: the effort and token evidence is strong, and token surface has no vendor definition, so it is stated as practice)
