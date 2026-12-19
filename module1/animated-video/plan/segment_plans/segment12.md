# Segment 12: Traces and Fixes

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: Criteria and Test Sets. It closes on: write the first five cases from real failures before writing the next feature, and a hand-off to saving runs and checking them.
Next segment: none: this is the final segment, so it carries the module close and the landing.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 8 | Write a short, concrete success criteria list to check an output in a few minutes, as well as a test set of at least 20 cases before adding features, run the agent against it and save the runs. |
| 9 | Grade an output against their own criteria and, when it fails, fix the right thing: add context, raise effort, update the prompt or harness, or start a new conversation. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
|  | saved runs (traces); checking runs against the test set (with the fixes from LO9) | 12: 3 to 9 |

## Terms this segment defines

trace, grader, trial.

## The experience it opens on

case 14 failed, and nobody saved the run.

## The segment

LOs: 8, 9. Topic 8, subtopics saved runs (traces) and checking runs against the test set, with the fixes from LO9. Job: define trace, grader and trial, save every run, choose graders, allow for run-to-run variation, match each failure to the right fix, start fresh when a thread derails, and show that the grader can be wrong. Opens on: case 14 failed, and nobody saved the run. Closes on: the summary, the module close and the landing. Folded in: tracing on by default in OpenAI's SDK, sensitive data included (scene 4 narration). Running example: the shipment agent's twenty cases.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | a failure nobody can explain | `cover` | A results row of twenty cases shows one red case, number 14; a click on it opens an empty panel; the question "What would we need to see to fix it?" appears | Twenty cases ; Case 14 ; Nothing saved | O "A common oversight is not saving runs systematically..."; G "Evals break down when teams score only the agent's final prose..." | O, G |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear as each is spoken; the definitions chip shows three small pills for the terms | Define trace, grader, trial ; Save every run with prompt version ; Choose code, model or human graders ; Allow for runs that vary ; Match each failure to its fix | this plan | none |
| 3 | teaching | terms defined | `definition` | Three pills, each with its own example: a saved run of messages, tool calls and results for trace, a scorer sitting beside a run for grader, and one attempt at one case with a second attempt differing for trial | Trace ; Grader ; Trial ; Saved run ; One attempt | C "Anthropic defines a **task**... a **trial**... a **grader**... a **transcript**..."; G "logs the full transcript/trace (every message, reasoning block..." | C, G |
| 4 | mechanism | save every run | `excerpt` | About twelve lines of the eval runner in a panel, with four callouts appearing as the voice reaches each group: load and assert at least twenty cases, run each case, grade it against the criteria, write one saved line with prompt version and transcript | Twenty cases first ; Run each case ; Grade against criteria ; Save the trace | C the eval excerpt and "`cases.jsonl` is the test set..."; C "OpenAI's Agents SDK saves runs automatically..." | C |
| 5 | mechanism | graders | `comparison` | Three rows on one board, each a grader with a strength chip and a cost chip: code is fast, cheap, objective but brittle; model is flexible but varies and needs checking against people; human is the gold standard but expensive and slow | Code ; Model ; Human ; Brittle ; Expensive and slow | C "Choose a grader type. Code graders are 'Fast', 'Cheap', 'Objective' but 'Brittle'..."; G "Graders come in two main types..." | C, G |
| 6 | mechanism | runs vary | `number` | A ring fills to 75% for one trial passing; three rings in a row multiply down and the figure counts to about 42% for all three passing; a tile reads "One passing run is a sample, so each case runs more than once." | One trial 75% ; Three in a row ; About 42% | C "Agents vary run to run: at a 75% per-trial success rate..." | C |
| 7 | mechanism | fix the right thing | `process` | A failed trace travels to a fork with the lede "Did it not know enough, or did it not try hard enough?" and lights one of four fixes: add context, raise effort, update the prompt or harness, start a new conversation | Add context ; Raise effort ; Update prompt ; New conversation | S "Anthropic's Claude Code team frames the choice as one question..."; G "Crucially for LO9, inspecting why a trace failed points to the right fix..."; C "A failure traced to a missing table description is fixed by adding context..." | S, G, C |
| 8 | mechanism | start fresh | `comparison` | Two bars: requirements dripped across a multi-turn chat reach 39% lower performance on average across 15 models, while the same requirements in one clean prompt recover 95.1% of single-turn performance (Laban et al., 2025); MONITOR caption: a controlled simulation where the user never corrected wrong assumptions | Dripped over turns ; One clean prompt ; 39% lower ; 95.1% recovered | G "Furthermore, in a May 2025 preprint (arXiv:2505.06120)..."; G "Laban et al. (2025) found that consolidating sharded requirements..."; S "The 'two corrections then restart' rule..." | G, S; MONITOR |
| 9 | click | the grader can be wrong | `comparison` | Left card shows the agent's answer "96.12" crossed out by the grader against the expected "96.124991", the rigidity behind Opus 4.5 first scoring 42% on CORE-Bench; right card shows the tile quoting Anthropic: "it's often better to grade what the agent produced, not the path it took."; MONITOR caption on the benchmark | Agent answer ; Expected answer ; Grader rejects ; Grade the output | C "Rigid graders reject valid answers..."; C "Quotable: 'it's often better to grade what the agent produced...'" | C; MONITOR |
| 10 | summary, landing (beat) | recap | `summary` | Five points light one per line in the order taught, with the twenty cases as a small anchor, then all light together | Every run saved with its prompt version ; Code brittle, model flexible, human gold ; One pass is a sample ; Context, effort, or fresh start ; When a case fails, check the grader | scenes 3 to 9 | none |
| 11 | module close | the module's three readers | `close` | Three columns, one per reader, each building one takeaway line, then a band beneath states the big idea: An agent is a model in a loop that our code bounds, and we trust it as far as its saved test runs show. | Write a goal and a checkable criteria list ; Run the loop against twenty saved cases ; Decide tier, effort, hand-back from saved runs | this plan, segments 1 to 12 | none |
| 12 | landing | one small thing to do | `landing` | A small observation built clause by clause, then held: before the next feature, run the twenty cases again, which takes less time than explaining afterwards why nobody did | Before the next feature ; Run the twenty cases ; Less time than explaining | this plan | none |

MONITOR flags: Laban et al. 39% and 95.1% (scene 8); CORE-Bench (scene 9).
Pronunciations: Laban (lah ban); Opus (oh pus); CORE-Bench (core bench).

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

## Module close

- Big idea, stated once: An agent is a model in a loop that our code bounds, and we trust it as far as its saved test runs show.
- After this module, a functional professional can, in their team's workflow: write a goal with a stopping condition and a hand-back trigger, and a criteria list they can check in minutes.
- After this module, a developer, analyst or data scientist can, in code: write the loop, a strict tool, a schema check and a harness with step and cost limits, and run it against twenty saved cases.
- After this module, a technical lead or delivery manager can decide: which work gets an agent, on which tier and effort, with which hand-back line, from the cost per completed task in saved runs.
- Landing line: Before the next feature, run the twenty cases again. It takes less time than explaining afterwards why nobody did.
