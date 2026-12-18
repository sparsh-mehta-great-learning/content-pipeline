# Segment 8: Prompts as Code

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: Instructions and Examples. It closes on: show the prompt to a colleague with little context before shipping it, and a hand-off to the template and the versioned file.
Next segment: Tiers and Prices. It opens on: sorting mail with a senior trial attorney.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 2 | Explain what an agent is (a model in a loop with tools and memory), tell a one-off prompt from a prompt for long-running delegated work or a fixed workflow, and label each a task or a goal. |
| 4 | Write a complete G/T C S prompt for their own work, adding a stopping condition and/or a hand-back trigger when it is a goal, and keep an agent's system prompt as a versioned file recording why each change was made; and tell TCR (for task-oriented work) from GCS (for true goal-oriented agentic work). |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
|  | prompts kept as versioned code (with G/T C S, task and goal, TCR and GCS from LO2 and LO4) | 8: 3 to 10 |

## Terms this segment defines

task, goal, G/T C S, TCR, GCS, versioned prompt file.

## The experience it opens on

Friday's prompt fix that broke Monday's cases.

## The segment

LOs: 2, 4. Topic 6, subtopic prompts kept as versioned code, with the folded task and goal (LO2) and G/T C S, TCR and GCS (LO4). Job: define task and goal and sort work with one question, build a prompt from G/T C S, tell TCR from GCS, write the stop and hand-back lines, keep the prompt as a versioned file and rerun after every change, and show where the task and goal line blurs. Opens on: Friday's prompt fix that broke Monday's cases. Closes on: write the reason next to the change before saving, and a hand-off to choosing which model reads the prompt. Folded in: split a prompt with more than five to seven hard constraints (scene 7 narration); pin model snapshots (scene 9 narration). Running example: the shipment agent's prompt file.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | an untracked edit | `cover` | A prompt doc gains one new line on Friday and the Friday complaint clears; on Monday three test cases beside it turn red, and the question "What changed, and why?" lands | Friday's edit ; Monday's red cases ; What changed? | G "Stuffing every edge case into a sprawling system prompt..."; C "An unversioned prompt edited in place makes regressions impossible to trace." | C, G |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear one per spoken item; the first chip shows two term pills, task and goal, and the third shows TCR and GCS | Define task and goal, sort work ; Build from G/T C S ; Tell TCR from GCS ; Versioned file records why ; Rerun every case | this plan | none |
| 3 | teaching | task against goal | `comparison` | Two cards face each other: Task with the example "Convert the expense export into one row per cost centre." and Goal with "Find out why operating costs came in above plan, using only the finance folder."; the goal card also lights a stop sign and a hand-back arrow | Task ; Goal ; Known output ; Needs a stop | S "A task is a bounded piece of work..."; S "A goal is an outcome you want reached..."; S the finance task and goal examples | S (stated as practice) |
| 4 | mechanism | one question sorts the work | `process` | Three work items travel to a gate carrying the tile "Could we write the steps ourselves?"; the email rewrite and the ticket routing pass to the task side, the courier on-time review passes to the goal side | Write the steps? ; Rewrite email ; Route tickets ; Courier performance ; Task ; Goal | S "Ask one question: could I write the steps myself..."; S the marketing task and operations goal examples; C "In the course's terms, a one-off prompt is usually a task..." | S, C |
| 5 | mechanism | G/T C S built | `excerpt` | A three-block prompt panel for the shipment agent of about twelve lines: goal or task with its stop and hand-back, context, and five to seven yes-or-no success criteria; each block gets one callout with its reason as the voice reaches it | Goal or task ; Context ; Success criteria | S "Every prompt you write in this course has three blocks..."; S "Models respond best to clear, direct instructions..."; S "What each block does" passage beginning "This is the one thing the AI should accomplish." | S (stated as practice) |
| 6 | mechanism | TCR against GCS | `comparison` | Two cards face each other: TCR states the output exactly and stops there; GCS states the outcome, then the stopping condition, then the hand-back trigger, and a general instruction sits in place of a hand-written plan | TCR ; GCS ; Task form ; Goal form | S "When you write a task, state the output and leave nothing to inference..."; S "For this kind of work, a general instruction usually beats a hand-written step-by-step plan..."; inputs LO4 | S; TCR and GCS named exactly, letters not expanded |
| 7 | mechanism | the stop and hand-back lines | `excerpt` | Two prompt lines in a panel, "Process the 500 most recent shipments, then stop and report how many remain." and "Stop and ask before recommending a cut of more than 30% to any single campaign.", each then copied below as a yes-or-no success line | Stopping condition ; Hand-back trigger ; Restated as checks | S "The first is a stopping condition..."; S the operations and marketing goal examples; S "Restate the stopping condition as a check."; S "when a prompt carries more than 5 to 7 hard constraints..." | S |
| 8 | mechanism, worked example | a versioned prompt file | `excerpt` | The file prompts/shipment_agent.md at version 3 in a panel, then its change-log line "v3: hand back any customer legal threat. Why: two test cases failed."; a rerun of all cases ends with two fixed and none broken | Version 3 ; Change log ; Why recorded ; Two fixed ; None broken | C "Support: `prompts/support_agent.md` at v3 adds 'hand back any legal threat'..."; C the versioned prompt excerpt; G "In HR & Legal Compliance (functional example), a benefits-policy assistant..." | C, G |
| 9 | mechanism | prompts as application code | `process` | A prompt file travels a four-stop loop, edit the file, record why, rerun the test cases, review and release, and a marker circles once; a tile quotes OpenAI: "Treat prompts as application code."; MONITOR caption: OpenAI hosted prompt objects shut down 30 November 2026 | Edit the file ; Record why ; Rerun the cases ; Review and release ; MONITOR hosted prompts | G "OpenAI's prompting guide instructs teams to keep every production prompt in code-managed, versioned modules..."; C "Versioning prompts in your own repository is now the documented path at OpenAI..."; C "OpenAI recommends 'Pinning your production applications to specific model snapshots'..." | C, G; shutdown date C only, MONITOR |
| 10 | click | a task can become a goal | `comparison` | A task card with known steps slides along a line toward the goal card as the input grows to forty files; when it needs a stopping condition it lands on the goal side and lights a stop sign | Task ; Goal ; Forty files ; Needs a stop? | S "Goal versus task is a spectrum..."; S "A task grows into a goal when the input outruns what you can check by eye..." | S |
| 11 | summary, landing (beat) | recap | `summary` | The five points build one per line in the order taught, with the prompt file as a small anchor, then all light | Task has steps, goal needs stop and hand-back ; Instruction first, reasons second, checks last ; TCR names output, GCS adds stop, hand-back ; Versioned file, reason recorded, every case rerun ; A task past our checks becomes a goal | scenes 3 to 10 | none |

MONITOR flags: OpenAI hosted prompt objects shut down 30 November 2026 (scene 9).
Pronunciations: G/T C S (G T C S); TCR (T C R); GCS (G C S); OpenAI (open A I).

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
