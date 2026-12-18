# Segment 4: Answers as Data

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: When Tools Fail. It closes on: read one error message as the model would and ask what it should do next, and a hand-off to answers the next step can check.
Next segment: Building the Harness. It opens on: a capable contractor who still gets a badge and a spending card.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 5 | Set up a project for a piece of their own work, state what each tool in it can read, do and remember, and specify a tool for the coding agent to build with its inputs, outputs, failure behaviour, and structured output a script can check. |
| 8 | Write a short, concrete success criteria list to check an output in a few minutes, as well as a test set of at least 20 cases before adding features, run the agent against it and save the runs. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| 3. Structured outputs: schemas the next step can check; handling malformed output | schemas the next step can check; handling malformed output | 4: 3 to 6 (schemas), 7 to 8 (malformed output), 9 to 10 (limits of a schema) |

## Terms this segment defines

structured output, schema, malformed output.

## The experience it opens on

a "here is your JSON" reply that broke the import.

## The segment

LOs: 5, 8. Topic 3, all subtopics. Job: define structured output, show the difference from asking in words, read a schema in code, list what it removes and what our code still checks, handle malformed output, and show what a schema cannot promise. Opens on: a "Sure, here is your JSON" reply that broke the overnight import. Closes on: open one output and ask whether every field could have been invented, and a hand-off to the code around the model that decides what it may do and spend. Folded in: keep schemas flat (scene 10 narration). Running example: a support ticket triage step whose output a script routes.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | free text breaks the next step | `cover` | A reply document labelled "Sure! Here is the JSON you asked for:" slides toward an importer server; its data block is followed by a trailing note, the server turns red, and the question "How does the next step know the answer is usable?" settles beneath | Reply ; Importer ; Trailing note ; Usable? | G "When an agent hands work to downstream software..."; O "Without these, the agent might output text that looks right but can't be reliably parsed..." | G, O |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear one per spoken item; the first chip carries three small pills for the terms it defines | Define structured output, schema, malformed output ; Compare JSON in words with structured output ; Read a schema the next step can check ; Handle refused, cut-off or invalid output ; What a schema checks, what it cannot | this plan | none |
| 3 | teaching | terms defined | `definition` | Three pills, each with its own example object: structured output as a doc whose data sits in a fixed shape, schema as a form listing fields, types and required marks, malformed output as a doc with a broken bracket, a missing field and a wrong type; each term appears after its example | Structured output ; Schema ; Malformed output | C "Structured output means the model's answer arrives as data..."; C "Anthropic lists the failures structured outputs remove..." | all briefs |
| 4 | mechanism | asking in words against structured mode | `comparison` | Two cards face each other: on the left an email request for invoice details whose reply adds a note or skips a field, on the right a locked web form that refuses a total typed as words; on the comparing line both light with the tag "Structured Outputs, not JSON mode" on the form | Asking in words ; Structured output ; Email request ; Locked form | G "For a functional professional, the gap between asking a model for JSON..."; O "As OpenAI docs warn, 'structured outputs vs JSON mode..." | G, O |
| 5 | mechanism | a schema in code | `excerpt` | A code panel of about ten lines shows the Triage schema (category, priority, needs_human), the parse call, a range check on priority in our code and a return of nothing on failure; callouts appear per line group as the voice reaches it; MONITOR caption on the model ID claude-haiku-5-5 | The contract ; The model fills it ; Our own check ; Hand to a person | C the `Triage` excerpt and "`Triage` is the contract..."; G the `TriageResult` excerpt | C, G; MONITOR model ID |
| 6 | mechanism | what it removes, what we still check | `comparison` | Two cards: the left lists what structured output removes (invalid syntax, missing required fields, wrong types) as three struck-through failures, the right shows a minimum value stripped from the schema sent to the model with our code taking over that check | Removed ; Still ours ; Invalid syntax ; Missing fields ; Wrong types ; Minimum value | C "Anthropic lists the failures structured outputs remove..."; C "The SDK removes unsupported constraints such as `minimum`..."; C "Sales: a lead-qualification step outputs..." | C |
| 7 | mechanism | malformed output | `process` | A reply doc travels a dotted path to a router; three outputs arrive in turn, a refusal that is its own item, a cut-off with no closing brace, and an invalid priority 7 on a scale of 1 to 4; each one retries once, then goes to a person | Refused ; Cut off ; Invalid ; Retry once ; Hand to a person | C "Native strict modes buy reliable parsing, but you still pay for code that handles refusals and truncated responses..."; C "OpenAI's Responses API puts the schema in `text.format`..."; G "handles edge-case failures..." | C, G |
| 8 | mechanism, worked example | extraction at volume | `process` | A stack of PDFs moves along a dotted path into a validator server in our code, which passes rows that match the schema and sends out-of-range values to a review queue | PDFs ; Schema rows ; Validator ; Review queue | C "Data: an extraction step turns PDFs into rows..."; C "Choose native structured output, tool-based output, or prompt-only JSON..."; G "In Data Engineering (technical example), a log-extraction pipeline..." | C, G |
| 9 | mechanism | shape is not truth | `comparison` | Left card shows what the schema checks (the total is a number, every required field is present) with two green ticks; right card shows what it cannot (the number matches the invoice, a missing start date gets invented), with the field switched to optional so the model returns null | Checks ; Cannot check ; Valid shape ; Optional field ; Null | G "Structured outputs break down when teams equate syntactic validity..."; G "In HR Operations (functional example), a recruiting screening assistant..."; C "'Valid JSON' is not 'correct content'..." | C, G |
| 10 | click | strict formats can cost reasoning | `process` | A single box labelled "Reason and format" shows a dimmed reasoning bar; it splits into three boxes along a dotted path, reason in free text, then format, then check, and the bar recovers; the one sentence "Strict formats belong at the hand-off, after the thinking is done." lands last, with a source tag Tam et al. 2024 | Reason freely ; Format ; Check ; Reasoning bar ; Tam et al. 2024 | G "Evidence highlights a real trade-off between strict formatting and reasoning performance..."; S "Rigid structure imposed while the model is still reasoning degrades the reasoning."; G "Keeping schemas flat with few optional fields..." | G, S |
| 11 | summary, landing (beat) | recap | `summary` | Five takeaway lines build in the order taught, then all light; the reply doc from scene 1 sits small beside them as the anchor | Structured output gives the next step checkable data ; Words ask, structured output is a form ; Our code checks what the schema cannot ; Refused or invalid: retry once, then a person ; A schema checks shape, never truth | scenes 3 to 10 | none |

MONITOR flags: model ID `claude-haiku-5-5` in on-screen code (scene 5).
Pronunciations: JSON (jay son); Pydantic (pie dantic); Tam.

## Deferred: no scene, no narration

From `module1/module-inputs.md`. None gets a scene or narration; another process plans and builds them.

- Hands-on exercises: 1. Refund Decision Agent. 2. Harness Stress Test.
- Take-home: 1. Leave Request Agent.
- Mentored Learning Session (MLS) Case Studies: 1. Choosing the Model for an Invoice Query Agent.

Brief and seed passages that describe a learner exercise, also deferred:
- C "For LO5, learners write a three-line card per tool (what it can read, do and remember), then hand the Section 3 tool spec to the coding agent to build." The video teaches what the card and the spec contain (segment 2, scenes 7 and 9), never the act of writing them.
- C "Learners run both against the same eval set and compare accuracy, cost and latency."
- S "Success Criteria Planner" (the paste-in planner) and S "Prompt Planner [OPTIONAL]" (the grilling prompt).
- C "Anthropic also notes that product managers and salespeople 'can use Claude Code to contribute an eval task as a PR'" (tool setup, not taught here).
