# MAIA deep-research prompt template

How to use this file:

1. Copy the prompt block below into a new file at `module{N}/research/deep-research-prompt.md`.
2. Fill the eight fields in the block headed "Week under research". Those are the only lines that change between runs. Leave everything else as it is.
   - Week, level, learning outcomes, conceptual topics and tools: copy them from `module{N}/module-inputs.md`. When the week names no tools, write "none named: stay vendor-neutral".
   - Seed material: name any attached file, such as the G/T C S prompt-template research for weeks that teach it. Otherwise write "none".
   - Today: the date of the run, as YYYY-MM-DD.
   - Product window: six months by default. Use three months for a week built around model choice, pricing or a fast-moving API feature.
3. Run the filled prompt verbatim in ChatGPT deep research, Claude Research and Gemini Deep Research. Start a new conversation for each run, attach any seed material before the prompt, and switch off connectors the run does not need.
4. Save each output as `module{N}/research/research-brief-chatgpt.md`, `research-brief-claude.md` and `research-brief-gemini.md`. The module-build skill reads every file matching `research/research-brief-*.md`.
5. Before the build, reconcile and audit the three briefs in a fresh session, not the ones that wrote them. Grade each brief against its seven criteria, open two or three citations per topic to confirm they say what the brief claims, run or read each code excerpt against its cited documentation page, and read Appendices B and C first.

---

```
GOAL

Produce a research brief that gives a curriculum team the evidence to teach the week described below: every conceptual topic explained, evidenced and illustrated for three kinds of learner, every learning outcome supported, and every claim in the week's own wording checked against sources. Stop when each conceptual topic has at least three retrieved sources, one of them primary, or when you have read 60 sources, whichever comes first, and list what you left unread. When sources disagree, or the evidence contradicts how the week frames a topic, report what the evidence says and record the conflict in Appendix C.

CONTEXT

Week under research (the only block that changes per run):
- Learning outcomes: Create professional spreadsheets using formatting, sorting, and filtering Write essential formulas to perform calculations and data analysis Visualize data trends using basic charts and conditional formatting Automate repetitive data entry tasks to increase personal productivity
- Conceptual topics: Introduction, Cell referencing, Tables & Borders, Basic functions in Excel, sorting , Filtering, Variables & data types, if else loops
- Tools used this week: MS Excel
- Today: 2026-12-16
- Product window: 6 Months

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
```

---

## Why the prompt is built this way

- **The first block states a goal.** The tool's route depends on what it finds, so the block gives the outcome, a stopping condition and what to do with judgment calls. Deep research cannot stop to ask a question, so the tool records anything it would have asked about in Appendix C. Criterion 5 then checks that the appendix is complete.
- **Three readers, seven parts per topic.** MAIA's cohort mixes people who will not read code, people who will write it, and people who decide on it. Each topic section therefore carries a plain-language explanation, a code excerpt and the lead's decision, so the build step can write scenes that work for all three without inventing any of them.
- **Vendor-neutral, two providers minimum.** Tool calling, structured output, effort settings and model tiers are named and shaped differently by each provider. Showing two keeps the videos teaching the concept, not one product's API.
- **Code excerpts are cited and capped.** At most 20 lines, following a dated documentation page, so the reconciler can check each one and the build step can lift the few lines that carry the idea.
- **Seven criteria.** The course's limit of 5 to 7 constraints per prompt applies here. Video formatting is left to the module-build skill, following the course's rule to keep reasoning and formatting in separate prompts.
- **A fixed citation format.** Each tool has its own citation style. One required format lets the reconciler check all three briefs against the same kind of ledger.
- **Two time rules.** Model names, prices and API parameters go out of date within months. Most research findings do not. The 60-source cap and the six-month window are first-draft defaults. Revise them after the first runs, as the course says to do with any first criteria list.
