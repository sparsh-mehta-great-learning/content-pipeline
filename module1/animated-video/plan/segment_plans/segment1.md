# Segment 1: The Agent Loop

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: none (the first segment).
Next segment: Defining a Tool. It opens on: a lookup called with an order number nobody gave.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 1 | Explain to a colleague why a fluent AI answer can still be wrong. |
| 2 | Explain what an agent is (a model in a loop with tools and memory), tell a one-off prompt from a prompt for long-running delegated work or a fixed workflow, and label each a task or a goal. |
| 3 | Trace one run of the agent loop in code: reason, call a tool, read the result, decide the next step, stop. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| 1. The agent loop in code: reason; call a tool; read the result; decide the next step; stop | reason; call a tool; read the result; decide the next step; stop | 1: 7 (who does what), 8 (the five steps traced), 9 (the loop in code), 10 (loops fail in new ways). Folded in: 4 to 6 (agent definition, fluent answers, when an agent is worth it) |

## Terms this segment defines

chat, fixed workflow, agent, memory, tool call, tool result, messages list.

## The experience it opens on

a confident answer about a company rule that turned out to be invented.

## The segment

LOs: 1, 2, 3. Topic 1, all subtopics, with the folded topic material. Job: define chat, fixed workflow and agent, explain why a fluent answer can be wrong and when an agent is worth its cost, then trace one run of the loop, read it in code, and show how loops fail. Opens on: a confident, wrong answer about a company rule (the module's shared experience). Closes on: count the turns in one saved run before trusting the answer, and a hand-off to what the model is told about each tool. Folded in: the engineering contrast (a CI script that summarises every diff is a fixed workflow; fixing a failing test is an agent) in scene 4; the SQL agent and write-the-loop-or-use-an-SDK in scene 9. Running example: order 8812.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | a fluent wrong answer | `cover` | A chat bubble asks the travel policy's limit on a client dinner; a fluent reply arrives with a clause number; the clause number gets a red outline because no such clause exists; then the question "What changes when the model can look things up?" | Travel policy ; Clause number ; No such clause | C "On why fluent answers fail (LO1)..."; G "A large language model (LLM)..."; S "AI citations often look right and fail..." | all briefs |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear one per voice line, the definitions chip carrying the segment's terms as small pills (chat, fixed workflow, agent, memory, tool call, tool result, messages list). | Define chat, fixed workflow, agent, memory ; Why a fluent answer can still be wrong ; Tool call, tool result, messages list ; Follow one run from reason to stop ; Read the loop in code, see failures | this plan | none |
| 3 | module objectives | the module's outcomes | `list` | The module's six outcomes appear as short lines, one per voice line, with a small bot anchor beside the list. | Explain agents and why fluent answers fail ; Trace one run of the agent loop ; Specify tools and outputs a script can check ; Wrap an agent in a harness with limits ; Write G/T C S prompts, choose model settings ; Test on twenty saved cases, fix failures | inputs, learning outcomes | none |
| 4 | teaching | terms defined | `definition` | Three pills build in turn, each with its own example object: a person sends one prompt and gets one reply (chat), three boxes sit on a fixed track with code calling the model (fixed workflow), a bot closes a loop arrow around a doc that stands for the conversation it carries (agent, with memory); a tile then shows Simon Willison's line, attributed. | Chat ; Fixed workflow ; Agent ; Memory | C "Chat is one prompt and one answer..."; C "Anthropic groups both under 'agentic systems'..."; G "In plain language, chat is a single turn..."; G "In Software Engineering (technical example), pasting a stack trace..."; G "As software developer Simon Willison wrote..." | all briefs; memory wording per reconciliation 4 |
| 5 | mechanism | why fluent answers go wrong | `comparison` | Two cards face each other: on the left a bot writes the likeliest words, and a fact seen once in training, such as a birthday, has no pattern to learn; on the right a bot asks a server, reads what comes back, and answers from it. | Likeliest words ; Ground truth ; Seen once ; Ask a tool | C "On why fluent answers fail (LO1), Adam Tauman Kalai..."; G "During post-training and benchmarking, accuracy-only evaluations..."; C "During execution the agent needs 'ground truth'..."; C "OpenAI states that hallucinations are not inevitable..." | C, G; Kalai et al. 4 September 2025 |
| 6 | mechanism | when an agent is worth it | `process` | Three rungs of a ladder light in turn, single call then fixed workflow then agent, with a cost bar growing at each rung; the footer reads "Climb a rung only when the one below fails a test." | Single call ; Fixed workflow ; Agent ; Cost and latency | C "The lead's decision. The options are a single call..."; G "A technical lead must choose among single-turn prompting..."; G "This concept breaks down in two common ways..." | C, G |
| 7 | teaching | who does what in the loop | `process` | A bot, a server and a doc sit in a triangle; a marker carries a tool call from the bot to the code that runs the tool, the tool result returns along the dotted path, and the doc (the messages list) gains a line on each trip. | Model ; Our code ; Messages list ; Tool call ; Tool result | C "The model never runs code itself; the surrounding code does."; G "Step by step, the surrounding Python code maintains a messages list..."; G "For a functional professional, the loop works like a remote analyst..." | all briefs |
| 8 | mechanism, worked example | the five steps traced | `process` | A marker travels a loop of five stops for order 8812: turn one calls get_order(8812) and reads "SKU-42 backordered", turn two calls get_supplier_eta("SKU-42") and reads "48-hour customs delay", turn three holds both facts and the loop stops with a root-cause note; the footer reads "The model stops by answering without asking for a tool." | Reason ; Call a tool ; Read the result ; Decide ; Stop | G "In Operations (functional example), an inventory triage agent starts..."; O "OpenAI's documentation describes the tool-calling flow in exactly these steps..." | G; O for the five steps |
| 9 | mechanism | the loop in code | `excerpt` | About fifteen lines of the loop in a code panel, with one callout per line group: the for line that caps steps, the model call with tools, the reply appended, the stop check, each requested tool run with an exception turned into an error result, the results appended; MONITOR caption on the model ID claude-sonnet-5-5 in the code. | Step limit ; Model's turn ; Stop decision ; Our code runs it ; Result goes back | C the code excerpt and "The `for` line caps steps..."; C "Data: an analyst agent runs a SQL tool..."; C "Write the loop yourself or use a framework..." | C, G; MONITOR model ID |
| 10 | click | loops fail in new ways | `comparison` | Two columns, reasoning alone against ReAct (Yao et al., ICLR 2023, HotpotQA), build row by row: hallucination among failures 56% against 0%, reasoning errors including repeated steps 16% against 47%, empty or unhelpful search results none against 23%; the tile reads "Grounding removes invented facts and adds loops that repeat or read nothing useful." | Reasoning alone ; ReAct ; Hallucination ; Reasoning errors ; Empty results | G "The foundational empirical evidence for interleaving reasoning with tool calls is ReAct..."; G "The agent loop commonly breaks down when developers omit an iteration cap..." | G (one brief; fixed 2022 result) |
| 11 | summary, landing (beat) | recap | `summary` | Five points build one per line in the order taught, with the order 8812 doc as a small anchor, then all light for the hand-off. | Chat answers once, workflows follow steps, agents choose ; Fluent answers are likeliest words, not checked facts ; Use the simplest design that passes tests ; Model asks, our code acts, messages carry on ; Grounded loops invent less but need a cap | scenes 4 to 10 | none |

MONITOR flags: model ID `claude-sonnet-5-5` in on-screen code (scene 9).
Pronunciations: Anthropic; Kalai (kah lie); Simon Willison; LLM (L L M); ReAct (ree act); SKU (skew); HotpotQA (hot pot Q A); Yao (yow).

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
