# Segment 11: Criteria and Test Sets

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: Effort and Tokens. It closes on: tune effort before switching models, and a hand-off to writing the criteria that tell us any of this worked.
Next segment: Traces and Fixes. It opens on: case 14 failed, and nobody saved the run.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 8 | Write a short, concrete success criteria list to check an output in a few minutes, as well as a test set of at least 20 cases before adding features, run the agent against it and save the runs. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| 8. Evals and guardrails for this week: a first test set before features; saved runs (traces); checking runs against the test set | a first test set before features (with success criteria from LO8) | 11: 3 to 10 |

## Terms this segment defines

success criteria, test case, test set, eval.

## The experience it opens on

"it worked on the three things we tried".

## The segment

LOs: 8. Topic 8, subtopic a first test set before features, with success criteria from LO8. Job: define criteria, test case, test set and eval, turn a weak list into checkable lines, apply the rules, keep the model's self-check in its place, build twenty cases before the first feature, and show what a case holds. Opens on: "it worked on the three things we tried". Closes on: write the first five cases from real failures before writing the next feature, and a hand-off to saving runs and checking them. Folded in: good tasks are ones two experts would grade the same way (scene 9 narration). Running example: the shipment agent's cases; a data team's SQL questions.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | a vibe check | `cover` | Three prompts on screen each get a green tick; a new feature ships, and a fourth case nobody tried turns red; the question "How would we have known?" appears | Three tries ; New feature ; Fourth case ; Turns red | G "In plain language for functional professionals, an eval works like a structured mystery-shopper checklist..." | G |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear as each is spoken; the definitions chip shows four small pills for the terms | Define criteria, test case, test set, eval ; Weak criteria into checkable lines ; Self-check as a first pass ; Twenty cases before features ; What each case holds | this plan | none |
| 3 | teaching | terms defined | `definition` | A ring labelled eval holds three pills, each with its own example from the shipment agent: yes-or-no lines for success criteria, one input with its expected result for test case, a fixed stack of cases for test set; the ring closes as a bot run is graded line by line | Eval ; Success criteria ; Test case ; Test set | C "An eval is 'a test for an AI system...'"; C "Anthropic defines a **task** (inputs plus success criteria)..."; G "An evaluation (eval) is a repeatable test suite..." | all briefs |
| 4 | mechanism | criteria we can check | `comparison` | Left card holds the weak line "The report is accurate, well-cited and professionally formatted."; right card builds five checkable lines one by one: source file and cell, two decimals, nothing outside Q3 changed, urgent items first, one table in the review folder | Weak ; Rewritten ; Source and cell ; Two decimals ; Only Q3 changed ; Urgent first ; One table | S "A weak list and its rewrite..." | S (stated as practice) |
| 5 | mechanism | the rules | `process` | One criteria line travels along a dotted path through five gates, each lighting as it passes: one requirement, answerable yes or no, checked by looking or counting, under a minute, five to seven lines | One requirement ; Yes or no ; Look, count, search ; Under a minute ; Five to seven | S "One criterion, one requirement..." through "Keep the list to 5 to 7 lines..." | S (stated as practice) |
| 6 | mechanism | name the mistakes | `process` | A report document passes under a check line that reads "no numbers appear that are absent from the source files"; an invented figure is caught and flagged red | Report ; Source files ; Invented figure ; Check line | S "Name the mistakes you want to rule out..."; S "Cover both halves of an edit..."; S "Restate the stopping condition as a check..." | S |
| 7 | mechanism | the self-check is a first pass | `comparison` | Left card shows a bot reading its own output against the criteria and rating it too highly, labelled a first pass; right card shows a fresh session or a colleague grading the same output, with a person on anything that moves money or sends a message | First pass ; The audit ; Fresh grader ; A person | S "One more use for the list. Add 'Before you finish, verify your answer...'"; S "Never let the session that produced the work grade it..." | S |
| 8 | mechanism | twenty cases before features | `number` | The figure 20 counts up large, with "real failures" beneath it, and a tile quoting Anthropic that 20 to 50 simple tasks drawn from real failures is a great start; a bar shows mature suites growing past 100 | Twenty cases ; Real failures ; Before features ; Past 100 | C "'20-50 simple tasks drawn from real failures is a great start'..."; C "Anthropic recommends eval-driven development..."; G "his September 1, 2026 pipeline guide clarifies..." | C, G; the floor of twenty stated as practice, Anthropic named |
| 9 | mechanism, worked example | what a case holds | `excerpt` | Eight lines of JSON for one shipment agent case, with callouts on three line groups: the input about order 8812, the expected note naming both delay causes, and the check | Input ; Expected result ; Check ; Normal and awkward | C "Data: 25 SQL questions with known answers, graded by exact match."; O "create a *test set* of 20+ sample inputs covering normal and edge cases"; C "A good task is one where 'two domain experts would independently reach the same pass/fail verdict'" | C, O |
| 10 | click | the test set is easier to build now than later | `comparison` | Left card shows waiting for hundreds of cases, evals harder to reverse-engineer after launch; right card shows twenty cases from real failures written early; a tile quotes Hamel Husain: "Start with error analysis, not infrastructure." | Wait for hundreds ; Twenty from failures ; Build now ; Build later | G "Anthropic's Demystifying Evals for AI Agents observes that teams procrastinate..."; G "As Hamel Husain advises in his evaluation FAQ..." | G, C |
| 11 | summary, landing (beat) | recap | `summary` | Five points light one per line in the order taught, with the shipment agent's cases as a small anchor, then all light together | Criteria are yes-or-no, checked in a minute ; One requirement per line, mistakes ruled out ; Self-check is a first pass ; Twenty real cases before features ; Case holds input, expected, check | scenes 3 to 10 | none |

MONITOR flags: none.
Pronunciations: Hamel Husain (hah mel hoo sane); Q3 (Q three); SQL (sequel).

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
