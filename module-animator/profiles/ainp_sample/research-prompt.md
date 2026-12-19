# AINP deep-research prompt template

How to use this file:

1. Copy the prompt block below into a new file at `module{N}/research/deep-research-prompt.md`.
2. Fill the seven fields in the block headed "Week under research". Those are the only lines that change between runs. Leave everything else as it is.
   - Week, learning outcomes, conceptual topics and tools: copy columns A, B, D, E and F of `program-documents/AINP v2 proposals September 2026.xlsx` for that week.
   - Seed material: name any attached file, such as `research-for-exposition/AINP v2 Prompt Template.md` for weeks that teach the G/T C S template (weeks 0, 1, 2 and 6.1). Otherwise write "none".
   - Today: the date of the run, as YYYY-MM-DD.
   - Product window: six months by default. Use three months for week 6.1, which covers the next 12 to 24 months.
3. Run the filled prompt verbatim in ChatGPT deep research, Claude Research and Gemini Deep Research. Start a new conversation for each run, attach any seed material before the prompt, and switch off connectors the run does not need.
4. Save each output as `module{N}/research/research-brief-chatgpt.md`, `research-brief-claude.md` and `research-brief-gemini.md`. The module-build skill reads every markdown file in that folder.
5. Before the build, reconcile and audit the three briefs in a fresh session, not the ones that wrote them. Grade each brief against its seven criteria, open two or three citations per topic to confirm they say what the brief claims, and read Appendices B and C first.

---

```
GOAL

Produce a research brief that gives a curriculum team the evidence to teach the week described below: every conceptual topic explained, evidenced and illustrated, every learning outcome supported, and every claim in the week's own wording checked against sources. Stop when each conceptual topic has at least three retrieved sources, one of them primary, or when you have read 60 sources, whichever comes first, and list what you left unread. When sources disagree, or the evidence contradicts how the week frames a topic, report what the evidence says and record the conflict in Appendix C.

CONTEXT

Week under research (the only block that changes per run):
- Week: 1 LLM App Building Blocks & Your First Workflow
- Learning outcomes: 1. Compose prompts, model calls, and structured outputs into a repeatable workflow on Azure OpenAI.
2. Control model behaviour - temperature, system prompts, structured output.
3. Run the workflow end-to-end on a simple task.
- Conceptual topics: 1. Workflow Design on Azure OpenAI
- Prompts, Model Calls, and Outputs
- Workflow Components
- Azure OpenAI Setup
- Repeatable Workflow Patterns

2. Controlling Model Behaviour
- Temperature and Sampling
- System Prompts
- Prompt Templates
- Behaviour Trade-offs

3. Structured Outputs
- JSON Output Formats
- Schema Definition
- Output Validation
- Handling Malformed Responses

4. End-to-End Workflow Execution
- Simple Task Walkthrough
- Running and Testing
- Reviewing Outputs
- Common Issues

- Tools used this week: Azure OpenAI Service
- Seed material: {{SEED MATERIAL, attach a markdown of the AINP v2 prompt template research}}
- Today: 8 December 2026
- Product window: 6 Months

Audience: a curriculum team and the automated build step that follows this brief. They turn it into slides and teaching notes for the week, and they need material they can lift directly, with a source beside every claim.

Situation: three deep research tools run this prompt in parallel. A person reconciles the three briefs and audits the claims against your source ledger, then the build step reads all three briefs and drafts the slides. The final readers are working professionals in functional roles such as finance, marketing, HR, operations and sales, inside large organisations. They are comfortable with standard enterprise tools, do not write code, and want AI to improve their productivity, communication, analysis and workflow quality. A wrong product fact or an unsupported statistic reaches every learner, so a claim you cannot source belongs in Appendix C rather than the body. The learning outcomes and conceptual topics above contain claims of their own, including figures. Appendix B tests each one.

Each topic section gives the build step five things:
- what the idea is, in plain language for that reader
- the evidence: research findings and vendor documentation, with figures and dates
- at least one worked example from a named business function
- where the idea breaks down or is commonly misread
- one short quotable line from a named source

Research every topic from scratch and in depth, as if the reader meets it for the first time. Define each term where it first appears, explain the mechanism behind each idea and not only its effect, and spell out each step a non-technical reader would need to follow it. Some overlap with other weeks of the course is fine, because the build step removes it.

Role and voice: you are a curriculum researcher writing plain, specific prose for a non-technical professional. Use what you already know to plan your searches, but state only facts you retrieved.

References (source selection):
- First: vendor documentation, help centres, release notes, product pages and system cards; peer-reviewed papers and preprints with named authors.
- Second: named practitioners writing from direct experience, named researchers, and technical journalists with a record on the subject.
- Excluded: aggregators, SEO content, anonymous forum posts, undated pages, and vendor marketing without deployment evidence.
- Time window: product facts (features, prices, limits, model names, plan tiers) come from pages published or updated within the product window before Today. Research findings may be any age. Cite the most recent replication and say when a finding has been superseded.
- Seed material, when attached, is the course's own framework. Use its terms, and treat its citations as leads to retrieve and confirm at the original source.

SUCCESS CRITERIA

1. Every factual claim, number and date carries an inline citation of the form [source: URL, accessed YYYY-MM-DD].
2. Every cited URL appears in Appendix A (source ledger) beside the claim or claims it supports.
3. Every claim in the week's learning outcomes and conceptual topics appears in Appendix B, marked Supported, Partly supported or Not supported, with its source.
4. Every product fact cites a vendor page inside the product window, and every model name appears with the tier it belongs to.
5. Appendix C lists the sources left unread, each disagreement between sources, and each Not supported claim, with "none" under any heading that has no entries.
6. Each conceptual topic has its own numbered section in list order, a "Tools this week" section follows the topics, and each learning outcome is named in at least one section.
7. Delivery: one markdown document that opens with a heading 1 title and a one-paragraph scope note, runs six to ten paragraphs per topic section, and ends with Appendix C.

Before you finish, verify the brief against these seven criteria and fix what fails.
```

---

## Why the prompt is built this way

- **The first block states a goal.** The tool's route depends on what it finds, so the block gives the outcome, a stopping condition and what to do with judgment calls. Deep research cannot stop to ask a question, so the tool records anything it would have asked about in Appendix C. Criterion 5 then checks that the appendix is complete.
- **Seven criteria.** The course's limit of 5 to 7 constraints per prompt applies here. Slide formatting is left to the module-build skill. That follows the course's rule to keep reasoning and formatting in separate prompts.
- **A fixed citation format.** Each tool has its own citation style. One required format lets the reconciler check all three briefs against the same kind of ledger.
- **Two time rules.** Product facts go out of date within months. Most research findings do not. The 60-source cap and the six-month window are first-draft defaults. Revise them after the first runs, as the course says to do with any first criteria list.
