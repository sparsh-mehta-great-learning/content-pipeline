# Reconciliation: Week 1, Foundations and Prompting for Agents

Profile: `maia`. Inputs: `module1/module-inputs.md` (written by hand; intake check clean). Briefs read in full: `module1/research/research-brief-claude.md` (C), `module1/research/research-brief-openai.md` (O), `module1/research/research-brief-gemini.md` (G). Seed material read in full: `module-animator/profiles/maia/prompt-template-seed.md` (S). None of the three briefs had the seed when they were written; each says so and keeps G/T C S, TCR and GCS unexpanded.

Reliability note for the auditor. C and G cite dated vendor pages retrieved on 2026-12-15 inside the product window. O cites LangChain, Wikipedia, a pricing aggregator (UsageBox) and a third-party model page (safeguard.sh) for its prices, writes prices "per 1K" where the vendors give "per million", and shows a deprecated `functions` / `function_call` API in its code. Where O disagrees with C and G on a number or a product fact, O loses. O stays useful for plain-language framings and for the OpenAI "set a deadline and a maximum number of function calls" guidance.

Passages are cited by their first words.

## 1. Claims in every brief

| Claim | C | O | G |
|---|---|---|---|
| An agent is a model that decides its own next step and calls tools in a loop until it stops; a fixed workflow runs model calls along paths written in advance; chat is one prompt, one answer. | "An agent is a system where the model itself decides..." | "In contrast, an agent *decides* its own next step..." | "In plain language, chat is a single turn..." |
| The model never runs a tool. It asks; the surrounding code runs the tool and appends the result to the conversation, then calls the model again. | "The model never runs code itself; the surrounding code does." | "The harness code then executes the tool..." | "the model never runs code itself..." |
| A tool is a name, a description and an input schema; a failed tool returns an error result to the model so the loop does not crash. | "A tool is a capability you hand the model..."; "On failure, Anthropic's API expects a `tool_result` with `is_error: true`" | "Each tool is defined (by the developer) with a *name*, *description*, and *input schema*." | "When a client tool fails..." |
| Structured output makes the answer arrive as data in a declared shape; it checks shape, never truth. | "'Valid JSON' is not 'correct content'..." | "even with schema, the model can still produce *factually* wrong content" | "Structured outputs break down when teams equate syntactic validity with factual accuracy..." |
| A harness limits which tools the agent may use, how many steps it takes and what it may spend, and checks inputs and outputs. | "A harness does four jobs..." | "A *harness* is the surrounding code and settings..." | "An agent harness (also called a scaffold)..." |
| Runs end in three ways: done, give up, hand back to a person. | "Every run must end in exactly one of three ways..." | "These are the three stop categories for agent loops." | "exits cleanly into one of three states..." |
| System prompts set role, rules and examples; prompts belong in version control with the reason for each change. | "The system prompt is the standing brief..."; "Versioning prompts in your own repository..." | "We keep prompts (especially system prompts) in version control like code..." | "OpenAI's prompting guide instructs teams to keep every production prompt in code-managed, versioned modules..." |
| Model choice trades capability, cost and speed; smaller tiers are cheaper and faster and are enough only when tests say so. | "A smaller model is 'enough' only when your own eval says so." | "The difference is not always predictable, so it's wise to test with a representative evaluation set" | "set up evals, hit your accuracy target with the strongest model first..." |
| Build a test set before features, save every run as a trace, grade runs against criteria. | "Learners write short success criteria, build at least 20 cases..." | "First, write **success criteria** and unit tests *before* adding features..." | "An evaluation (eval) is a repeatable test suite..." |
| When an output fails, the fixes are more context, more effort, a prompt or harness change, or a fresh conversation. | "When a case fails, the options are more context..." | "Common fixes include: *add more context*..." | "Crucially for LO9, inspecting why a trace failed points to the right fix..." |

## 2. Claims in two briefs

| Claim | Briefs | Missing from |
|---|---|---|
| Kalai, Nachum, Vempala and Zhang, "Why Language Models Hallucinate" (OpenAI and Georgia Tech, 4 September 2025): arbitrary facts with no learnable pattern produce plausible falsehoods; accuracy-only grading scores "I don't know" the same as a wrong answer, so it rewards guessing. C adds: if 20% of birthday facts appear once in training data, base models hallucinate on at least 20% of them. | C "On why fluent answers fail (LO1)..."; G "Evidence explaining why fluent models still fail..." | O (cites IBM's definition only) |
| OpenAI: hallucinations are not inevitable, "because language models can abstain when uncertain". | C, G | O |
| Anthropic, "Building effective agents": workflows are "orchestrated through predefined code paths"; agents "dynamically direct their own processes and tool usage"; autonomy brings "higher costs, and the potential for compounding errors"; start simple. | C "Anthropic groups both under 'agentic systems'..."; G "Autonomous agents handle messy, open-ended tasks..." | O |
| "Poka-yoke your tools. Change the arguments so that it is harder to make mistakes." (Anthropic) | C, G | O |
| ReAct (Yao et al., Princeton and Google Research, ICLR 2023) is the research origin of reason-then-act loops. | C "The reason-then-act pattern comes from ReAct..."; G "The foundational empirical evidence for interleaving reasoning..." | O |
| Anthropic, "Demystifying evals for AI agents": "20-50 simple tasks drawn from real failures is a great start"; the transcript (trace) is the full record of a run; grade the outcome in the environment, not the transcript's claim (the "Your flight has been booked" example). | C, G | O |
| Current list prices per million input / output tokens: Claude Fable 5.2 $8 / $40, Claude Opus 5.5 $4 / $20, Claude Sonnet 5.5 $2 / $10, Claude Haiku 5.5 $0.10 / $0.50; gpt-6.3-astra $8 / $40, gpt-6.2-sol $2 / $10, gpt-6.1-terra $1 / $5, gpt-6-luna $0.10 / $0.50. Top-tier output costs 80 times bottom-tier output at both vendors. | C "Anthropic's current models, with list prices..."; G "Current primary pricing pages (accessed December 15, 2026)..." | O (contradicts, section 4) |
| Claude effort levels are low, medium, high, xhigh and max; effort is a behavioural signal that changes text, tool calls and thinking; max risks overthinking. | C "Claude's `output_config.effort` takes low, medium, high, xhigh or max."; G "Anthropic's effort parameter supports low, medium, high, xhigh, and max..." | O |
| Strict schemas (`strict: true`) guarantee schema-valid tool arguments; they guarantee shape, not judgement. | C "A schema-valid call can still be the wrong call..."; G "Anthropic supports strict: true per tool..." | O |
| Claude may call a tool again after an error result, so the loop must cap retries. | C "Claude 'might then call the tool again'..."; G "capped retries after tool failures (Anthropic advises bounding retries..." | O |
| Anthropic prompting guidance: a role in the system prompt focuses tone; give 3 to 5 examples. | C "Setting a role in the system prompt focuses..."; G "Anthropic's prompting guide advises four techniques..." | O (cites Microsoft instead) |
| Anthropic and OpenAI recommend opposite starting points for model choice (start small and upgrade; start strong and shrink), both gated by evals. | C "Anthropic describes an efficiency-first path..."; G "reinforcing OpenAI's pragmatic sequence..." | O (states "choose the smallest model that meets quality needs") |
| A worked shipment or order delay example: C's shipment-delay agent may read the carrier API and draft emails but not send them, and stops at 8 steps or $0.50 per case; G's inventory agent asks why Warehouse B missed its SLA on order 8812, calls `get_order`, then `get_supplier_eta`, then stops. | C "Operations: a shipment-delay agent may read..."; G "In Operations (functional example), an inventory triage agent..." | O |

## 3. Claims in one brief

Kept because they carry substance and a named source.

| Claim | Brief | Passage |
|---|---|---|
| Anthropic spent more time on tools than on the overall prompt for its SWE-bench agent; switching to absolute file paths made the model use the tool "flawlessly". | C | "Anthropic reports spending more time on tools..." |
| A less constrained scaffold plus grading fixes moved Opus 4.5 on CORE-Bench from 42% to 95%; part of the original 42% came from a grader that rejected "96.12" when the expected answer was "96.124991...". | C | "It also reports that a less constrained scaffold..."; "Rigid graders reject valid answers..." |
| At a 75% per-trial success rate, the chance of passing all three trials is about 42%. | C | "Agents vary run to run: at a 75% per-trial success rate..." |
| OpenAI's hosted prompt objects shut down on 30 November 2026; its migration guide moves teams "to versioned prompts in your application code". Announced June 2026. | C | "Versioning prompts in your own repository is now the documented path at OpenAI..." |
| Anthropic: "Not every success criterion or failing eval is best solved by prompt engineering"; latency and cost may be fixed by choosing a different model. | C | "Anthropic notes 'Not every success criterion..." |
| Anthropic: "Tuning effort is often a better lever than switching models." Also in S. | C, S | "Anthropic describes an efficiency-first path..." |
| A turn limit alone does not cap cost: turns, tokens and dollars are different units. | C | "A limit is only as good as its unit..." |
| Tool results can carry attacker-controlled text; keep untrusted content inside tool results, never in system prompts. | C | "Tool results can carry attacker-controlled text..." |
| ReAct on HotpotQA: hallucination among failure cases 0% for ReAct against 56% for chain-of-thought; but 47% of ReAct failures were reasoning errors (including repetitive loops) and 23% were empty or unhelpful search results. | G | "The foundational empirical evidence for interleaving reasoning..." |
| A tool that returns `{}` on a timeout leads the agent to report that the record does not exist; return an error with a reason ("ERP timeout (HTTP 504); retry once or escalate"). | G | "In Finance (functional example), an accounts-payable agent..." |
| Anthropic's tool docs call detailed descriptions "by far the most important factor in tool performance", with 3 to 4 sentences per tool covering what, when, when not and caveats. | G | "Anthropic's tool-definition documentation identifies writing detailed descriptions..." |
| A required field the source lacks forces the model to invent a value; make it optional so it can return null. | G | "Structured outputs break down when teams equate..."; "In HR Operations (functional example), a recruiting screening assistant..." |
| Tam et al., "Let Me Speak Freely?" (2024): "a significant decline in LLMs reasoning abilities under format restrictions". S states the same practice: reason in free text first, format second. | G, S | "Evidence highlights a real trade-off..." |
| Claude Code's permission docs: "Permission rules are enforced by Claude Code, not by the model." Kevin Welter (practitioner, September 2026): "Memory is context, not law. A hook is law." | G | "Production engineering evidence underscores why deterministic harnesses..." |
| Anthropic's Opus 5.5 guidance: "Treat a text-only end of turn as a report rather than as proof the task is done." | G | "Stop conditions break down when teams rely on unreliable proxy signals..." |
| OWASP Top 10 for Agentic Applications for 2026 (9 December 2025), ASI09 Human-Agent Trust Exploitation: polished summaries lead reviewers to approve harmful actions; over-escalation induces rubber-stamping. | G | "A technical lead must tune the autonomy boundary..." |
| Laban, Hayashi, Zhou and Neville (May 2025): requirements dripped across a multi-turn chat cut performance 39% on average across 15 models; one consolidated prompt recovered 95.1% of single-turn performance. Peer reviewers note the simulated user never corrected wrong assumptions. | G | "Furthermore, in a May 2025 preprint (arXiv:2505.06120)..." |
| 10,000 tickets a month at 1,500 input and 400 output tokens each cost $3.50 a month on the smallest tier, $140 on the upper-mid tier and $280 on the frontier tier. | G | "In Support Operations (functional example), a team processing 10,000 tickets..." |
| Hamel Husain (practitioner, evals FAQ): "Start with error analysis, not infrastructure."; "whack-a-mole" prompt edits without evals. | G | "As Hamel Husain advises..."; "Stuffing every edge case into a sprawling system prompt..." |
| OpenAI: "Set a deadline and a maximum number of function calls... Stop if you reach either limit, the model refuses, or the response is incomplete. Tell the caller why you stopped." | O | "Quotable: 'Set a deadline and a maximum number of function calls..." |
| Seed: the G/T C S template (goal or task; context; success criteria), task versus goal, the one-question test, stopping conditions and hand-back triggers, the reversible-versus-shared hand-back rule, success criteria rules (yes or no, under a minute, 5 to 7 lines), the weak list and its rewrite, "two corrections then restart" (Anthropic's Claude Code guidance), thinking billed as output, every turn re-sends the whole conversation, role helps voice but not accuracy, overthinking evidence. | S | "Every prompt you write in this course has three blocks..."; "Ask one question: could I write the steps myself..."; "The rule of thumb for hand-backs..."; "Weak: 'The report is accurate...'"; "The 'two corrections then restart' rule..." |

## 4. Contradictions

| Topic | Readings, verbatim | Side the plan takes, and why |
|---|---|---|
| Model prices | C and G: "Claude Fable 5.2 ... $8 / $40", "Claude Sonnet 5.5 ... $2 / $10", "gpt-6.3-astra ... $8 / $40". O: "GPT-6.3 Astra costs $10 per 1K input tokens and $50 per 1K output tokens"; "Fable ~ $10/$50 (like Astra), Opus ~$5/$25, Sonnet ~$3/$15, Haiku ~$1/$5". S: "Sonnet 5 at \$2 in and \$10 out per million, Opus 5 at \$5 and \$25, Fable 5.1 at \$10 and \$50"; "Terra at \$2 and \$12, Sol at \$4 and \$20, Astra at \$10 and \$50". | C and G. Both cite the vendors' own pricing pages dated 2026-12-15; O cites an aggregator and Wikipedia and gets the unit wrong; S describes the previous generation (Sonnet 5, Opus 5, Fable 5.1). Every price on screen carries MONITOR. |
| Which OpenAI model sits in which tier | S's quick-reference table: "Mid (Sonnet / Terra)", "Top (Opus / Sol)", "Frontier (Fable / Astra)". C and G: gpt-6.2-sol is priced with Sonnet at $2 / $10 and gpt-6.1-terra at $1 / $5. | Teach the tiers by name (small, middle, top, frontier), as S itself advises ("Learn the tiers... rather than the names"), with Anthropic's four models as the one worked lineup. OpenAI names appear only as the parallel price row from C and G. |
| Is memory part of what an agent is? | Inputs: "a model in a loop with tools and memory". C: "treating memory as definitional, when Anthropic lists memory as an augmentation of the model". G: OpenAI names "Model, Tools, and Instructions"; Willison treats short-term memory as conversation history. O: "agent may use *memory*: it keeps the conversation history". | Keep the inputs' wording. Define memory as the conversation the loop carries from step to step (all three agree on that), with longer-lived memory added as a tool. No claim that memory is a separate pillar. |
| Are hallucinations inevitable? | C: Computerworld (22 September 2025) headline "OpenAI admits AI hallucinations are mathematically inevitable". OpenAI's post: not inevitable "because language models can abstain when uncertain". | OpenAI's own post, the primary source. |
| How big is a first test set? | C and G: Anthropic "20-50 simple tasks drawn from real failures is a great start". G: Husain's September 2026 guide, "100 diverse traces" for error discovery and "100+ cases" for mature suites. | Twenty cases as the starting set before features, named to Anthropic's 20 to 50. Mature suites growing past 100 is a narration clause where it fits. |
| Where to start on model choice | C: Anthropic "start with Claude Haiku 5.5... Upgrade only if necessary" and "Most workloads start with Claude Opus 5.5"; OpenAI "start with GPT-6.2 Sol at medium reasoning effort". G: OpenAI "hit your accuracy target with the strongest model first". S: "Tasks start in the middle tier and goals start at the top". | Teach both strategies, each gated by tests, and S's split (tasks start middle, goals start top) as practice. |
| Default effort | C: Sonnet 5.5 default "high", Opus 5.5 "medium", Haiku 5.5 "medium". S: "high is the default on current Claude models except one", "medium is the default on OpenAI's". C names "GPT-6.1 Sol defaults to medium" (sic; elsewhere gpt-6.2-sol). | Say only that defaults differ by model and vendor, and that the default is the place to start. MONITOR if a default is named. |
| Structured outputs: pure gain or a cost to reasoning? | Vendors (C, G): constrained decoding removes parsing errors. G: Tam et al., "a significant decline in LLMs reasoning abilities under format restrictions". | Both hold: strict schemas for the hand-off, free reasoning before the format. S states the same split. This is the click in the structured outputs segment. |
| SWE-bench progress | C: "from 40% to >80%" and elsewhere "started at 30% this year". | Not used. |
| Tool-use API shape in code | O shows `functions=` and `finish_reason == "function_call"` (Chat Completions, older). C and G show Anthropic `tool_use` / `tool_result` and OpenAI Responses. | C and G. On-screen code follows C's and G's excerpts. |

## 5. MONITOR flags

Locations follow plan revision 2 (twelve segments).

| Claim | Where it lands |
|---|---|
| Every model price and tier name in section 2 (Claude Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5; gpt-6.3-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna). Vendor pages, 2026-12-15. | Tiers and Prices, scenes 4 and 5; Building the Harness, scene 6 (cost per step) |
| The 10,000-ticket monthly costs ($3.50, $140, $280); they rest on the prices above. | Tiers and Prices, scene 6 |
| Claude effort level names (low to max), any named default, and the illustrative seven-times token figure (S). | Effort and Tokens, scene 4 |
| Cached input reads at a tenth of fresh input (G, S). | Instructions and Examples, scene 9 |
| OpenAI's hosted prompt objects shut down on 30 November 2026 (one brief). | Prompts as Code, scene 9 |
| CORE-Bench, Opus 4.5, 42% to 95% (benchmark, one brief; Anthropic article modified 2026-10-18). | Building the Harness, scene 10; Traces and Fixes, scene 9 |
| AT-AT tool-optimisation figures (preprint, October 2026, one brief). | When Tools Fail, scene 10 |
| Model IDs shown inside on-screen code (`claude-sonnet-5-5`, `claude-haiku-5-5`). | The Agent Loop, scene 9; Answers as Data, scene 5 |
| Laban et al. 39% drop and 95.1% recovery (one brief; peer reviewers note a simulated user that never corrects). | Traces and Fixes, scene 8 |

Historical paper results (ReAct 2022, Kalai et al. 2025, Tam et al. 2024) are fixed published figures and carry no MONITOR; the provenance file records them as single- or two-brief.

## 6. Genuine reversals

Topic numbers below are the original nine (topic 1 was removed at gate 1). Plan revision 2 adds reversals for the split segments: When Tools Fail (AT-AT: result feedback mattered as much as descriptions, G); Instructions and Examples (the prompt is not always the fix, C, G); Effort and Tokens (more thinking, worse answers, S); Tiers and Prices (a bigger model does not rescue work outside its reach, S); Criteria and Test Sets (tests are harder to build after launch, G).

| Topic | Reversal | Source |
|---|---|---|
| 1. What an agent is | A fluent answer feels like knowledge, and the grading that trained it rewards a confident guess over "I don't know". Also: the most capable-sounding design is often the wrong one; Anthropic finds a single well-prompted call or a fixed workflow is usually enough, and agents trade cost and latency for performance. | C, G (Kalai et al.; building-effective-agents) |
| 2. The agent loop | Letting the model look things up removed hallucination from ReAct's failures (0% against 56%), and created new failures of its own: 47% reasoning errors including repetitive loops, 23% empty search results. The loop that grounds the answer also needs a cap. | G |
| 3. Tools | We expect the prompt to matter most; Anthropic spent more time on its tools than on the prompt, and one change to absolute file paths made the tool use "flawless". A tool that hides a timeout as an empty result turns an outage into a confident wrong answer. | C; G |
| 4. Structured outputs | A schema that guarantees the shape can damage the content: a required field the source lacks forces an invented value, and strict formats during reasoning lower reasoning accuracy (Tam et al.). Reason first, format second. | G, S |
| 5. Harness | Tighter is not always safer: a less constrained scaffold plus grading fixes took Opus 4.5 on CORE-Bench from 42% to 95%. And instructions in a prompt are not a boundary; the harness enforces rules the model cannot talk its way past. | C; G |
| 6. Stop conditions | "Done" is the model's claim, not a fact: the transcript says "Your flight has been booked" and the database holds no reservation. A text-only end of turn is a report. | C, G |
| 7. Prompts | Fixing one case in a prompt quietly breaks others (whack-a-mole), so a prompt edit is a code change that needs a rerun and a recorded reason; OpenAI has moved prompts out of its hosted store and into application code. Role prompts set voice and do not raise accuracy. | G, C, S |
| 8. Models | More thinking can lower accuracy: models abandon correct answers under extended reasoning, and max effort "adds significant cost for relatively small quality gains". Effort is often a better lever than a bigger model. | S, C, G |
| 9. Evals | The test can be wrong too: part of Opus 4.5's 42% on CORE-Bench came from a grader that rejected 96.12 for 96.124991. Grade the outcome, not the path. | C |

## 7. Learning outcomes and topics

| LO | Claude brief | OpenAI brief | Gemini brief |
|---|---|---|---|
| 1 Fluent answer can still be wrong | Supported | Supported | Supported |
| 2 What an agent is; one-off against delegated against fixed workflow; task or goal | Partly supported (memory is an augmentation; task or goal is a framework definition) | Partly supported (fixed workflow inferred); task or goal Not supported | Partly supported (memory disputed) |
| 3 Trace one run of the loop | Supported | Supported | Supported |
| 4 G/T C S prompt; stopping condition and hand-back; versioned system prompt; TCR against GCS | G/T C S and TCR/GCS framework definitions, not testable; stop and hand-back Supported; versioning Supported | Not supported (course terms) | G/T C S Not supported; stop and hand-back Supported; versioning Supported |
| 5 Project; what each tool can read, do and remember; tool spec with structured output | Partly supported (read, do, remember card is course framing); tool spec Supported | Partly supported | Supported |
| 6 Harness with step and cost limits and checks | Supported (cost cap is custom code) | Supported | Supported |
| 7 Tier, effort and token surface | Partly supported ("token surface" undefined) | Supported | Partly supported ("token surface" undefined) |
| 8 Criteria checked in a few minutes; 20-case test set first; save runs | "Few minutes" Partly supported; 20 cases Supported (Anthropic 20 to 50); saved runs Supported | Partly supported | Criteria Partly supported; 20 cases and traces Supported |
| 9 Grade and fix the right thing | Partly supported ("new conversation" inferred) | Partly supported | Supported (Laban et al. for a fresh conversation) |

Topic claims the briefs rate partly supported, or that are course conventions. Scenes and narration state them as practice and never label them.

- G/T C S (goal or task, context, success criteria) is defined in the seed. TCR and GCS are named in the inputs and in the profile; no source, the seed included, expands their letters. Scenes name them exactly and define them by job: TCR is the task form, GCS the goal form.
- Task against goal and the one-question test ("could I write the steps myself, and would I want them followed?"): seed.
- The reversible-versus-shared rule for hand-backs: seed.
- What each tool can read, do and remember: course framing; tool definitions and permissions are sourced.
- Token surface: no vendor term. Defined here as everything the call is billed for: what goes in (instructions, tool definitions, history, documents) and what comes out (the visible answer and the hidden thinking, billed as output), after G's mapping.
- A check "in a few minutes", and each criterion "under a minute": seed practice, no external source.
- Twenty cases before features: the floor is the course's; Anthropic's "20 to 50 simple tasks... is a great start" backs it and is named.
- Done, give up, hand back as the three exits: supported in C and G; O calls hand-back implicit.
- Time and dollar caps in a harness: custom code (C: "No retrieved page documents time or dollar caps"); O and G cite SDK `max_budget_usd` and spend checks.
- "Start a new conversation" as a fix: C infers it; G supports it with Laban et al.; S names Anthropic's "two corrections then restart".
