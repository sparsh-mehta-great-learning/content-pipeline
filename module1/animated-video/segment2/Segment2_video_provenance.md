# Provenance: Segment 2, Defining a Tool

Module: Foundations and Prompting for Agents. Documents cited: research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | Models guess unprovided parameters on ambiguous requests, for example inventing a city for a weather lookup when none was given (moved here to an order lookup) | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview 2026-12-15 |  |  | |
| 1 | Order number shown on screen (ORD- plus six digits) is an invented illustration | research-brief-claude | 1 | not cited in the document |  |  | |
| 3 | A tool definition works like an internal service-desk form: name, when to submit it, mandatory fields (the input schema), a receipt (the tool result) | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 3 | A tool is a name, a plain-language description of when to use it and an input schema in JSON Schema; the model only requests a call and our code decides what the tool can read, do and remember | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 4 | Every API call with tools enabled injects tool names, descriptions and JSON Schema parameter definitions into the model's input | research-brief-gemini | 1 | https://platform.claude.com/docs/en/about-claude/pricing 2026-12-15 |  |  | |
| 4 | Exposing dozens of overlapping tools inflates input token spend on every turn and increases tool-selection confusion | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 4 | The model only requests a call; our code decides what the tool can read, do and remember | research-brief-claude, research-brief-gemini, research-brief-openai | 3 | not cited in the document |  |  | |
| 5 | Anthropic calls detailed descriptions "by far the most important factor in tool performance"; 3 to 4 sentences per tool covering what it does, when to use and not use it, parameter semantics and caveats | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 5 | Service-prefixed namespacing of tool names (github_list_prs, slack_send_message) | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 5 | Tool descriptions deserve "just as much prompt engineering attention as your overall prompts" (Anthropic) | research-brief-claude | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 5 | Description excerpt with a not-for-name-searches boundary: adapted from the crm_lookup_account example, renamed to get_order | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 6 | Schema excerpt adapted from the get_invoice example: required field, format description 'INV- plus 6 digits' renamed to an order format, additionalProperties false, strict true | research-brief-claude | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 6 | A schema-valid call can still be the wrong call: strict mode guarantees shape, not judgement | research-brief-claude, research-brief-gemini | 2 | not cited in the document |  |  | |
| 6 | Enabling strict: true across many complex tools can hit grammar-compilation limits and add first-request latency; Anthropic advises reserving strict mode for critical tools | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 7 | HR example: a lookup_policy(country, topic) tool can read only the policy library, cannot write and keeps no memory | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | Shipment agent may read the carrier data and draft emails but not send them | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | Finance example: a read-only erp_get_invoice tool and a separate write tool erp_flag_discrepancy that logs an exception | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls 2026-12-15 |  |  | |
| 7 | Narrow, read-only tools reduce risk but add calls and latency | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | Read, do, remember framing for each tool is stated as practice (the permissions a tool needs: what data it can access) | research-brief-claude, research-brief-openai | 2 | not cited in the document |  |  | |
| 8 | A technical lead must decide how many tools to expose; dozens of overlapping tools inflate input token spend each turn and increase selection confusion | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 8 | A repository triage agent uses a consolidated github_pr(action, pr_number) tool in place of five overlapping PR tools, lowering selection ambiguity | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 8 | Choose between few broad tools and many narrow ones; narrow read-only tools reduce risk but add calls and latency | research-brief-claude | 1 | not cited in the document |  |  | |
| 9 | For each tool, consider input types, output types, permissions (what data it can access) and failure modes | research-brief-openai | 1 | not cited in the document |  |  | |
| 9 | A tool definition works like a service-desk form: name, when to submit, mandatory fields, receipt, plain-English error | research-brief-gemini | 1 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools 2026-12-15 |  |  | |
| 9 | A tool is a capability handed to the model: a name, a description and an input schema; the spec carries the LO5 elements: inputs, outputs, failure behaviour, read, do and remember | research-brief-claude | 1 | not cited in the document |  |  | |
| 10 | Anthropic reports spending more time on tools than on the overall prompt for its SWE-bench agent; switching to absolute file paths made the model use the tool "flawlessly" | research-brief-claude | 1 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 10 | "Poka-yoke your tools. Change the arguments so that it is harder to make mistakes." (Anthropic) | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/building-effective-agents 2026-12-15 |  |  | |
| 10 | Bar proportions on screen are schematic, drawn to show direction; no share is reported | research-brief-claude | 1 | not cited in the document |  |  | |

## Single-source claims

- Scene 1: Models guess unprovided parameters on ambiguous requests, for example inventing a city for a weather lookup when none was given (moved here to an order lookup) (research-brief-gemini)
- Scene 1: Order number shown on screen (ORD- plus six digits) is an invented illustration (research-brief-claude)
- Scene 3: A tool definition works like an internal service-desk form: name, when to submit it, mandatory fields (the input schema), a receipt (the tool result) (research-brief-gemini)
- Scene 3: A tool is a name, a plain-language description of when to use it and an input schema in JSON Schema; the model only requests a call and our code decides what the tool can read, do and remember (research-brief-claude)
- Scene 4: Every API call with tools enabled injects tool names, descriptions and JSON Schema parameter definitions into the model's input (research-brief-gemini)
- Scene 4: Exposing dozens of overlapping tools inflates input token spend on every turn and increases tool-selection confusion (research-brief-gemini)
- Scene 5: Anthropic calls detailed descriptions "by far the most important factor in tool performance"; 3 to 4 sentences per tool covering what it does, when to use and not use it, parameter semantics and caveats (research-brief-gemini)
- Scene 5: Service-prefixed namespacing of tool names (github_list_prs, slack_send_message) (research-brief-gemini)
- Scene 5: Tool descriptions deserve "just as much prompt engineering attention as your overall prompts" (Anthropic) (research-brief-claude)
- Scene 5: Description excerpt with a not-for-name-searches boundary: adapted from the crm_lookup_account example, renamed to get_order (research-brief-gemini)
- Scene 6: Schema excerpt adapted from the get_invoice example: required field, format description 'INV- plus 6 digits' renamed to an order format, additionalProperties false, strict true (research-brief-claude)
- Scene 6: Enabling strict: true across many complex tools can hit grammar-compilation limits and add first-request latency; Anthropic advises reserving strict mode for critical tools (research-brief-gemini)
- Scene 7: HR example: a lookup_policy(country, topic) tool can read only the policy library, cannot write and keeps no memory (research-brief-claude)
- Scene 7: Shipment agent may read the carrier data and draft emails but not send them (research-brief-claude)
- Scene 7: Finance example: a read-only erp_get_invoice tool and a separate write tool erp_flag_discrepancy that logs an exception (research-brief-gemini)
- Scene 7: Narrow, read-only tools reduce risk but add calls and latency (research-brief-claude)
- Scene 8: A technical lead must decide how many tools to expose; dozens of overlapping tools inflate input token spend each turn and increase selection confusion (research-brief-gemini)
- Scene 8: A repository triage agent uses a consolidated github_pr(action, pr_number) tool in place of five overlapping PR tools, lowering selection ambiguity (research-brief-gemini)
- Scene 8: Choose between few broad tools and many narrow ones; narrow read-only tools reduce risk but add calls and latency (research-brief-claude)
- Scene 9: For each tool, consider input types, output types, permissions (what data it can access) and failure modes (research-brief-openai)
- Scene 9: A tool definition works like a service-desk form: name, when to submit, mandatory fields, receipt, plain-English error (research-brief-gemini)
- Scene 9: A tool is a capability handed to the model: a name, a description and an input schema; the spec carries the LO5 elements: inputs, outputs, failure behaviour, read, do and remember (research-brief-claude)
- Scene 10: Anthropic reports spending more time on tools than on the overall prompt for its SWE-bench agent; switching to absolute file paths made the model use the tool "flawlessly" (research-brief-claude)
- Scene 10: Bar proportions on screen are schematic, drawn to show direction; no share is reported (research-brief-claude)

## Contradictions and the side taken

None.

## MONITOR flags

None.

## Topic and learning outcomes

- Topic: Tools: tool definitions; input schemas
- Learning outcome: Set up a project for a piece of their own work, state what each tool in it can read, do and remember, and specify a tool for the coding agent to build with its inputs, outputs, failure behaviour, and structured output a script can check (partly supported: the read, do, remember card is stated as practice; the tool spec elements are supported by the Claude and OpenAI tool documentation)
