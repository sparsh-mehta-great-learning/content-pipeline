# Segment 1: What agent evaluation means and why it matters

Module: Agent Evaluations. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: none (the first segment).
Next segment: none to hand off to. Every video in this module stands on its own (the source doc says so of each one), so the summary closes on its own practical tip and never points to another video.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 1 | Say what an agent is and what an agent evaluation is, in one sentence each. |
| 2 | Explain why a demo that works is not proof that an agent is ready. |
| 3 | Name three things a team gets from evals: a launch decision, a fair way to compare changes, and a way to explain choices. |
| 4 | Describe an eval as something a team keeps doing, not a one-time test. |

Video goal (the doc's words): Explain what an agent evaluation is and why a team needs one before and after launch. Flow: define the agent, define the eval, show the stakes, then show what a team gets from evals.

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| What agent evaluation means and why it matters | What an agent is; What an evaluation is; Why it matters; What evals give a team | agent 4 and 5; evaluation 6; why it matters 1 and 7; what evals give a team 8 and 9 |

## Terms this segment defines

The doc's own one-liners, used as written:

- **Agent**: a language model that uses tools in a loop until a task is done. (It decides the next step itself.)
- **Evaluation (eval)**: a repeatable test with realistic tasks, a rule for good, and a score.
- **Task**: one test case: a request plus what counts as success.
- **Launch gate**: a level of results a team must reach before it releases a change.

## The experience it opens on

The doc's script note: "Open with the failed launch story before any definition." A clinic booking agent works in five demo runs. In its first week of real use it books a patient on a day the clinic is closed (made up: told as a case to picture).

## The segment

LOs: 1 to 4. Topic 1, all subtopics. Job: define agent and eval, show why a working demo is not evidence, and show what evals give a team before and after launch. Opens on: the clinic agent that passed five demo runs and then booked a patient on a closed day. Closes on: one small practical tip (before the next demo, write down three tasks and what counts as success for each), with no hand-off. Folded in: the new-employee analogy (judge a new hire on real work, not one good interview) goes into scene 6's narration beside the driving test; "whose benefit is at stake: the patient, the clinic, or the team that runs the agent" goes into scene 7's narration. Running example kept across the segment: the clinic booking agent (cover, scene 4, scene 8, scene 9).

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels (one to four words; the items for agenda, list, summary) | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | the failed launch | `cover` | Five small demo-run cards appear in a row, each getting a green tick; then a week calendar slides in, a booking chip travels a dotted path from the agent and lands on a day marked Closed, which turns red. The question line holds: it worked when we tried it, so what went wrong? | Five demo runs; Week one; Clinic closed | "A clinic booking agent works in five demo runs" | one brief, made up |
| 2 | agenda | segment agenda | `agenda` (4) | numbered chips appear as each item is spoken; item 1 shows its terms as pills | 1 Define agent, eval, task and launch gate (pills: agent, eval, task, launch gate); 2 See why a working demo proves little; 3 Name what evals give a team; 4 Keep evals running after launch | this plan | none |
| 3 | objectives | the video's outcomes | `list` (4) | four short lines, one per voice line, under "By the end of this video we will be able to:" | Say what an agent and an eval are; Explain why a demo is not proof; Name three things evals give a team; Treat evals as ongoing work | "Say what an agent is and what an agent evaluation is" | one brief |
| 4 | teaching: define | agent | `definition` | The clinic agent (a bot) sits centre; a calendar and a patient database appear as tools; a marker runs a loop from the bot to a tool and back (check slots, book, confirm) and circles once more before a "Task done" badge appears. The term "Agent" and its one-line definition appear after the loop has run. | Agent; Model; Tools; Loop; Task done | "An agent is a language model that uses tools" | one brief |
| 5 | teaching: contrast | agent or chatbot | `comparison` (4 rows) | Two cards face each other, Chatbot left and Agent right; the four rows build on the chatbot card, then on the agent card; on the last row ("What a test must check") both light, and the agent's cell reads the answer and what really changed. | Chatbot; Agent; Acts in systems; Several steps; Changes something real; Test checks | "Agent or chatbot?" table ("Does it act in other systems?") | one brief |
| 6 | teaching: define | evaluation and task | `definition` (ring with three small terms) | A ring labelled Eval holds three parts that appear one by one, each with its example object: a stack of task cards (realistic tasks), a ruled card with a pass line (rule for good), a score dial. The driving-test example: a car on a short road with checkpoints, not a speech bubble about driving. | Eval; Realistic tasks; Rule for good; Score; Task | "An eval is a repeatable test"; "A driving test checks real driving"; "Task: One test case" | one brief |
| 7 | mechanism: stakes (click) | why it matters | `comparison` | The shop agent's chat bubble "Refund sent" appears with a green tick on the left card; on the right card, the payments record opens and shows no refund line; the tick on the left turns grey and the right card's empty line turns red. The changed meaning: what the agent said is not what happened. | Agent says; What changed; Refund sent; No refund made | "A shop agent says 'refund sent'"; "Agents act in the world, so a mistake can cost" | one brief, made up |
| 8 | mechanism: what evals give | three gifts and the launch gate | `process` | One eval run box in the centre; three objects travel dotted paths out of it in turn: a gate bar with a level line (launch decision), two version cards A and B with scores side by side (fair comparison), a written record doc (explain the choice). The gate bar lifts only when the score passes the level line. | Launch decision; Launch gate; Version A, Version B; Record | "A clear answer on whether to launch"; "Launch gate: A level of results" | one brief |
| 9 | mechanism: never done | evals keep running | `process` (loop) | A loop of four stations on a dotted circle: eval, launch, real use, new task; a marker travels it once. At real use, the closed-day booking from the cover appears and drops into the task stack as a new task card; the marker continues back to eval. | Eval; Launch; Real use; New task | "Evals keep running after launch, because real use" | one brief |
| 10 | summary | recap and tip | `summary` (4) | the points build one per line, then all stay lit; the clinic agent sits small at the side as the anchor | An agent acts in a loop with tools; An eval is a repeatable, scored test; A working demo is not evidence; Evals decide, compare, explain, and continue | scenes 4 to 9 | one brief |

The click sits on scene 7 (the agent's confident message against what really changed), earned by scenes 4 to 6. Closing tip for scene 10's last sentences: before the next demo, write down three tasks and what counts as success for each. No hand-off to another video.

Runtime estimate: cover about 150 words, agenda about 90, list about 60, content scenes about 140 to 170 each, summary about 110: about 1,200 words, near 7 minutes at 170 words a minute.

On-screen numbers: none beyond "five demo runs"; caption the cover "Made-up example". No survey figure ("If slides quote a survey... check the source" in the brief): none used.

MONITOR flags: none.
Pronunciations: none expected. Add "eval" (ee-VAL) to the `pronounce` map only if Edge reads it wrongly on the first scene.

## Deferred: no scene, no narration

None.
