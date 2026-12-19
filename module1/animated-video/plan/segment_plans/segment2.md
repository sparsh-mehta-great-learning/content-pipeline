# Segment 2: Defining a Tool

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: The Agent Loop. It closes on: count the turns in one saved run before trusting the answer, and a hand-off to what the model is told about each tool.
Next segment: When Tools Fail. It opens on: a timeout reported as "no such order".
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 5 | Set up a project for a piece of their own work, state what each tool in it can read, do and remember, and specify a tool for the coding agent to build with its inputs, outputs, failure behaviour, and structured output a script can check. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| 2. Tools: tool definitions; input schemas; tool results; what happens when a tool fails | tool definitions; input schemas | 2: 3 to 10 |

## Terms this segment defines

tool definition, input schema, tool call.

## The experience it opens on

a lookup called with an order number nobody gave.

## The segment

LOs: 5. Topic 2, subtopics tool definitions and input schemas. Job: define a tool, show what the model sees, build a description and a schema, state what each tool can read, do and remember, and write a tool spec a coding agent could build from. Opens on: a lookup called with an order number nobody gave. Closes on: read a tool's description aloud to a colleague who has never seen the system, and a hand-off to what comes back when the tool runs or fails. Folded in: namespacing tool names (scene 5 narration); strict mode's latency cost on many tools (scene 6 narration). Running example: the shipment agent's `get_order` and `draft_customer_email`.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | a guessed parameter | `cover` | A person asks "Where is my order?" with no number; a bot calls get_order with an invented order number; the call goes through to the server; then the question "What does the model actually know about a tool?" | Where is my order? ; get_order ; Invented number ; Call goes through | G "Tool use breaks down when models guess unprovided parameters..." (moved from a weather lookup to an order lookup) | G |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear one per voice line, the definitions chip carrying tool definition, input schema and tool call as small pills. | Tool definition, input schema, tool call ; What the model receives about every tool ; Descriptions that say when not to use ; A schema that rejects invented fields ; What each tool can read, do, remember | this plan | none |
| 3 | teaching | terms defined | `definition` | Three pills build in turn over one service-desk form that names itself, lists required fields and returns a receipt: the form's name and plain description (tool definition), its list of fields written in JSON (input schema), the bot's request to use it with our code deciding whether it runs (tool call). | Tool definition ; Input schema ; Tool call ; Service-desk form | C "A tool is a capability you hand the model..."; G "For a non-technical professional, a tool definition works like an internal service-desk form..." | all briefs |
| 4 | mechanism | what the model receives | `comparison` | Two cards face each other: on the left a stack of input blocks where the tool block grows as tools are added, costing tokens each turn; on the right the things our code controls (whether the call runs, what the tool can touch, what comes back); the line "The model only asks." lights on both. | Model sees ; Our code controls ; Tokens each turn ; The model only asks | G "Mechanistically, every API call with tools enabled injects tool names, descriptions..."; C "The model only requests a call. Your code decides what the tool can read, do and remember." | C, G |
| 5 | mechanism | the description | `excerpt` | A short text panel holds the description of get_order in four line groups, with one callout per group (what it does, when to use it, when not, with "Do not use for name searches; ask for the order number", and a caveat); the caption quotes Anthropic calling detailed descriptions "by far the most important factor in tool performance". | What it does ; When to use it ; When not to ; The caveat | G "Anthropic's tool-definition documentation identifies writing detailed descriptions..."; G the `crm_lookup_account` excerpt; C "Tool descriptions deserve 'just as much prompt engineering attention...'" | C, G; quote G only |
| 6 | mechanism | the schema | `excerpt` | A code panel shows the get_order schema in four line groups: the required order_id field, its format, additionalProperties false, strict true, one callout each; the tile reads "A call can match the schema and still be the wrong call." | Required field ; Its format ; No invented fields ; Strict | C the schema excerpt ("Format INV- plus 6 digits", renamed to an order format); C "A schema-valid call can still be the wrong call..."; G "Enabling strict: true across many complex tools can hit grammar-compilation limits..." | C, G |
| 7 | mechanism | read, do, remember | `comparison` | Three rows build for the shipment agent's tools against two columns: get_order reads one order record, changes nothing, remembers nothing; draft_customer_email writes a draft, cannot send, remembers nothing; lookup_policy reads only the policy library, remembers nothing; the tile reads "A read-only tool can be wrong, and it cannot do damage." | get_order ; draft_customer_email ; lookup_policy ; Can read and do ; Remembers | C "HR: a `lookup_policy(country, topic)` tool can read only the policy library..."; G "an accounts-payable agent receives two distinct tools: a read-only..."; C "Narrow, read-only tools reduce risk but add calls and latency." | C, G; read, do, remember framing stated as practice |
| 8 | mechanism | few broad tools or many narrow ones | `comparison` | Two cards face each other: on the left many narrow tools, each safe and simple, with the token cost and the choice getting heavier as each is added; on the right one consolidated pull-request tool with an action field covering five actions, which lowers the chance of a wrong pick. | Many narrow tools ; Few broad tools ; Action field ; Wrong pick | G "A technical lead must decide how many tools to expose..."; G "In Software Engineering (technical example), a repository triage agent uses a consolidated github_pr..."; C "Choose between few broad tools and many narrow ones..." | C, G |
| 9 | mechanism | a tool spec a coding agent can build | `process` | A doc for get_order fills with five parts in turn, each stamped as the voice names it, then travels along a dotted path to a bot labelled coding agent that can build from it. | Name and purpose ; Inputs ; Output ; Failure behaviour ; Read, do, remember | C "The idea (LO5). A tool is a capability..."; O "For each tool, we consider: input types, output types, permissions..."; G "a tool definition works like an internal service-desk form: it states the form's name..." | C, O, G |
| 10 | click | the tool matters more than the prompt | `comparison` | Two time bars face each other, ours mostly prompt polishing and Anthropic's mostly tools; the tile reads that switching to absolute file paths made Anthropic's tool use "flawless". | Our time ; Anthropic's time ; Prompt ; Tools | C "Anthropic reports spending more time on tools than on the overall prompt..."; C, G "Poka-yoke your tools..." | C (one brief); poka-yoke C, G |
| 11 | summary, landing (beat) | recap | `summary` | Five points build one per line in the order taught, with the get_order doc as a small anchor, then all light for the hand-off. | Tool: name, description, schema of accepted fields ; Every definition rides on every call ; The description says when not to use it ; Each tool states what it reads, does, remembers ; Time spent on tools pays back | scenes 3 to 10 | none |

MONITOR flags: none.
Pronunciations: JSON (jay son); poka-yoke (poe kah yoh kay); SWE-bench (swee bench).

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
