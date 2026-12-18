# Segment 9: Tiers and Prices

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: Prompts as Code. It closes on: write the reason next to the change before saving, and a hand-off to choosing which model reads the prompt.
Next segment: Effort and Tokens. It opens on: a two-line answer that cost more than a page.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 7 | Pick a model tier, effort level and token surface for a prompt or agent, and justify the choice on accuracy, cost and speed. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| 7. Choosing models: capability, cost and speed; when a smaller model is enough | capability, cost and speed; when a smaller model is enough | 9: 3 to 10 |

## Terms this segment defines

model tier, list price, latency.

## The experience it opens on

sorting mail with a senior trial attorney.

## The segment

LOs: 7. Topic 7, subtopics capability, cost and speed, and when a smaller model is enough. Job: define tier, list price and latency, show the four tiers and the price spread on one workload, price per completed task, choose a starting strategy, route by difficulty, and show that a bigger model does not rescue work outside its reach. Opens on: sorting mail with a senior trial attorney. Closes on: price one month of the workload on two tiers before choosing, and a hand-off to effort and tokens. Folded in: names change, tiers last (scene 4 narration); batch pricing (scene 9 narration). Running example: 10,000 tickets a month.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | the bill for a simple job | `cover` | Tickets drop into two trays, billing and shipping, and a large bill arrives beside them; the question "Which model is enough?" lands | Sorted tickets ; The bill ; Which model? | G "In plain language, sending a frontier reasoning model at maximum effort to sort emails..." | G |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear one per spoken item; the first chip shows three term pills | Define model tier, list price, latency ; Compare four tiers on price, speed ; Price one monthly workload per tier ; Start small or start strong ; When a smaller model is enough | this plan | none |
| 3 | teaching | terms defined | `definition` | Three small term pills, each with an example: a four-step ladder (model tier), a price tag reading dollars per million tokens with input and output priced apart (list price), a stopwatch beside a fast bot (latency); each term appears as the voice names it | Model tier ; List price ; Latency ; Small to frontier ; Per million tokens ; Time to answer | C "Choosing a model means three settings..."; S "Learn the tiers (small, middle, top, frontier) rather than the names."; O "Choosing a model for an agent involves balancing **accuracy (capability)**, **cost**, and **latency (speed)**." | C, O, S |
| 4 | mechanism | the four tiers | `comparison` | A ladder of four rows built one per line, frontier, top, middle, small; each row shows its model, its price in and out, and a speed bar that lengthens down the ladder; MONITOR caption on prices and names | Frontier ; Claude Fable 5.2 ; $8 in, $40 out ; Top ; Claude Opus 5.5 ; $4 in, $20 out ; Middle ; Claude Sonnet 5.5 ; $2 in, $10 out ; Small ; Claude Haiku 5.5 ; $0.10 in, $0.50 out ; MONITOR prices and names | C "Anthropic's current models, with list prices..."; G "Current primary pricing pages..."; S "Expect the names to change." | C, G; MONITOR |
| 5 | mechanism | output costs more | `number` | The figure "80 times" counts up between two output bars, frontier at $40 and small at $0.50, the long bar dwarfing the short one; MONITOR caption on prices | 80 times ; Frontier output ; Small output ; MONITOR prices | C "Output tokens on the top tier cost 80 times those of the bottom tier at both vendors..."; G "which providers bill at the output rate, 5x the input rate..." | C, G; MONITOR |
| 6 | mechanism, worked example | one workload, three tiers | `process` | A stack of 10,000 tickets at 1,500 input and 400 output tokens each travels a dotted path through three tier stations, and a bill tag appears at each: small tier $3.50 a month, top tier $140, frontier tier $280; a tile reads "The same month of work costs eighty times more on the frontier tier."; MONITOR caption on prices | 10,000 tickets ; Small tier ; Top tier ; Frontier tier ; MONITOR prices | G "In Support Operations (functional example), a team processing 10,000 tickets..." | G; MONITOR |
| 7 | mechanism | cost per completed task | `comparison` | Two bills face each other: a cheap model's price per token looks small, but it needs three runs and a human fix, so its cost per completed task stacks above the one-run model's | Per token ; Per completed task ; Three runs ; Human fix | S "Compare models on cost per completed task, not cost per token."; G "A technical lead must evaluate cost per completed task..." | S, G |
| 8 | mechanism | two starting strategies | `comparison` | Two paths face each other: start small, a bot on the small tier upgrades only where tests show a gap; start strong, a bot on a strong tier is swapped down where tests still pass; a tile reads "Tasks start in the middle tier, goals start at the top." | Start small ; Start strong ; Routine work ; Goals | C "Anthropic describes an efficiency-first path..."; G "reinforcing OpenAI's pragmatic sequence..."; S "Tasks start in the middle tier and goals start at the top..." | C, G, S |
| 9 | mechanism, worked example | route by difficulty | `process` | 50,000 archived PDFs flow overnight to the small tier on batch pricing, a schema check follows, passes are filed, and only schema failures escalate to a stronger tier | Easy items ; Small tier ; Schema check ; Stronger tier ; Batch halves rates | C "Routing easy questions to smaller models and hard ones to capable models is a documented workflow pattern..."; G "In Data Engineering (technical example), an overnight job extracting structured fields from 50,000 archived PDFs..."; S "FrugalGPT matched GPT-4 accuracy with up to 98 percent lower cost..." | C, G, S |
| 10 | click | a bigger model does not rescue work outside its reach | `number` | The figure 19% counts up as a consultant doc moves into a task just outside the model's reach: with AI, 758 BCG consultants were that much less likely to reach a correct answer | 19% ; 758 consultants ; Outside its reach | S "A bigger model does not rescue a task outside the frontier. In the field experiment on 758 BCG knowledge workers..."; C "A smaller model is 'enough' only when your own eval says so." | S, C |
| 11 | summary, landing (beat) | recap | `summary` | The five points build one per line in the order taught, with the ticket stack as a small anchor, then all light | Tiers trade capability for price, speed ; Frontier output costs eighty times small ; Compare cost per completed task ; Start small or strong, route down ; Smaller is enough when tests say so | scenes 3 to 10 | none |

MONITOR flags: all model names and prices (scenes 4, 5, 6).
Pronunciations: Claude (clawd); Fable (fay bull); Opus (oh pus); Sonnet (the ordinary word); Haiku (high koo); FrugalGPT (frugal G P T); GPT-4 (G P T four); BCG (B C G).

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
