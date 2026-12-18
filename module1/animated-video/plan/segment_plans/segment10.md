# Segment 10: Effort and Tokens

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: Tiers and Prices. It closes on: price one month of the workload on two tiers before choosing, and a hand-off to effort and tokens.
Next segment: Criteria and Test Sets. It opens on: "it worked on the three things we tried".
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 7 | Pick a model tier, effort level and token surface for a prompt or agent, and justify the choice on accuracy, cost and speed. |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
|  | effort level and token surface (from LO7) | 10: 3 to 10 |

## Terms this segment defines

effort level, thinking tokens, token surface.

## The experience it opens on

a two-line answer that cost more than a page.

## The segment

LOs: 7. Topic 7, effort level and token surface (from LO7). Job: define effort, thinking tokens and token surface, show what effort changes, what thinking and a long thread cost, when to raise or lower effort, run cheap first, control length, and show that more thinking can lower accuracy. Opens on: a two-line answer that cost more than a page. Closes on: tune effort before switching models, and a hand-off to writing the criteria that tell us any of this worked. Folded in: reference files by path (scene 9 narration); disable unused tools (scene 9 narration). Running example: the shipment agent's daily summary.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | hidden spend | `cover` | A short two-line answer from the shipment agent's daily summary sits on screen; beneath it a long hidden block labelled thinking unfolds, and a token meter climbs past the answer; the question "What are we paying for?" appears | Visible answer ; Hidden thinking ; Token meter | S "Most of what a reasoning model spends is invisible in the chat window..."; S "OpenAI's help centre says reasoning tokens 'are billed as output tokens'..." | S |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear as each is spoken; the definitions chip shows three small pills for the terms | Define effort level, thinking tokens, token surface ; What effort changes, what thinking costs ; Why a long thread costs more ; When to raise or lower effort ; Does more thinking help | this plan | none |
| 3 | teaching | terms defined | `definition` | Three pills, each with its own example: a dial from low to max for effort level, a hidden block billed as output for thinking tokens, and a bot call with everything going in and out boxed for token surface | Effort level ; Thinking tokens ; Token surface ; Low to max ; Billed as output | C "Claude's `output_config.effort` takes low, medium, high, xhigh or max..."; G "(Because the course phrase 'token surface' does not appear as a standard vendor term..."; S "Thinking is billed as output." | C, G, S; token surface stated as practice |
| 4 | mechanism | what effort changes | `comparison` | Two cards face each other on the same prompt: low effort reads one file, calls one tool, checks once; high effort reads many files, calls more tools, checks again, and a counter shows roughly seven times the tokens; MONITOR caption on effort names and the figure | Low effort ; High effort ; Files read ; Tools called ; Seven times the tokens | S "Know what the dial controls. In Claude, effort is not only thinking length..."; C "It is 'a behavioral signal, not a strict token budget'..."; S "Leave the default on..." | C, S; MONITOR |
| 5 | mechanism | thinking costs | `comparison` | Two bars for one simple drawing request: a short bar of 3,223 visible tokens beside a very long bar of 22,276 hidden reasoning tokens (Simon Willison, local model, August 2026) | Visible output ; Hidden reasoning ; 3,223 tokens ; 22,276 tokens | S "Simon Willison's write-up of a local model gives the scale of the gap..."; S "Epoch AI's measurement across benchmark runs found reasoning models emit around 8x..." | S |
| 6 | mechanism | the thread is resent | `process` | A chat thread grows turn by turn, and at each turn a stack of documents is carried back to the model; turn 40 re-reads the 39 before it, and ten turns in one thread cost about 5.5 times ten one-turn chats | Turn 1 ; Turn 40 ; Resent every turn ; 5.5 times the cost | S "Every turn re-sends the whole conversation..."; S "Start a new conversation for each piece of work..." | S |
| 7 | mechanism | raise or lower effort | `comparison` | Two cards: raise effort for planning, multistep problems, document analysis and hard debugging; lower it for extraction, formatting, classification and short rewrites | Raise effort ; Lower effort ; Planning ; Hard debugging ; Extraction ; Classification | S "Raise effort for the cases where thinking is shown to help..."; S "Lower effort for extraction, formatting, classification and short rewrites..." | S |
| 8 | mechanism, worked example | run cheap first | `process` | Three nodes in a row, a bot runs every case at low effort, a check against the criteria marks the failures, and only those cases rerun at high effort; the pass rate holds at about half the cost, and a tile reads "Tune effort before switching models," attributed to Anthropic | Run all low ; Check criteria ; Rerun failures high ; Half the cost | S "Run cheap first and re-run failures at high when the output is checkable..."; C "'Tuning effort is often a better lever than switching models'" | S, C |
| 9 | mechanism | length is the cheap lever | `comparison` | Two bars: halving the output tokens halves the response time, while halving the prompt saves only 1 to 5 percent (OpenAI) | Halve the output ; Halve the prompt ; About half ; 1 to 5 percent | S "Set the output length in the prompt..."; S "Reference files by path rather than pasting them."; S "Disable web search, Research and connectors you will not use..." | S |
| 10 | click | more thinking, worse answers | `comparison` | Left card shows the expectation, more thinking giving a better answer; right card shows a bot spending 1,953% more tokens on "2 + 3" and abandoning a correct answer | Expected ; Found ; More thinking ; 1,953% more tokens | S "That last symptom is not anecdote. A 2026 ACL study found..."; S "Do not use max. The overthinking evidence is consistent across three years..."; G "Model selection breaks down when teams optimize prematurely..." | S, G |
| 11 | summary, landing (beat) | recap | `summary` | Five points light one per line in the order taught, with the shipment agent's daily summary as a small anchor, then all light together | Effort level and token surface set every call ; Higher effort reads, calls, checks more ; Fresh conversation for each piece of work ; Run cheap first, rerun failures high ; Tune effort before switching models | scenes 3 to 10 | none |

MONITOR flags: effort level names, defaults and the seven-times figure (scene 4).
Pronunciations: Simon Willison; Epoch AI (eh pock A I); ACL (A C L).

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
