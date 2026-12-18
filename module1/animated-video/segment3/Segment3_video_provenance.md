# Provenance: Segment 3, When Tools Fail

Module: Foundations and Prompting for Agents. Documents cited: research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 5 | A run_tests(path) tool returns pass/fail counts and the first failing assertion, not 5,000 log lines | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 5 | Anthropic's tool-writing guide says implementations "should take care to return only high signal information back to agents" | research-brief-claude | 1 | https://www.anthropic.com/research/writing-tools-for-agents 2026-12-15 |  |  | |
| 5 | A repository triage wrapper trims raw git diffs to changed hunks and file paths so bloated payloads do not crowd out working memory; high-signal responses use stable IDs | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 6 | On failure the code must not disguise the failure as an empty success; return an error result with a clear diagnostic so the model can correct its call, try an alternative or report the outage | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 6 | Anthropic advises instructive errors such as "Rate limit exceeded. Retry after 60 seconds." in place of "failed" | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 6 | A wrapper distinguishes 404 Not Found (wrong PR number) from 403 Forbidden (missing access) inside the error message | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 7 | A wrapper returns a normal tool_result on success and a tool_result with is_error true and the diagnostic message on an exception | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 7 | Claude "might then call the tool again", so developers should "limit how many retries your loop allows" | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 7 | The retry cap of two is a practice stated for the order system, with the cap set by the owning team as a cost decision | research-brief-claude, research-brief-gemini | 2 | not cited in the document |  |  | |
| 8 | Tool results can carry attacker-controlled text, so untrusted content stays inside tool_result blocks, not in system prompts | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 8 | When developers place system instructions inside tool_result content, Claude flags the result as prompt injection | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/troubleshooting-tool-use 2026-12-15 |  |  | |
| 8 | The OWASP Top 10 for Agentic Applications for 2026 (published 9 December 2025) warns of poisoned MCP servers and runtime tool dependencies under ASI04, Agentic Supply Chain Vulnerabilities | research-brief-gemini | 1 | https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/ 2026-12-15 |  |  | |
| 9 | Client tools run inside the application and return a tool_result; server tools such as web_search and code_execution run on the provider's hosted infrastructure and can incur separate usage fees on top of tokens | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview 2026-12-15 |  |  | |
| 9 | Hosted server tools accelerate prototyping but carry variable per-call fees and less granular local auditability | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 9 | Leads choose between built-in tools (web search, code execution) and custom tools; each tool has execution cost | research-brief-openai | 1 | not cited in the document |  |  | |
| 10 | AT-AT (arXiv 2610.34679v1, October 2026 preprint) found that jointly optimising tool descriptions and tool-result feedback lifted Telecom test reward from 29.50% to 36.75% (p = 0.0033) | research-brief-gemini | 1 | https://arxiv.org/html/2610.34679v1 2026-12-15 |  | yes | |
| 10 | Editing descriptions alone reached 31.17% (p = 0.4547) while nearly tripling per-simulation cost ($0.2857 versus $0.0986) | research-brief-gemini | 1 | https://arxiv.org/html/2610.34679v1 2026-12-15 |  | yes | |
| 10 | On the Retail benchmark in the same preprint, automated tool edits dipped test reward from 77.00% to 74.67% (p = 0.2313) | research-brief-gemini | 1 | https://arxiv.org/html/2610.34679v1 2026-12-15 |  | yes | |

## Single-source claims

- Scene 5: A run_tests(path) tool returns pass/fail counts and the first failing assertion, not 5,000 log lines (research-brief-claude)
- Scene 5: Anthropic's tool-writing guide says implementations "should take care to return only high signal information back to agents" (research-brief-claude)
- Scene 5: A repository triage wrapper trims raw git diffs to changed hunks and file paths so bloated payloads do not crowd out working memory; high-signal responses use stable IDs (research-brief-gemini)
- Scene 6: On failure the code must not disguise the failure as an empty success; return an error result with a clear diagnostic so the model can correct its call, try an alternative or report the outage (research-brief-gemini)
- Scene 6: Anthropic advises instructive errors such as "Rate limit exceeded. Retry after 60 seconds." in place of "failed" (research-brief-claude)
- Scene 6: A wrapper distinguishes 404 Not Found (wrong PR number) from 403 Forbidden (missing access) inside the error message (research-brief-gemini)
- Scene 7: A wrapper returns a normal tool_result on success and a tool_result with is_error true and the diagnostic message on an exception (research-brief-gemini)
- Scene 7: Claude "might then call the tool again", so developers should "limit how many retries your loop allows" (research-brief-claude)
- Scene 8: Tool results can carry attacker-controlled text, so untrusted content stays inside tool_result blocks, not in system prompts (research-brief-claude)
- Scene 8: When developers place system instructions inside tool_result content, Claude flags the result as prompt injection (research-brief-gemini)
- Scene 8: The OWASP Top 10 for Agentic Applications for 2026 (published 9 December 2025) warns of poisoned MCP servers and runtime tool dependencies under ASI04, Agentic Supply Chain Vulnerabilities (research-brief-gemini)
- Scene 9: Client tools run inside the application and return a tool_result; server tools such as web_search and code_execution run on the provider's hosted infrastructure and can incur separate usage fees on top of tokens (research-brief-gemini)
- Scene 9: Hosted server tools accelerate prototyping but carry variable per-call fees and less granular local auditability (research-brief-gemini)
- Scene 9: Leads choose between built-in tools (web search, code execution) and custom tools; each tool has execution cost (research-brief-openai)
- Scene 10: AT-AT (arXiv 2610.34679v1, October 2026 preprint) found that jointly optimising tool descriptions and tool-result feedback lifted Telecom test reward from 29.50% to 36.75% (p = 0.0033) (research-brief-gemini)
- Scene 10: Editing descriptions alone reached 31.17% (p = 0.4547) while nearly tripling per-simulation cost ($0.2857 versus $0.0986) (research-brief-gemini)
- Scene 10: On the Retail benchmark in the same preprint, automated tool edits dipped test reward from 77.00% to 74.67% (p = 0.2313) (research-brief-gemini)

## Contradictions and the side taken

None.

## MONITOR flags

- Scene 10: AT-AT (arXiv 2610.34679v1, October 2026 preprint) found that jointly optimising tool descriptions and tool-result feedback lifted Telecom test reward from 29.50% to 36.75% (p = 0.0033)
- Scene 10: Editing descriptions alone reached 31.17% (p = 0.4547) while nearly tripling per-simulation cost ($0.2857 versus $0.0986)
- Scene 10: On the Retail benchmark in the same preprint, automated tool edits dipped test reward from 77.00% to 74.67% (p = 0.2313)

## Topic and learning outcomes

- Topic: Tools: tool results; what happens when a tool fails
- Learning outcome: Set up a project for a piece of their own work, state what each tool in it can read, do and remember, and specify a tool for the coding agent to build with its inputs, outputs, failure behaviour, and structured output a script can check (supported by all three briefs; this segment covers tool results and failure behaviour)
