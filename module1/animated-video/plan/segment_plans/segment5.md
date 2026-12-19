# Segment 5: Building the Harness

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: Answers as Data. It closes on: open one output and ask whether every field could have been invented, and a hand-off to the code around the model that decides what it may do and spend.
Next segment: Knowing When to Stop. It opens on: delegating to a junior analyst.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 6 | Wrap an agent in a simple harness with step and cost limits and checks on inputs and outputs. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| 4. A simple harness: the tools the agent may use; limits on steps, time and cost; checks on inputs and outputs | the tools the agent may use; limits on steps, time and cost; checks on inputs and outputs | 5: 4 (allowed tools), 5 and 6 (limits), 7 (checks), 8 to 10 (rules, trade-offs) |

## Terms this segment defines

harness, allowed tools, limit, input and output check.

## The experience it opens on

a capable contractor who still gets a badge and a spending card.

## The segment

LOs: 6. Topic 4, all subtopics. Job: define the harness by its four jobs, take each job in turn with the shipment agent, show why a limit needs its unit and why rules live in code, weigh guardrail depth, and show the cost of over-constraint. Opens on: a capable contractor who still gets a badge and a spending card. Closes on: write the cost limit in dollars next to the step limit, and a hand-off to the three ways a run ends. Folded in: multi-agent hand-offs skipping guardrails (scene 8 narration). Running example: the shipment-delay agent.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | the contractor's badge | `cover` | A contractor person object stands with a badge, a spending card marked with a daily cap and an approved list appearing beside it; the question "What stops an agent, and who decides what it may touch?" settles beneath | Contractor ; Badge ; Spending card ; Approved list | G "In plain language for functional professionals, if the model is a capable contractor..."; O "We set a maximum number of steps or tokens so the agent can't loop forever..." | G, O |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear one per spoken item; the first chip carries four small pills for the four terms it defines | Allowed tools, step limit, time-cost limits, input-output checks ; Choose which tools the agent may use ; Set limits in code, each with its unit ; Check what comes in and goes out ; Weigh tight limits against loose ones | this plan | none |
| 3 | teaching | terms defined | `definition` | A bot sits inside a ring, the harness; three gates on the ring light in turn, each with its pill and a tiny example: a tool list for allowed tools, a turn counter and a dollars meter for limits, a screen on the way in and out for input and output checks | Harness ; Allowed tools ; Limits ; Input and output checks | C "A harness is the code around the model..."; C "A harness does four jobs..."; G "An agent harness (also called a scaffold)..." | all briefs |
| 4 | mechanism | allowed tools | `comparison` | Two cards for the shipment agent: Allowed holds "Read carrier system" tagged low and "Draft customer email" tagged medium, Not allowed holds "Send email" and "Issue a credit" both tagged high; the one sentence "Risk follows from access, reversibility and money, so the list follows from risk." lands last | Allowed ; Not allowed ; Read carrier system ; Draft customer email ; Send email ; Issue credit | C "Operations: a shipment-delay agent may read the carrier API and draft emails but not send them."; G "gates every tool through allow/deny lists, risk tiers (low, medium, or high..."; O "If you forget to restrict tools, the agent might use anything by default..." | C, G, O |
| 5 | mechanism, worked example | limits in code | `excerpt` | A code panel of about ten lines: MAX_STEPS, MAX_COST, MAX_SECONDS = 8, 0.50, 120, then ALLOWED = {...}, the cost tally per call, and hand back on any limit; one callout per line group, ending on the shipment agent stopping at 8 steps or $0.50 a case | The limits ; The allowed list ; Cost tally ; Hand back | C the harness excerpt; C "The constants are the limits, `ALLOWED` filters the toolset..."; O "Set a deadline and a maximum number of function calls..." | C, O |
| 6 | mechanism | a limit needs its unit | `comparison` | Two meters side by side while the bot loops: the turn limit counts steps and stops at 8 whatever it spends, the cost limit multiplies tokens by list price ($2 in, $10 out per million on Claude Sonnet 5.5) and checks every step; the one sentence "A turn limit alone does not cap cost." lands last; MONITOR caption on the price | Turn limit ; Cost limit ; Steps ; Dollars | C "A limit is only as good as its unit..."; C "the loop charges each call at list price..."; G "for multi-step production runs, teams check cumulative spend inside per-step hooks..." | C, G; MONITOR price |
| 7 | mechanism | input and output checks | `process` | A request doc moves along a dotted path through an input check (length, relevance, injection), the agent loop, then an output check (schema, personal data, secrets); a CI triage example turns away an input over 20,000 characters and blocks an output holding a secret | Input check ; Agent loop ; Output check ; 20,000 characters | G "Before the first model call, input guardrails screen for relevance..."; C "Engineering: a CI triage agent runs in a container..."; G "OpenAI's Practical Guide to Building Agents likewise emphasizes layered defense..." | C, G |
| 8 | mechanism | rules live in code | `process` | A bot walks a dotted path to an action: a prompt instruction is a note on the path that the bot steps around, then a harness rule is a locked gate on the same path that the bot cannot pass; the quote "Memory is context, not law. A hook is law." appears with its speaker Kevin Welter | Prompt note ; Locked gate ; Stepped around ; Blocked | G "Production engineering evidence underscores why deterministic harnesses..."; G "Harnesses break down when teams treat instructions inside a system prompt..." | G |
| 9 | mechanism | guardrail depth | `comparison` | Two cards: rule-based checks (length, patterns, allowed lists, turn caps) show a near-zero latency and cost tag, model-based checks (relevance, safety classifiers) show a flexible tag and a second model call added in a separate step | Rule-based checks ; Model-based checks ; Near-zero cost ; Extra model call | G "A technical lead must weigh guardrail depth against latency, cost, and user friction..."; C "The input check matters because tool content can carry indirect prompt injection." | G, C |
| 10 | click | over-constraint hides capability | `number` | One figure counts up: the CORE-Bench score for Opus 4.5 rises from 42% with the tight scaffold to 95% after a less constrained scaffold and grading fixes; the sentence "Limits protect the budget, and limits set too tight hide what the model can do." lands last; MONITOR caption on the benchmark | Tight scaffold ; Looser scaffold | C "It also reports that a less constrained scaffold plus grading fixes moved Opus 4.5..."; C "Choose tight or loose limits..."; G "Overly tight turn or budget caps prematurely abort valid multi-step work..." | C (one brief); MONITOR |
| 11 | summary, landing (beat) | recap | `summary` | Five takeaway lines build in the order taught, then all light; the ringed bot from scene 3 sits small beside them as the anchor | The harness sets tools, steps, time and money ; The allowed list follows from risk ; Cost gets its own limit in dollars ; Checks live in code, not prompts ; Set limits by testing, not guessing | scenes 3 to 10 | none |

MONITOR flags: Claude Sonnet 5.5 price $2 / $10 per million (scene 6); CORE-Bench 42% to 95% (scene 10).
Pronunciations: Claude (clawd); Sonnet (the ordinary word); Opus (oh pus); CORE-Bench (core bench); Kevin Welter; CI (C I).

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
