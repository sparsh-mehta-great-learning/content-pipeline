# Module inputs: Week 1, Foundations and Prompting for Agents

Profile: maia. Written by hand from the MAIA Week 1 outline (no master sheet). Check with `python module-animator/scripts/intake.py check --profile maia module1/module-inputs.md`.

Gate 1 (2026-12-15): topic 1 ("What an agent is: a model in a loop with tools and memory; chat against fixed workflow against agent") removed at the user's request; its essentials are folded into other segments, and learning outcomes 1 and 2 stay.

This file is the source of truth for the run. The plan follows it, never the briefs. When a gate decision changes an outcome or a topic, the skill proposes the edit to this file and makes it once approved.

## Week

1

## Week name

Foundations and Prompting for Agents

## Level

Level 1: Single Agent in a Harness

## Learning outcomes

After this week, a learner can:

1 - Explain to a colleague why a fluent AI answer can still be wrong.
2 - Explain what an agent is (a model in a loop with tools and memory), tell a one-off prompt from a prompt for long-running delegated work or a fixed workflow, and label each a task or a goal.
3 - Trace one run of the agent loop in code: reason, call a tool, read the result, decide the next step, stop.
4 - Write a complete G/T C S prompt for their own work, adding a stopping condition and/or a hand-back trigger when it is a goal, and keep an agent's system prompt as a versioned file recording why each change was made; and tell TCR (for task-oriented work) from GCS (for true goal-oriented agentic work).
5 - Set up a project for a piece of their own work, state what each tool in it can read, do and remember, and specify a tool for the coding agent to build with its inputs, outputs, failure behaviour, and structured output a script can check.
6 - Wrap an agent in a simple harness with step and cost limits and checks on inputs and outputs.
7 - Pick a model tier, effort level and token surface for a prompt or agent, and justify the choice on accuracy, cost and speed.
8 - Write a short, concrete success criteria list to check an output in a few minutes, as well as a test set of at least 20 cases before adding features, run the agent against it and save the runs.
9 - Grade an output against their own criteria and, when it fails, fix the right thing: add context, raise effort, update the prompt or harness, or start a new conversation.

## Conceptual topics

1 - The agent loop in code: reason; call a tool; read the result; decide the next step; stop
2 - Tools: tool definitions; input schemas; tool results; what happens when a tool fails
3 - Structured outputs: schemas the next step can check; handling malformed output
4 - A simple harness: the tools the agent may use; limits on steps, time and cost; checks on inputs and outputs
5 - Stop conditions: done; give up; hand back to a person
6 - Prompt engineering for agents: system prompts; instructions and examples; prompts kept as versioned code
7 - Choosing models: capability, cost and speed; when a smaller model is enough
8 - Evals and guardrails for this week: a first test set before features; saved runs (traces); checking runs against the test set

## Tools

VS Code, Claude Code or Codex, Python starter repository

## Hands-on exercises

1. Refund Decision Agent
Function: Customer Operations
P: An online retailer's support team handles refund requests by hand. Most are clear-cut cases the refund policy already settles, and the hard ones wait behind them.
D: A refund policy, an orders file with order dates, amounts and delivery status, and 20 refund requests with the expected decision for each.
A: Direct the coding agent to build an agent with two tools: look up an order, and check a request against the policy. Set a stop condition: approve, refuse, or escalate to a person when the policy does not settle the case or the amount is above a set limit. Have the agent return each decision as structured output with the policy clause behind it, and keep the system prompt in its own versioned file. Run all 20 requests, save each run, and compare the decisions with the expected ones.
O: A working refund agent in the starter repository, its versioned prompt file, saved runs for all 20 requests, and a results table marking each decision correct, wrong or escalated.

2. Harness Stress Test
Function: Customer Operations
P: The refund agent works on clean requests, but a real queue holds requests with missing order numbers, duplicate claims and customers who argue with the policy.
D: The Refund Decision Agent from Exercise 1, plus 8 awkward requests: missing order IDs, a duplicate refund, an order that does not exist, and a request that tries to override the policy.
A: Run the 8 requests with no harness changes and record what breaks. Then have the coding agent add a step limit, a cost limit, an input check that rejects requests without an order ID, and an output check that refuses any decision without a cited policy clause. Change one line of the prompt, record the reason in the prompt file's version notes, and rerun all 28 requests to confirm nothing that passed before now fails.
O: The updated harness, a before-and-after table for the 8 awkward requests, the prompt version notes, and a regression run across all 28 requests.

## Take-home

1. Leave Request Agent
Function: Human Resources
P: An HR operations team approves annual leave by hand against a policy with carry-over rules, blackout dates and team cover limits.
D: A leave policy, a leave balances file, a team calendar with blackout dates, and 20 leave requests with expected decisions.
A: Direct the coding agent to build an agent with at least two tools, structured output and a stop condition that escalates any request the policy does not settle. Keep the system prompt as a versioned file, and write the 20-case test set before adding any feature. Run the test set, save the runs, fix one failure through the prompt or the harness, and rerun.
O: The repository with the agent, prompt file and saved runs, and one PDF holding the test results before and after the fix and a note on what changed and why. 5 marks: 3 for the working agent and harness, 2 for the test set and results.

## Mentored Learning Session (MLS) Case Studies

1. Choosing the Model for an Invoice Query Agent
Function: Accounts Payable
P: An accounts payable team answers supplier questions about invoice status all day, and the team lead wants an agent that handles the routine ones without running up model costs.
D: An invoice ledger file, a log of 30 supplier questions with expected answers, and the team's response-time target.
A: Build a one-tool agent live that looks up invoice status and answers in a fixed structure. Run the 30 questions on a larger and a smaller model, compare accuracy, cost and speed from the saved runs, and decide which model the agent should use. Discuss where the smaller model fails and whether a harness check would catch it.
O: A working invoice query agent, a model comparison table across the 30 questions, and a one-paragraph model choice with its reasoning.
