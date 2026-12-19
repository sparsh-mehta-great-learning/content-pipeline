# Segment plan: Foundations and Prompting for Agents

Profile: `maia`. Unit folder: `module1`, Week 1. Inputs: `module1/module-inputs.md` (written by hand; topic 1 removed at gate 1; intake check clean). Briefs read: `module1/research/research-brief-claude.md` (C), `module1/research/research-brief-openai.md` (O), `module1/research/research-brief-gemini.md` (G), plus seed material `module-animator/profiles/maia/prompt-template-seed.md` (S). Reconciliation: `module1/animated-video/plan/reconciliation.md`.
Audience: a mixed cohort that builds agents for real work: functional professionals (operations, finance, HR, sales, support) automating team workflows; developers, data analysts and data scientists; technical leads, architects, technical PMs and delivery managers. All have used chat models. Most have not built an agent loop, written a harness or run an eval, and the functional professionals do not write code day to day.

Revision 4 (visual style and file layout): every scene is now one visual idea in the style of `ainp-video` (`references/scene-kinds.md`): a kind (cover, agenda, list, definition, comparison, process, number, excerpt, summary, close, landing), the one picture that builds, and its labels of one to four words, in place of the slide layouts and their phase-by-phase text. The spine, scene counts, beats, passages and provenance are unchanged. This file is now the module-level plan only; each segment has its own complete plan in `segment_plans/segment{M}.md`, and a segment's worker reads only that file.

Revision 3 (voice and narration style): the voice now runs at its natural pace, `+0%`, instead of `-10%`, so the profile plans at 170 words a minute (a measured 187 to 204 spoken, less the pauses) and not 150. Content scenes grow from 150 to 165 words to 170 to 190, so each still lasts about a minute. The narration follows `references/narration-style.md`: every content scene opens on the task or the situation, builds its example in versions, shows the failure before it says where a technique works and where it does not, names the term after the example, and asks and answers a question or two. The spine, the scenes and their order are unchanged from revision 2.

Revision 2, after gate 1 notes: (1) the old segment 1 (topic 1, what an agent is) is removed, and its essentials are folded in: the agent definition, chat against fixed workflow against agent, and why a fluent answer can be wrong open "The Agent Loop"; task against goal opens "Prompts as Code"; the fluent-answer point returns in "Knowing When to Stop". (2) Twelve videos of 10 to 12 minutes each. The profile's limits now read `segment_minutes: [10, 12]` and `content_scenes_max: 9`. Four topics are split in two, each half titled by its content: tools, prompt engineering, choosing models, evals.

The module is planned from the unit's learning outcomes and conceptual topics and teaches each topic formally: terms are defined on screen before use, the concept is built before the example, and every subtopic has a scene. Every segment runs on the frame cover, agenda, content, summary. Agenda and summary scenes run 20 to 60 seconds; content scenes 170 to 190 words; at most 9 content scenes per segment, cover included. Each scene is one visual idea, built in one to three phases.

Runtime arithmetic at 170 words a minute: nine content scenes at about 175 words (1,575), an agenda (about 95) and a summary (about 120) come to about 1,790 words, 10.5 minutes. The final segment carries eight content scenes plus the module close (about 130) and the landing (about 50): about 1,795 words, 10.6 minutes. The profile's window of 10 to 12 minutes is 1,700 to 2,040 words, so a segment has room for about 250 more words before it nears the cap.

Illustrative scenarios: narration introduces a brief's illustrative example as a case to picture, never as a reported event. Named studies and vendor figures are told as fact, with their date.

Example rule for this module: the deferred exercises are a refund decision agent, a leave request agent and an invoice status query agent. No worked example in any segment uses a refund decision, a leave request or a supplier invoice-status lookup, so no scene reads as the deferred work. The running example is an operations agent that explains late shipments.

Material note for the auditor: twelve videos of this length draw about 21,500 words of narration from briefs and seed totalling about 38,000 words. Every scene below names its passages; workers add depth from the named passages (the lead's decision, a second example for another reader, the line-by-line reading of on-screen code), never from outside them.

## Learning outcomes

| LO | After this module, a learner can | Taught in segments |
|---|---|---|
| 1 | Explain to a colleague why a fluent AI answer can still be wrong. | 1 (scene 5); 6 (scene 9) |
| 2 | Explain what an agent is (a model in a loop with tools and memory), tell a one-off prompt from a prompt for long-running delegated work or a fixed workflow, and label each a task or a goal. | 1 (scenes 4, 6); 8 (scenes 3, 4) |
| 3 | Trace one run of the agent loop in code: reason, call a tool, read the result, decide the next step, stop. | 1 |
| 4 | Write a complete G/T C S prompt for their own work, adding a stopping condition and/or a hand-back trigger when it is a goal, and keep an agent's system prompt as a versioned file recording why each change was made; and tell TCR (for task-oriented work) from GCS (for true goal-oriented agentic work). | 7; 8; 6 |
| 5 | Set up a project for a piece of their own work, state what each tool in it can read, do and remember, and specify a tool for the coding agent to build with its inputs, outputs, failure behaviour, and structured output a script can check. | 2; 3; 4 |
| 6 | Wrap an agent in a simple harness with step and cost limits and checks on inputs and outputs. | 5; 6 |
| 7 | Pick a model tier, effort level and token surface for a prompt or agent, and justify the choice on accuracy, cost and speed. | 9; 10 |
| 8 | Write a short, concrete success criteria list to check an output in a few minutes, as well as a test set of at least 20 cases before adding features, run the agent against it and save the runs. | 11; 12; 4 |
| 9 | Grade an output against their own criteria and, when it fails, fix the right thing: add context, raise effort, update the prompt or harness, or start a new conversation. | 12 |

LOs 4, 5 and 8 have verbs done in the deferred work ("write a complete G/T C S prompt for their own work", "set up a project", "write a test set"). The video teaches the concepts they rest on: the three blocks and why each exists, the task and goal forms, what a tool definition and a read, do and remember statement contain, what makes a criterion checkable, and why twenty cases come before the first feature.

## Topic coverage

| Topic (inputs' wording) | Subtopics | Segment, scenes |
|---|---|---|
| 1. The agent loop in code: reason; call a tool; read the result; decide the next step; stop | reason; call a tool; read the result; decide the next step; stop | 1: 7 (who does what), 8 (the five steps traced), 9 (the loop in code), 10 (loops fail in new ways). Folded in: 4 to 6 (agent definition, fluent answers, when an agent is worth it) |
| 2. Tools: tool definitions; input schemas; tool results; what happens when a tool fails | tool definitions; input schemas | 2: 3 to 10 |
| | tool results; what happens when a tool fails | 3: 3 to 10 |
| 3. Structured outputs: schemas the next step can check; handling malformed output | schemas the next step can check; handling malformed output | 4: 3 to 6 (schemas), 7 to 8 (malformed output), 9 to 10 (limits of a schema) |
| 4. A simple harness: the tools the agent may use; limits on steps, time and cost; checks on inputs and outputs | the tools the agent may use; limits on steps, time and cost; checks on inputs and outputs | 5: 4 (allowed tools), 5 and 6 (limits), 7 (checks), 8 to 10 (rules, trade-offs) |
| 5. Stop conditions: done; give up; hand back to a person | done; give up; hand back to a person | 6: 4 (done), 5 (give up), 6 (hand back), 7 to 10 |
| 6. Prompt engineering for agents: system prompts; instructions and examples; prompts kept as versioned code | system prompts; instructions and examples | 7: 3 to 10 |
| | prompts kept as versioned code (with G/T C S, task and goal, TCR and GCS from LO2 and LO4) | 8: 3 to 10 |
| 7. Choosing models: capability, cost and speed; when a smaller model is enough | capability, cost and speed; when a smaller model is enough | 9: 3 to 10 |
| | effort level and token surface (from LO7) | 10: 3 to 10 |
| 8. Evals and guardrails for this week: a first test set before features; saved runs (traces); checking runs against the test set | a first test set before features (with success criteria from LO8) | 11: 3 to 10 |
| | saved runs (traces); checking runs against the test set (with the fixes from LO9) | 12: 3 to 9 |

## Shape sheet

| Signal | Reading from the briefs |
|---|---|
| Framework cardinality | Loop: five steps; three parts (model, our code, messages list); three designs (chat, fixed workflow, agent). Tools: three parts of a definition; three questions per tool (read, do, remember); five parts of a tool spec. Tool results: three terms (result, error result, retry limit). Structured outputs: three failures removed; three malformed cases. Harness: four jobs. Stop: three exits. Prompts: three blocks (G/T C S); two forms (TCR, GCS); two kinds of work (task, goal). Models: four tiers; three settings (tier, effort, token surface); two strategies. Evals: four terms; three grader kinds; four fixes. |
| Terms to define | 1: chat, fixed workflow, agent, memory, tool call, tool result, messages list. 2: tool definition, input schema, tool call. 3: tool result, error result, retry limit. 4: structured output, schema, malformed output. 5: harness, allowed tools, limit, input and output check. 6: done, give up, hand back. 7: system prompt, instructions, examples. 8: task, goal, G/T C S, TCR, GCS, versioned prompt file. 9: model tier, list price, latency. 10: effort level, thinking tokens, token surface. 11: success criteria, test case, test set, eval. 12: trace, grader, trial. |
| Chronology | None earns a timeline. One dated moment: OpenAI's hosted prompt objects shut down on 30 November 2026 (segment 8, a caption and a clause). |
| Binaries | Likeliest words against ground truth (1). Narrow against broad tools (2). Raw dump against high-signal result; empty success against instructive error; client against hosted tools (3). Asking in words against structured mode; shape against truth (4). Prompt instruction against harness rule; tight against loose (5). Reversible and local against hard to reverse and shared; over- against under-escalation (6). Weak against strong instruction; voice against accuracy (7). Task against goal; TCR against GCS (8). Start small against start strong (9). Raise against lower effort (10). Weak against checkable criteria (11). Transcript against outcome (12). |
| Worked example | Running: an operations agent explaining why order 8812 missed its delivery promise (`get_order`, then `get_supplier_eta`, then stop; G), which becomes the shipment-delay agent that may read the carrier system and draft emails but not send them, stopping at 8 steps or $0.50 a case (C). Data: an analyst's SQL agent that reads a missing-column error and corrects its query (C, G); 25 SQL questions graded by exact match (C); 50,000 archived PDFs on batch pricing (G). Engineering: `run_tests` returning counts and the first failing assertion (C); a CI triage harness (C, G); a code-review prompt with three worked examples (C). Delivery decisions: 10,000 tickets priced per tier (G); CORE-Bench 42% to 95% (C). Seed: the weak criteria list and its rewrite; "process the 500 most recent shipments, then stop and report how many remain"; the five task and five goal examples. |
| Tensions and costs | Costs are a topic of their own in segments 9 and 10, and a scene in 5 (a limit's unit). Elsewhere a cost sentence on each lead's decision. |
| Reversal (click candidate) | One per segment, scene 10 (scene 9 in the final segment); reconciliation section 6, extended for the split segments (see each block). |
| Experience (opening) | 1 a confident answer about a company rule that turned out to be invented. 2 a lookup called with an order number nobody gave. 3 a timeout reported as "no such order". 4 a "here is your JSON" reply that broke the import. 5 a capable contractor who still gets a badge and a spending card. 6 delegating to a junior analyst. 7 a one-line prompt and an agent guessing the rest. 8 Friday's prompt fix that broke Monday's cases. 9 sorting mail with a senior trial attorney. 10 a two-line answer that cost more than a page. 11 "it worked on the three things we tried". 12 case 14 failed, and nobody saved the run. |
| Audience vocabulary ceiling | Taught then used: agent, tool, tool call, tool result, schema, JSON (named as "a description of the fields the next step expects"), structured output, harness, trace, eval, test set, grader, system prompt, effort, tier, token, G/T C S, TCR, GCS. Code on screen: five to fifteen lines; narration says what the lines do. Kept out: decoding grammars, tokenizer internals, OpenTelemetry, MCP as a term, SDK class names in narration (they may appear in on-screen code), "context rot" as a term, sampling. "Assistant" only for plain chat. |

## Spine

12 segments, in the inputs' order; four topics split by content. Every segment: cover, agenda, content, summary.

| # | Title | Job | LOs | Scenes | Est. minutes |
|---|---|---|---|---|---|
| 1 | The Agent Loop | introduction and process walkthrough <- topic 1, with the folded agent definition, Kalai et al. on fluent errors, the order 8812 trace, the loop excerpt, ReAct's failure analysis | 1, 2, 3 | 11 | 10.5 |
| 2 | Defining a Tool | definition and mechanism <- topic 2, first half: tool definitions, descriptions, schemas, read, do and remember, tool specs, Anthropic's time on tools | 5 | 11 | 10.5 |
| 3 | When Tools Fail | mechanism and costs <- topic 2, second half: tool results, high-signal results, error results, retries, untrusted text, hosted tools, the AT-AT result | 5 | 11 | 10.5 |
| 4 | Answers as Data | mechanism <- topic 3: structured output, schema in code, malformed cases, shape against truth, reason then format | 5, 8 | 11 | 10.5 |
| 5 | Building the Harness | framework and decision <- topic 4: four jobs, allowed tools, limits in code, units, checks, rules in code, trade-offs, CORE-Bench | 6 | 11 | 10.5 |
| 6 | Knowing When to Stop | framework and decision <- topic 5: done, give up, hand back, the reversible rule, escalation balance, the booked flight | 4, 6, 1 | 11 | 10.5 |
| 7 | Instructions and Examples | deep dive <- topic 6, first half: system prompts, instructions with reasons, literal following, examples, role and the colleague test, context and caching, whack-a-mole | 4 | 11 | 10.5 |
| 8 | Prompts as Code | framework and worked example <- topic 6, second half: task and goal, G/T C S, TCR and GCS, stop and hand-back lines, versioned prompt files, the task that becomes a goal | 2, 4 | 11 | 10.5 |
| 9 | Tiers and Prices | decision and costs <- topic 7, first half: capability, cost and speed; four tiers; 10,000 tickets; cost per completed task; strategies; routing; the jagged frontier | 7 | 11 | 10.5 |
| 10 | Effort and Tokens | decision and costs <- topic 7, second half: effort, thinking tokens, the resent conversation, when to raise or lower effort, cheap-first reruns, length limits, overthinking | 7 | 11 | 10.5 |
| 11 | Criteria and Test Sets | framework <- topic 8, first half: success criteria, their rules, the self-check, twenty cases before features, what a case holds, building before launch | 8 | 11 | 10.5 |
| 12 | Traces and Fixes | synthesis <- topic 8, second half: saved runs, graders, variance, the four fixes, a fresh conversation, the wrong grader; module close | 8, 9 | 12 | 10.6 |

Total: 133 scenes, about 126 minutes of narration.

## Segment plans

One file per segment in `segment_plans/`, each complete for its own segment. A segment's worker reads its file and nothing else from this plan. This file holds the module-level plan only.

| # | Segment plan | Scenes, estimated length |
|---|---|---|
| 1 | [The Agent Loop](segment_plans/segment1.md) | 11 scenes, 10.5 min |
| 2 | [Defining a Tool](segment_plans/segment2.md) | 11 scenes, 10.5 min |
| 3 | [When Tools Fail](segment_plans/segment3.md) | 11 scenes, 10.5 min |
| 4 | [Answers as Data](segment_plans/segment4.md) | 11 scenes, 10.5 min |
| 5 | [Building the Harness](segment_plans/segment5.md) | 11 scenes, 10.5 min |
| 6 | [Knowing When to Stop](segment_plans/segment6.md) | 11 scenes, 10.5 min |
| 7 | [Instructions and Examples](segment_plans/segment7.md) | 11 scenes, 10.5 min |
| 8 | [Prompts as Code](segment_plans/segment8.md) | 11 scenes, 10.5 min |
| 9 | [Tiers and Prices](segment_plans/segment9.md) | 11 scenes, 10.5 min |
| 10 | [Effort and Tokens](segment_plans/segment10.md) | 11 scenes, 10.5 min |
| 11 | [Criteria and Test Sets](segment_plans/segment11.md) | 11 scenes, 10.5 min |
| 12 | [Traces and Fixes](segment_plans/segment12.md) | 12 scenes, 10.6 min |

## Deferred

From `module1/module-inputs.md`. None gets a scene or narration; another process plans and builds them.

- Hands-on exercises: 1. Refund Decision Agent. 2. Harness Stress Test.
- Take-home: 1. Leave Request Agent.
- Mentored Learning Session (MLS) Case Studies: 1. Choosing the Model for an Invoice Query Agent.

Brief and seed passages that describe a learner exercise, also deferred:
- C "For LO5, learners write a three-line card per tool (what it can read, do and remember), then hand the Section 3 tool spec to the coding agent to build." The video teaches what the card and the spec contain (segment 2, scenes 7 and 9), never the act of writing them.
- C "Learners run both against the same eval set and compare accuracy, cost and latency."
- S "Success Criteria Planner" (the paste-in planner) and S "Prompt Planner [OPTIONAL]" (the grilling prompt).
- C "Anthropic also notes that product managers and salespeople 'can use Claude Code to contribute an eval task as a PR'" (tool setup, not taught here).

## Module close (final segment only)

- Big idea, stated once: An agent is a model in a loop that our code bounds, and we trust it as far as its saved test runs show.
- After this module, a functional professional can, in their team's workflow: write a goal with a stopping condition and a hand-back trigger, and a criteria list they can check in minutes.
- After this module, a developer, analyst or data scientist can, in code: write the loop, a strict tool, a schema check and a harness with step and cost limits, and run it against twenty saved cases.
- After this module, a technical lead or delivery manager can decide: which work gets an agent, on which tier and effort, with which hand-back line, from the cost per completed task in saved runs.
- Landing line: Before the next feature, run the twenty cases again. It takes less time than explaining afterwards why nobody did.

## Checks run before presenting this plan

- [x] every conceptual topic has a segment, in the inputs' order; four topics are split by content, titled by content, and no segment carries two topics
- [x] every subtopic has a scene (topic coverage table); every learning outcome has a segment
- [x] every segment has a cover, an agenda as scene 2, at most 9 content scenes including the cover, and a summary (segment 1: cover, objectives and seven teaching scenes make nine; segment 12: eight)
- [x] every agenda's definitions item names its terms
- [x] every scene names a kind, one visual idea and its labels (one to four words; up to eight for the agenda, list, summary and close lines); every segment has its own file in `segment_plans/`
- [x] no scene breaks a rule in the profile's `writing.md` (no course label; agent and assistant per the vocabulary rule; framework names exact; TCR and GCS not expanded)
- [x] segment 1 scene 1 names an experience, not a product; segment 1 carries the module objectives scene
- [x] every scene names a brief passage by its first words, not a heading (agenda, objectives, summary, close and landing excepted)
- [x] one `landing` scene, on the module's last scene
- [x] every MONITOR claim on a scene is marked here
- [x] each segment within the profile's runtime limits (10 to 12 minutes) by the runtime arithmetic
- [x] every deferred item is listed under "Deferred"; no scene and no narration carries one
