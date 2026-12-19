# Provenance: Segment 4, Answers as Data

Module: Foundations and Prompting for Agents. Documents cited: prompt-template-seed, research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | Free-form prose breaks the deterministic code that receives it; the answer needs a shape a script can check | research-brief-gemini, research-brief-openai | 2 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 1 | A reply can look right and still fail to parse, or carry extra fields (the failure the importer hits) | research-brief-openai | 1 | not cited in the document |  |  | |
| 1 | The overnight triage importer, the three weeks and the friendly note are an illustrative case to picture, not a reported event; category, priority and needs_human come from the triage example | research-brief-claude | 1 | not cited in the document |  |  | |
| 3 | Structured output means the model’s answer arrives as data in a known shape, so a script can check it | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 3 | Structured outputs remove invalid JSON syntax, missing required fields and inconsistent data types (the three faults of a malformed reply) | research-brief-claude, research-brief-gemini, research-brief-openai | 3 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 3 | A schema is usually a typed model (Pydantic) or JSON Schema listing field names, types and required fields | research-brief-gemini, research-brief-openai | 2 | https://aistudio.google.com/docs/structured-output 2026-12-15 |  |  | |
| 4 | Asking for JSON in plain English against enabling structured output is the gap between asking a vendor to email invoice details and requiring a locked web form that refuses to save if the total is typed as words | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 4 | Structured-output APIs compile the schema into a grammar and mask tokens that would violate syntax, required keys or types, so the model is held to the schema while it writes | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 4 | OpenAI docs: structured outputs vs JSON mode, both ensure valid JSON, only Structured Outputs ensure schema adherence; always use Structured Outputs when possible | research-brief-openai | 1 | https://developers.openai.com/api/docs/guides/structured-outputs 2026-12-15 |  |  | |
| 5 | Triage(BaseModel) with category, priority and needs_human; client.messages.parse takes the Pydantic model, sends the schema and validates the response; range check 1 to 4 in code; return nothing on failure, retry once, then hand back | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 5 | Model ID claude-haiku-5-5 in the on-screen code | research-brief-claude | 1 | not cited in the document | research-brief-gemini shows the same pattern with a TriageResult class (category, confidence, needs_human) on claude-opus-5-5 | yes | |
| 5 | Pydantic is a Python library for describing data; the schema is built from the class | research-brief-claude, research-brief-gemini | 2 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 6 | Anthropic lists the failures structured outputs remove: parsing errors from invalid JSON syntax, missing required fields, inconsistent data types | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 6 | The SDK removes unsupported constraints such as minimum, notes them in field descriptions and still validates against the original schema | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 6 | Sales: a lead-qualification step outputs company, budget band and next step, and a script rejects any lead without a next step | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | Native strict modes buy reliable parsing, but we still pay for code that handles refusals and truncated responses, which are not schema-valid | research-brief-claude | 1 | https://developers.openai.com/api/docs/guides/structured-outputs 2026-12-15 |  |  | |
| 7 | OpenAI’s Responses API returns a safety refusal as a separate refusal item, not as schema-matching JSON | research-brief-claude | 1 | https://developers.openai.com/api/docs/guides/structured-outputs 2026-12-15 |  |  | |
| 7 | Edge-case failures (refusals, max_tokens truncation, exhausted retries) are handled explicitly in code | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 7 | Caller retries once, then hands back to a person (the triage function returns nothing on malformed, refused or truncated output) | research-brief-claude | 1 | not cited in the document |  |  | |
| 7 | A priority of seven on a scale of one to four is an illustrative invalid value; the one-to-four range comes from the Triage example | research-brief-claude | 1 | not cited in the document |  |  | |
| 8 | Data: an extraction step turns PDFs into rows matching a schema, and a validator catches out-of-range values the SDK-sent schema could not enforce (supplier PDF case, negative total and wrong-century date are illustrative) | research-brief-claude | 1 | not cited in the document |  |  | |
| 8 | Choose native structured output, tool-based output, or prompt-only JSON; native strict modes buy reliable parsing but not the code for refusals and truncation | research-brief-claude | 1 | https://developers.openai.com/api/docs/guides/structured-outputs 2026-12-15 |  |  | |
| 8 | Data engineering: a log-extraction pipeline requests an incident record schema, validates the returned text against it before inserting rows into a warehouse table, preventing JSON parsing failures | research-brief-gemini | 1 | https://aistudio.google.com/docs/structured-output 2026-12-15 |  |  | |
| 9 | Structured outputs break down when teams equate syntactic validity with factual accuracy: constrained decoding guarantees a total is a number, not that it matches the invoice; a required field the model cannot fill forces it to invent a value | research-brief-gemini | 1 | https://code.claude.com/docs/en/agent-sdk/structured-outputs 2026-12-15 |  |  | |
| 9 | HR operations: a screening step extracts candidate start dates from emails; making requested_start_date optional lets the model return null when an email omits a date instead of fabricating one | research-brief-gemini | 1 | https://code.claude.com/docs/en/agent-sdk/structured-outputs 2026-12-15 |  |  | |
| 9 | "Valid JSON" is not "correct content": the schema checks shape, and a grader must check truth | research-brief-claude, research-brief-openai | 2 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 9 | Anthropic docs: structured outputs make Claude’s responses follow a specific schema, ensuring valid, parseable output for downstream processing (exact quote) | research-brief-claude | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |
| 10 | Tam et al., Let Me Speak Freely?, 2024 (arXiv 2408.02442): a significant decline in reasoning ability under format restrictions, with stricter constraints generally causing larger drops | research-brief-gemini | 1 | https://arxiv.org/abs/2408.02442 2026-12-15 |  |  | |
| 10 | When heavy analysis must land in a strict format, reason in free text first and apply the format second: rigid structure imposed while the model is still reasoning degrades the reasoning (seed material) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 10 | Single-call constrained decoding minimises latency and token spend, so it suits classification and extraction; reason-then-format helps complex analysis | research-brief-gemini | 1 | https://aistudio.google.com/docs/structured-output 2026-12-15 |  |  | |
| 10 | Keeping schemas flat with few optional fields avoids grammar-compilation delays and complexity errors | research-brief-gemini | 1 | https://platform.claude.com/docs/en/build-with-claude/structured-outputs 2026-12-15 |  |  | |

## Single-source claims

- Scene 1: A reply can look right and still fail to parse, or carry extra fields (the failure the importer hits) (research-brief-openai)
- Scene 1: The overnight triage importer, the three weeks and the friendly note are an illustrative case to picture, not a reported event; category, priority and needs_human come from the triage example (research-brief-claude)
- Scene 3: Structured output means the model’s answer arrives as data in a known shape, so a script can check it (research-brief-claude)
- Scene 4: Asking for JSON in plain English against enabling structured output is the gap between asking a vendor to email invoice details and requiring a locked web form that refuses to save if the total is typed as words (research-brief-gemini)
- Scene 4: Structured-output APIs compile the schema into a grammar and mask tokens that would violate syntax, required keys or types, so the model is held to the schema while it writes (research-brief-gemini)
- Scene 4: OpenAI docs: structured outputs vs JSON mode, both ensure valid JSON, only Structured Outputs ensure schema adherence; always use Structured Outputs when possible (research-brief-openai)
- Scene 5: Triage(BaseModel) with category, priority and needs_human; client.messages.parse takes the Pydantic model, sends the schema and validates the response; range check 1 to 4 in code; return nothing on failure, retry once, then hand back (research-brief-claude)
- Scene 5: Model ID claude-haiku-5-5 in the on-screen code (research-brief-claude)
- Scene 6: Anthropic lists the failures structured outputs remove: parsing errors from invalid JSON syntax, missing required fields, inconsistent data types (research-brief-claude)
- Scene 6: The SDK removes unsupported constraints such as minimum, notes them in field descriptions and still validates against the original schema (research-brief-claude)
- Scene 6: Sales: a lead-qualification step outputs company, budget band and next step, and a script rejects any lead without a next step (research-brief-claude)
- Scene 7: Native strict modes buy reliable parsing, but we still pay for code that handles refusals and truncated responses, which are not schema-valid (research-brief-claude)
- Scene 7: OpenAI’s Responses API returns a safety refusal as a separate refusal item, not as schema-matching JSON (research-brief-claude)
- Scene 7: Edge-case failures (refusals, max_tokens truncation, exhausted retries) are handled explicitly in code (research-brief-gemini)
- Scene 7: Caller retries once, then hands back to a person (the triage function returns nothing on malformed, refused or truncated output) (research-brief-claude)
- Scene 7: A priority of seven on a scale of one to four is an illustrative invalid value; the one-to-four range comes from the Triage example (research-brief-claude)
- Scene 8: Data: an extraction step turns PDFs into rows matching a schema, and a validator catches out-of-range values the SDK-sent schema could not enforce (supplier PDF case, negative total and wrong-century date are illustrative) (research-brief-claude)
- Scene 8: Choose native structured output, tool-based output, or prompt-only JSON; native strict modes buy reliable parsing but not the code for refusals and truncation (research-brief-claude)
- Scene 8: Data engineering: a log-extraction pipeline requests an incident record schema, validates the returned text against it before inserting rows into a warehouse table, preventing JSON parsing failures (research-brief-gemini)
- Scene 9: Structured outputs break down when teams equate syntactic validity with factual accuracy: constrained decoding guarantees a total is a number, not that it matches the invoice; a required field the model cannot fill forces it to invent a value (research-brief-gemini)
- Scene 9: HR operations: a screening step extracts candidate start dates from emails; making requested_start_date optional lets the model return null when an email omits a date instead of fabricating one (research-brief-gemini)
- Scene 9: Anthropic docs: structured outputs make Claude’s responses follow a specific schema, ensuring valid, parseable output for downstream processing (exact quote) (research-brief-claude)
- Scene 10: Tam et al., Let Me Speak Freely?, 2024 (arXiv 2408.02442): a significant decline in reasoning ability under format restrictions, with stricter constraints generally causing larger drops (research-brief-gemini)
- Scene 10: When heavy analysis must land in a strict format, reason in free text first and apply the format second: rigid structure imposed while the model is still reasoning degrades the reasoning (seed material) (prompt-template-seed)
- Scene 10: Single-call constrained decoding minimises latency and token spend, so it suits classification and extraction; reason-then-format helps complex analysis (research-brief-gemini)
- Scene 10: Keeping schemas flat with few optional fields avoids grammar-compilation delays and complexity errors (research-brief-gemini)

## Contradictions and the side taken

- Scene 5: Model ID claude-haiku-5-5 in the on-screen code. Contradiction: research-brief-gemini shows the same pattern with a TriageResult class (category, confidence, needs_human) on claude-opus-5-5. Side taken: Used the Claude brief’s Triage excerpt with claude-haiku-5-5, as the plan says; narration says only "a small Claude model".

## MONITOR flags

- Scene 5: Model ID claude-haiku-5-5 in the on-screen code

## Topic and learning outcomes

- Topic: Structured outputs: schemas the next step can check; handling malformed output
- Learning outcome: LO5: set up a project for a piece of their own work and specify a tool for the coding agent to build with its inputs, outputs, failure behaviour and structured output a script can check (supported by the Claude and Gemini briefs; partly by the OpenAI brief)
- Learning outcome: LO8: write a short, concrete success criteria list and a test set before adding features; this segment gives the output check those depend on (supported by the Claude brief)
