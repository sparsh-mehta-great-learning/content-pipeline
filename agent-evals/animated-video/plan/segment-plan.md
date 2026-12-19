# Segment plan: Agent Evaluations

> Module-level plan. The segment blocks live in `segment_plans/segment{M}.md`; this file never holds them.

Profile: `agent_evals`. Unit folder: `agent-evals`, Module 1. Inputs: `agent-evals/module-inputs.md` (written word for word from the Google Doc "Agent Evaluations - AI Teacher"). Briefs read: `agent-evals/research/research-brief-agent-evals-doc.md` (the same doc). Reconciliation: `agent-evals/animated-video/plan/reconciliation.md`.
Audience: functional professionals whose teams use agents, developers and analysts, and technical leads and product managers who decide whether an agent ships. Most have never written or run an agent eval.

The module has one segment per video in the doc, titled exactly as the doc names it, in the doc's order. Each video stands on its own (the doc says so of every video): each defines its own terms, and its summary closes on a practical tip with no hand-off to the next video. Every segment runs on the frame cover, agenda, content, summary; the final video (Video 18) ends summary, module close, landing.

**Build order (user's instruction, 2026-12-17):** Video 1 is planned in full and built first. The user watches it and approves it, or sends notes. Only then are Videos 2 to 18 planned scene by scene and built, carrying any changes from Video 1's review.

## Spine

18 segments, one per video. Each line: job <- the doc's parts for that video.

| # | Title (the doc's exact name) | Job <- parts | Plan |
|---|---|---|---|
| 1 | What agent evaluation means and why it matters | introduction and definition <- what an agent is; what an evaluation is; why it matters; what evals give a team | [segment1.md](segment_plans/segment1.md): 10 scenes, about 7 min |
| 2 | Why agents are hard to test | mechanism <- ordinary software tests; many steps; results that change; real effects | after Video 1 is approved |
| 3 | The basic parts of an eval | definition <- task and trial; grader; transcript and outcome; harness | after Video 1 is approved |
| 4 | Input, process and output | framework <- output; process; input; three checks on a task | after Video 1 is approved |
| 5 | Levels of evaluation | framework and decision <- one step; a whole task; a whole conversation; model or agent | after Video 1 is approved |
| 6 | Metrics | definition and costs <- accuracy; consistency; effort and cost; safety and real-world result | after Video 1 is approved |
| 7 | Product, engineering and post-launch evals | landscape <- product evals; engineering evals; post-launch evals; the grid and the gate | after Video 1 is approved |
| 8 | Observability and evals | comparison and process <- observability; evaluation; why both; the loop | after Video 1 is approved |
| 9 | Get your data | process <- real runs first; record everything; made-up scenarios; clean the set | after Video 1 is approved |
| 10 | Error discovery | process <- look before you measure; how to annotate; sample and count; criteria drift and limits | after Video 1 is approved |
| 11 | Graders | comparison and decision <- code checks; fast decision models; judge models and people; trusting a grader | after Video 1 is approved |
| 12 | Randomness: trials, pass@k and pass^k | mechanism and decision <- same task, different runs; pass@k; pass^k; choosing | after Video 1 is approved |
| 13 | Frameworks and tools | landscape (MONITOR) <- tools that build agents; eval libraries; platforms; benchmarks and choosing | after Video 1 is approved |
| 14 | Evals in CI/CD (deep dive) | process <- regression suite; where it runs; gates; when a gate fails | after Video 1 is approved |
| 15 | Safety and adversarial evals (deep dive) | deep dive <- where an agent can be pushed; common attacks; safety tasks; limits and people | after Video 1 is approved |
| 16 | Improving with evals | process <- one change at a time; compare fairly; trade-offs; the loop | after Video 1 is approved |
| 17 | When evals fail | costs and misreadings <- loopholes; too easy or too old; leaks; looks safe, is not | after Video 1 is approved |
| 18 | Capstone: a small eval for a booking agent | worked example, hands-on <- set up; run and read; grade and gate; share | after Video 1 is approved |

## Deferred

None. The inputs file has no deferred sections. Video 18 is hands-on by design (the doc says so); its plan decides how the follow-along is shown.

## Module close (final segment only)

Planned with Video 18.

## Checks run on Video 1's plan

- [x] Video 1 has its own file in `segment_plans/`, complete for that segment alone
- [x] cover, agenda as scene 2, at most 8 content scenes including the cover, a summary last
- [x] the agenda's definitions item names its terms
- [x] every content scene names one visual idea and its labels, each one to four words
- [x] scene 1 names an experience (the clinic agent that passed its demo), not a product
- [x] every scene names a brief passage by its first words
- [x] every example is introduced as made up; no survey figure is used
- [x] runtime under the 10-minute ceiling
