GOAL

Produce a research brief that gives a curriculum team the evidence to teach the week described below: every conceptual topic explained, evidenced and illustrated for three kinds of learner, every learning outcome supported, and every claim in the week's own wording checked against sources. Stop when each conceptual topic has at least three retrieved sources, one of them primary, or when you have read 60 sources, whichever comes first, and list what you left unread. When sources disagree, or the evidence contradicts how the week frames a topic, report what the evidence says and record the conflict in Appendix C.

CONTEXT

Week under research (the only block that changes per run):
- Week: 1 Foundations and Prompting for Agents
- Level: Level 1: Single Agent in a Harness
- Learning outcomes:
1 - Explain to a colleague why a fluent AI answer can still be wrong.
2 - Explain what an agent is (a model in a loop with tools and memory), tell a one-off prompt from a prompt for long-running delegated work or a fixed workflow, and label each a task or a goal.
3 - Trace one run of the agent loop in code: reason, call a tool, read the result, decide the next step, stop.
4 - Write a complete G/T C S prompt for their own work, adding a stopping condition and/or a hand-back trigger when it is a goal, and keep an agent's system prompt as a versioned file recording why each change was made; and tell TCR (for task-oriented work) from GCS (for true goal-oriented agentic work).
5 - Set up a project for a piece of their own work, state what each tool in it can read, do and remember, and specify a tool for the coding agent to build with its inputs, outputs, failure behaviour, and structured output a script can check.
6 - Wrap an agent in a simple harness with step and cost limits and checks on inputs and outputs.
7 - Pick a model tier, effort level and token surface for a prompt or agent, and justify the choice on accuracy, cost and speed.
8 - Write a short, concrete success criteria list to check an output in a few minutes, as well as a test set of at least 20 cases before adding features, run the agent against it and save the runs.
9 - Grade an output against their own criteria and, when it fails, fix the right thing: add context, raise effort, update the prompt or harness, or start a new conversation.
- Conceptual topics:
1 - What an agent is: a model in a loop with tools and memory; chat against fixed workflow against agent
2 - The agent loop in code: reason; call a tool; read the result; decide the next step; stop
3 - Tools: tool definitions; input schemas; tool results; what happens when a tool fails
4 - Structured outputs: schemas the next step can check; handling malformed output
5 - A simple harness: the tools the agent may use; limits on steps, time and cost; checks on inputs and outputs
6 - Stop conditions: done; give up; hand back to a person
7 - Prompt engineering for agents: system prompts; instructions and examples; prompts kept as versioned code
8 - Choosing models: capability, cost and speed; when a smaller model is enough
9 - Evals and guardrails for this week: a first test set before features; saved runs (traces); checking runs against the test set
- Tools used this week: VS Code, Claude Code or Codex, Python starter repository (keep every concept vendor-neutral; these are the tools learners use to build, not the only providers to cover)
- Seed material: prompt-template-seed.md (the course G/T C S prompt template, with the settings guide, success-criteria planner and prompt planner), attached
- Today: 2026-12-15
- Product window: 3 months

Audience: a curriculum team and the automated build step that follows this brief. They turn it into animated videos and teaching notes for the week, and they need material they can lift directly, with a source beside every claim.

Situation: three deep research tools run this prompt in parallel. A person reconciles the three briefs and audits the claims against your source ledger, then the build step reads all three briefs and drafts the videos. The final readers are a mixed cohort building agents for real work:
- high-agency functional professionals (operations, finance, HR, sales, support) building agents for team workflows, who do not write code day to day;
- developers, data analysts and data scientists, who will read and write the code;
- technical leads, architects, technical PMs and program or delivery managers, who decide what gets built, on which model, at what cost and risk.
All three have used chat models. Most have not built an agent loop, written a harness or run an eval. A wrong product fact, a stale model name or price, or an unsupported statistic reaches every learner, so a claim you cannot source belongs in Appendix C rather than the body. The learning outcomes and conceptual topics above contain claims of their own, including figures and thresholds. Appendix B tests each one.

Each topic section gives the build step seven things:
- what the idea is, in plain language a functional professional can follow without reading code
- the mechanism: how it works step by step, including what the model, the tools and the surrounding code each do
- the evidence: research findings, vendor documentation and engineering write-ups, with figures and dates
- a minimal code excerpt (Python, at most 20 lines) wherever the topic is technical, such as the loop, a tool definition, a schema, a limit check or a test run, following a cited vendor or SDK documentation page, with one sentence on what each part does
- two worked examples: one from a named business function (operations, finance, HR, sales or support) and one from a data or engineering task
- the decision a technical lead faces on this topic: the options, and what each costs in accuracy, money, speed and risk
- where the idea breaks down or is commonly misread, and one short quotable line from a named source

Research every topic from scratch and in depth, as if the reader meets it for the first time. Define each term where it first appears, explain the mechanism behind each idea and not only its effect, and stay vendor-neutral: where a concept differs between providers (tool calling, structured output, effort or reasoning settings, model tiers), show how at least two major providers implement it and name the differences. Some overlap with other weeks of the course is fine, because the build step removes it.

Role and voice: you are a curriculum researcher writing plain, specific prose for a mixed technical and non-technical cohort. Use what you already know to plan your searches, but state only facts you retrieved.

References (source selection):
- First: vendor and SDK documentation, API references, cookbooks, help centres, release notes, model and system cards, pricing pages; engineering posts by model providers about how they build and evaluate agents; peer-reviewed papers and preprints with named authors.
- Second: named practitioners writing from direct experience of building or running agents in production, named researchers, and technical journalists with a record on the subject.
- Excluded: aggregators, SEO content, anonymous forum posts, undated pages, unmaintained tutorials, and vendor marketing without deployment evidence.
- Time window: product facts (features, API parameters, prices, limits, model names, tiers, effort settings) come from pages published or updated within the product window before Today. Model names and prices cite the vendor's current models or pricing page. Research findings may be any age. Cite the most recent replication and say when a finding has been superseded.
- Code excerpts follow the current version of the documentation they cite. Mark any excerpt that relies on a beta or preview feature.
- Seed material, when attached, is the course's own framework (for example the G/T C S prompt template, with TCR for task-oriented work and GCS for goal-oriented agentic work). Use its terms exactly as it writes them, never invent an expansion it does not give, and treat its citations as leads to retrieve and confirm at the original source.

SUCCESS CRITERIA

1. Every factual claim, number and date carries an inline citation of the form [source: URL, accessed YYYY-MM-DD].
2. Every cited URL appears in Appendix A (source ledger) beside the claim or claims it supports.
3. Every claim in the week's learning outcomes and conceptual topics appears in Appendix B, marked Supported, Partly supported or Not supported, with its source.
4. Every product fact and code excerpt cites a vendor or SDK page inside the product window, every model name appears with the tier it belongs to, and any concept that differs between providers is shown for at least two of them.
5. Appendix C lists the sources left unread, each disagreement between sources, and each Not supported claim, with "none" under any heading that has no entries.
6. Each conceptual topic has its own numbered section in list order holding all seven parts above (code marked "not applicable" only for a non-technical topic), a "Tools this week" section follows the topics, and each learning outcome is named in at least one section.
7. Delivery: one markdown document that opens with a heading 1 title and a one-paragraph scope note, runs six to ten paragraphs per topic section plus its code excerpt, and ends with Appendix C.

Before you finish, verify the brief against these seven criteria and fix what fails.
