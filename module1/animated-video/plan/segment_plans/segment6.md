# Segment 6: Knowing When to Stop

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: Building the Harness. It closes on: write the cost limit in dollars next to the step limit, and a hand-off to the three ways a run ends.
Next segment: Instructions and Examples. It opens on: a one-line prompt and an agent guessing the rest.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 1 | Explain to a colleague why a fluent AI answer can still be wrong. |
| 4 | Write a complete G/T C S prompt for their own work, adding a stopping condition and/or a hand-back trigger when it is a goal, and keep an agent's system prompt as a versioned file recording why each change was made; and tell TCR (for task-oriented work) from GCS (for true goal-oriented agentic work). |
| 6 | Wrap an agent in a simple harness with step and cost limits and checks on inputs and outputs. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| 5. Stop conditions: done; give up; hand back to a person | done; give up; hand back to a person | 6: 4 (done), 5 (give up), 6 (hand back), 7 to 10 |

## Terms this segment defines

done, give up, hand back.

## The experience it opens on

delegating to a junior analyst.

## The segment

LOs: 4, 6, 1. Topic 5, all subtopics. Job: define the three exits, take each in turn, show who signals each, set the hand-back line, balance escalation, and show that "done" is a claim to check. Opens on: delegating to a junior analyst. Closes on: the stop restated as a line we can check, and a hand-off to the standing instructions the agent reads on every turn. Folded in: give-up and hand-back phrases in the prompt (scene 5 narration). Running example: the shipment agent and the seed's 500 shipments.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | delegating to a junior analyst | `cover` | A person object hands a delegation note doc to a junior analyst; three questions appear one by one on the note, what finished looks like, how long before giving up, which red lines need us | Delegation note ; Finished ; Giving up ; Red lines | G "For functional professionals, these three exits mirror delegating to a junior analyst..."; S "A goal prompt needs two additions that a task does not." | G, S |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear one per spoken item; the first chip carries three small pills for the terms it defines | Define done, give up and hand back ; Show what signals each exit ; Decide where the hand-back line sits ; Balance too many approvals against too few ; Check a done against what happened | this plan | none |
| 3 | teaching | terms defined | `definition` | Three pills on three exits of one bot object: a run that ends with all criteria ticked is done, a run stopped by a limit with a stated reason is give up, a run paused at an amount over the set limit is hand back; each term appears after its example | Done ; Give up ; Hand back | C "Every run must end in exactly one of three ways..."; S "The first is a stopping condition..."; O "These are the three stop categories for agent loops." | all briefs, S |
| 4 | mechanism | done | `excerpt` | A code panel of about eight lines from finish: the model ends its turn without a tool, our code checks the answer against the criteria, and only then returns done; one callout per line group | The model's signal ; Our check ; Done or hand back | C "'Done' is usually the model ending its turn without requesting a tool..."; C the `finish` excerpt; G "which the harness ideally verifies against an external state check..." | C, G |
| 5 | mechanism | give up | `process` | A run marker travels a dotted path and meets limit gates (steps, three failed lookups, length cut-off, refusal); at the gate it stops and returns a note reading "processed 500 shipments, 212 remain" | Run ; Limit hit ; Stop ; Reason and state | C "'Give up' is a harness limit..."; S "Process the 500 most recent shipments, then stop and report how many remain."; O "Stop if you reach either limit, the model refuses, or the response is incomplete..." | C, O, S (the remaining count is illustrative) |
| 6 | mechanism | hand back | `process` | A bot reaches an action flagged by a rule in the prompt, our code pauses the run at a gate, a person approves or rejects, and the run resumes without repeating finished steps | Flagged action ; Code pauses ; Person decides ; Resume | C "'Hand back' is a rule written in the prompt and enforced in code."; G "OpenAI's Agents SDK surfaces pending human approvals in result.interruptions..."; C "Data: a pipeline-repair agent is done when tests pass..." | C, G |
| 7 | mechanism | who signals each exit | `process` | The loop is drawn once with three exit paths leaving it; each path lights in turn with who signals it and its shipment example: done is signalled by the model and checked by our code, give up by the harness, hand back by a rule enforced in code | Done ; Give up ; Hand back ; Model and our check ; Harness ; Rule in code | C "The first branch trusts the model's stop signal only after an independent criteria check..."; G "Mechanistically, stopping splits between the model..." | C, G |
| 8 | mechanism | where the hand-back sits | `comparison` | Left card holds reversible, local actions that run to completion (reading, drafting, sorting), right card holds actions that wait for a person (sending, posting, changing a production schema) behind a gate | Runs on ; Waits for a person ; Reversible, local ; Hard to reverse | S "The rule of thumb for hand-backs: reversible, local actions can run to completion..."; C "Set the hand-back threshold..." | S (stated as practice), C |
| 9 | mechanism | escalation balance | `process` | A dial sits on a dotted path with three stops: too many approvals, a stack of polished summaries stamped without reading (OWASP ASI09); the middle, where sign-off sits on medium and high risk writes; too few, a write that slips through and a retry loop that spins | Too many approvals ; Sign-off on risky writes ; Too few ; Rubber stamp ; Silent retries | G "A technical lead must tune the autonomy boundary..."; G "Stop conditions break down when teams rely on unreliable proxy signals..."; G "Meanwhile, OWASP's 2026 Agentic Top 10 flags ASI09..." | G; LO1 link |
| 10 | click | done is a claim | `comparison` | Left card is a transcript reading "Your flight has been booked."; right card is the database with no reservation; the quote "Treat a text-only end of turn as a report rather than as proof the task is done." appears with its speaker Anthropic's guidance | Transcript ; Database ; Claim ; Outcome | C "A transcript may claim the job is done when the environment shows it is not..."; G "Anthropic's evaluation guide distinguishes the transcript..."; G "As Anthropic's Upper-Mid Claude Opus 5.5 guidance warns..." | C, G |
| 11 | summary, landing (beat) | recap | `summary` | Five takeaway lines build in the order taught, then all light; the shipment agent bot sits small beside them as the anchor with three exits | Every run ends in one of three exits ; Done is the model's signal, checked by code ; A hand-back pauses the run for a person ; Reversible work runs on, hard-to-reverse work waits ; Done is a claim until confirmed | scenes 3 to 10 | none |

MONITOR flags: none.
Pronunciations: OWASP (oh wasp); ASI09 (A S I nine).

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
