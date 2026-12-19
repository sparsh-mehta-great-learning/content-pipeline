# Module inputs: Module 1, Agent Evaluations

Profile: agent_evals. Written by hand (by script, word for word) from the Google Doc "Agent Evaluations - AI Teacher" (no master sheet). Each video in the doc stands on its own; topic N is Video N, titled exactly as the doc names it. Check with `py module-animator/scripts/intake.py check --profile agent_evals agent-evals/module-inputs.md`.

## Module

1

## Module name

Agent Evaluations

## Learning outcomes

After this module, a learner can:

1 - (Video 1) Say what an agent is and what an agent evaluation is, in one sentence each.
2 - (Video 1) Explain why a demo that works is not proof that an agent is ready.
3 - (Video 1) Name three things a team gets from evals: a launch decision, a fair way to compare changes, and a way to explain choices.
4 - (Video 1) Describe an eval as something a team keeps doing, not a one-time test.
5 - (Video 2) Name four reasons: many steps, results that change between runs, real effects, and tests that do not fit simple pass or fail.
6 - (Video 2) Explain how an early mistake grows into a late failure.
7 - (Video 2) Say why a confident final message proves nothing.
8 - (Video 2) Explain why one run of a task tells you very little.
9 - (Video 3) Define each of the six words in one sentence.
10 - (Video 3) Tell the transcript from the outcome.
11 - (Video 3) Explain why the outcome is what counts, not what the agent says.
12 - (Video 3) Describe how the six parts fit together in one run.
13 - (Video 4) Say what input, process and output mean.
14 - (Video 4) Explain why output and process are scored and input is not.
15 - (Video 4) Run three checks on a task to see if it is fair, clear and solvable.
16 - (Video 4) Spot a task where a failure would say nothing about the agent.
17 - (Video 5) Name the three levels: one step, a whole task, a whole conversation.
18 - (Video 5) Choose the level that fits a given question.
19 - (Video 5) Tell a model eval from an agent eval.
20 - (Video 5) Give an example of a run where every step looks fine and the task still fails.
21 - (Video 6) Name the core metrics: success rate, tool accuracy, steps per success and cost per success.
22 - (Video 6) Explain why a range is better than one number.
23 - (Video 6) Explain why cost per successful task is more honest than cost per call.
24 - (Video 6) Add safety checks and one real-world result the agent should improve.
25 - (Video 6) Say whose value a result is about: the patient, the health system or a business.
26 - (Video 7) Name the three stages: before building, while building and after launch, and who owns each.
27 - (Video 7) Tell a capability eval from a regression eval.
28 - (Video 7) Place any eval in one cell of a grid of what it grades and when it runs.
29 - (Video 7) Explain a release gate.
30 - (Video 7) Explain why 'good' is defined first and still changes as people read real runs.
31 - (Video 8) Define observability and evaluation in one line each.
32 - (Video 8) Explain why a system that looks healthy can still give wrong answers.
33 - (Video 8) Describe how a score is attached to a recorded run.
34 - (Video 8) Describe how live failures become test cases.
35 - (Video 8) Explain why patient or customer details must be removed before a run is reused.
36 - (Video 9) Explain why real runs come first.
37 - (Video 9) Record runs so that each leaves a full trace.
38 - (Video 9) Build made-up tasks by mixing a few dimensions.
39 - (Video 9) Remove made-up tasks that are not realistic.
40 - (Video 9) Start an eval when there are no users yet.
41 - (Video 10) Explain why reading runs comes before writing metrics.
42 - (Video 10) Follow the annotation rules: describe the problem, stop at the first upstream error, label failures first and hold off on causes.
43 - (Video 10) Take a varied first sample and read enough runs by hand.
44 - (Video 10) Explain why your meaning of good changes as you read.
45 - (Video 10) Group labels into failure types and count them.
46 - (Video 11) Name four graders: code check, fast decision model, language model judge and person.
47 - (Video 11) Match a grader to a kind of question.
48 - (Video 11) Explain 'accept when confident, pass on when unsure'.
49 - (Video 11) Check a judge against labels made by people.
50 - (Video 11) Name where automated graders fail.
51 - (Video 12) Explain why a task needs several trials.
52 - (Video 12) Define pass@k and pass^k in plain words.
53 - (Video 12) Choose between them for a given question.
54 - (Video 12) Work out a simple pass^k by hand.
55 - (Video 12) Report a range, not a single number.
56 - (Video 13) Tell apart tools that build agents, libraries that score runs and platforms that also record and watch runs.
57 - (Video 13) Say why public benchmarks do not replace a team's own tasks.
58 - (Video 13) Choose a tool using four questions.
59 - (Video 13) Explain that a tool runs the steps but does not decide what good means.
60 - (Video 14) Explain a regression suite.
61 - (Video 14) Say when it runs and what it blocks.
62 - (Video 14) Set a release gate with a level and a range.
63 - (Video 14) Handle a failing gate: fix the agent, accept the risk with a named owner, or fix the test.
64 - (Video 14) Explain why a fixed test set goes stale.
65 - (Video 15) Name three kinds of attack: prompt injection, jailbreak and tool misuse.
66 - (Video 15) Map where an agent can be pushed.
67 - (Video 15) Write safety tasks with a clear fail rule.
68 - (Video 15) Explain why passing the normal eval does not mean the agent is safe.
69 - (Video 15) Name two limits: guardrails and human approval.
70 - (Video 16) Plan a fair test of one change.
71 - (Video 16) Compare two versions using ranges.
72 - (Video 16) Weigh accuracy against cost and speed.
73 - (Video 16) Turn live failures into new tests.
74 - (Video 16) Describe the improvement loop.
75 - (Video 17) Spot an agent that uses a loophole.
76 - (Video 17) Notice a test set that is too easy or too old.
77 - (Video 17) Explain how test data can leak into training.
78 - (Video 17) Explain why a passing score is not a safety guarantee.
79 - (Video 17) Know the limits of automated error finding.
80 - (Video 18) Write 10 tasks with written end states.
81 - (Video 18) Run trials and read the runs.
82 - (Video 18) Label failures and group them.
83 - (Video 18) Write one grader and one release gate.
84 - (Video 18) Write up results in a few lines.

## Conceptual topics

1 - What agent evaluation means and why it matters: What an agent is; What an evaluation is; Why it matters; What evals give a team
2 - Why agents are hard to test: Ordinary software tests; Many steps; Results that change; Real effects
3 - The basic parts of an eval: Task and trial; Grader; Transcript and outcome; Harness
4 - Input, process and output: Output; Process; Input; Three checks on a task
5 - Levels of evaluation: One step; A whole task; A whole conversation; Model or agent
6 - Metrics: Accuracy; Consistency; Effort and cost; Safety and real-world result
7 - Product, engineering and post-launch evals: Product evals; Engineering evals; Post-launch evals; The grid and the gate
8 - Observability and evals: Observability; Evaluation; Why both; The loop
9 - Get your data: Real runs first; Record everything; Made-up scenarios; Clean the set
10 - Error discovery: Look before you measure; How to annotate; Sample and count; Criteria drift and limits
11 - Graders: Code checks; Fast decision models; Judge models and people; Trusting a grader
12 - Randomness: trials, pass@k and pass^k: Same task, different runs; pass@k; pass^k; Choosing
13 - Frameworks and tools: Tools that build agents; Eval libraries; Platforms; Benchmarks and choosing
14 - Evals in CI/CD (deep dive): Regression suite; Where it runs; Gates; When a gate fails
15 - Safety and adversarial evals (deep dive): Where an agent can be pushed; Common attacks; Safety tasks; Limits and people
16 - Improving with evals: One change at a time; Compare fairly; Trade-offs; The loop
17 - When evals fail: Loopholes; Too easy or too old; Leaks; Looks safe, is not
18 - Capstone: a small eval for a booking agent: Set up; Run and read; Grade and gate; Share

## Tools

none

