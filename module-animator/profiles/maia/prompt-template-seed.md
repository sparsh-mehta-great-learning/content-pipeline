# Prompt Template

# Prompt template for : goal or task, context, success criteria

## 1\. The template

Every prompt you write in this course has three blocks, in this order. Start with what you want accomplished. Follow with the context the AI needs to do it well. End with how you will judge the result.

```
GOAL or TASK
What the AI should accomplish, in one or two sentences.
If it is a goal, add the stopping condition or hand-back trigger.

CONTEXT
Audience: who reads or receives the output.
Situation: why this matters, what happens next, and any stakes.
Role and voice: the perspective and register to write in.
References: the exact files, documents, data, or examples to rely on, and nothing else.
Outputs: what the AI writes, saves, or sends, and where (only when the AI takes actions).

SUCCESS CRITERIA
5 to 7 lines, most important first, each answerable yes or no in under a minute.
Restate any stopping condition as a check.
Last line: the delivery criterion (format, length, and where the result lands).
```

### What each block does

**Goal or task.** This is the one thing the AI should accomplish. Write it as an outcome, in one or two sentences, before anything else. If the work is open-ended (the AI must search, read many files, or take actions along the way), add the point at which it should stop and the situations in which it should hand back to you. Section 2 explains when to call it a goal and when to call it a task.  
**Context.** This is everything the AI needs to do the work well, and it usually takes the most space. Name the audience, because tone, length, and vocabulary follow from who reads the output. Explain the situation: why the work matters, what happens with the result, and what is at stake if it is wrong. Give the role and voice to write in. Then list your references: the exact files, documents, data, or example outputs the AI should rely on. Treat that list as complete. The AI should work from what you name and nothing else, which keeps its claims checkable. If the AI will save, send, or post anything, say what and where.  
**Success criteria.** This is your checklist for judging the result. Write 5 to 7 lines, most important first. Each line should be something you can answer yes or no in under a minute by looking at the output. If the first block set a stopping point, repeat it here as a check. The last line always describes the deliverable itself: the format, the length, and where it lands. Section 3 gives the rules for writing these lines well.

### Why this order

Models respond best to clear, direct instructions, to specifics about the output you want, and to the reason behind each instruction, because they generalize from the reason. The first block carries the direct instruction, the second carries the reasons, and the third carries the specifics about the output. Writing the third block also forces you to decide what a good result looks like before you send the prompt, which is the step most people skip.

### Two drafting rules that apply to every block

Phrase constraints positively. "Write in plain prose paragraphs" works better than "do not use markdown". Naming a banned item draws the model's attention to it.  
Show the prompt to a colleague who knows little about the job and ask them to follow it. If they would be confused, so will the model.

## 2\. Goal versus task

The first block is named "goal or task" because you will write both kinds of prompt, and they call for different first blocks.

### A task

A task is a bounded piece of work with a known output. You know what the result should look like, you could describe the steps, and you would recognize a finished one at a glance. When you write a task, state the output and leave nothing to inference. Current models follow instructions literally, so "can you suggest changes" gets suggestions, while "change this function" gets changes. Say which you want.  
A task prompt rarely needs a stopping condition. The task itself is the boundary: rewrite this email, extract these figures, translate this table.  
Five task examples from knowledge work:

1. **Finance.** Convert the attached Q2 expense export into a summary table with one row per cost centre and columns for budget, actual, and variance in percent.  
2. **Marketing.** Rewrite the attached product launch email so it fits under 150 words and ends with a single call to action linking to the sign-up page.  
3. **Human resources.** Draft a three-paragraph reply to the attached candidate email declining the offer negotiation and confirming the original start date.  
4. **Sales.** From the attached call transcript, list every commitment the account executive made, with the timestamp of each.  
5. **Legal and compliance.** Compare the attached vendor contract against our standard clause list and mark each clause as present, modified, or missing.

### A goal

A goal is an outcome you want reached where the route is open and the model must make choices along the way: what to read first, what counts as relevant, when enough evidence has been gathered. You know what a good result achieves but you could not write the steps in advance, and the model may take actions (search, read many files, save, post) on the way. For this kind of work, a general instruction usually beats a hand-written step-by-step plan, because the model's route often turns out better than the one you would have prescribed.  
A goal prompt needs two additions that a task does not. The first is a stopping condition, so the model knows when the outcome is reached or when the work budget runs out ("process the 100 most recent tickets, then report how many remain"). The second is a hand-back trigger for judgment calls you want to make yourself ("if any variance exceeds 15%, stop and ask before posting"). The rule of thumb for hand-backs: reversible, local actions can run to completion; actions that are hard to reverse, affect shared systems, or are visible to others should wait for your confirmation.  
Five goal examples from knowledge work:

1. **Finance.** Find out why Q2 operating costs came in above plan, using only the files in the finance shared folder, and tell me the three largest drivers. If you cannot reconcile a figure to a source file, flag it rather than estimating.  
2. **Marketing.** Work out which of last quarter's twelve campaigns produced the best cost per qualified lead, and recommend where to shift next quarter's budget. Stop and ask before recommending a cut of more than 30% to any single campaign.  
3. **Human resources.** Review the fourteen exit interview transcripts in the folder and identify recurring reasons for leaving. Report a reason as a pattern only when three or more people cite it.  
4. **Operations.** Evaluate the courier's on-time performance for last quarter from the shipment log, group late shipments by root cause, and prepare the vendor review summary. Process the 500 most recent shipments, then stop and report how many remain.  
5. **Product.** Read the 200 most recent support tickets tagged "onboarding" and tell me whether the sign-up flow change in March reduced or increased confusion. Hold the summary as a draft for the product lead to review before it goes to the channel.

### Telling them apart

Ask one question: could I write the steps myself, and would I want the AI to follow them? If yes, it is a task. Write the output precisely and skip the stopping condition. If no, because the steps depend on what the AI finds along the way, it is a goal. Write the outcome, then the stop, then the hand-back.  
The line is not sharp. A task grows into a goal when the input outruns what you can check by eye, or when the AI must act on external systems. One rule applies at the boundary: when a prompt carries more than 5 to 7 hard constraints, or when heavy analysis must land in a strict format, split it into two prompts. The first reasons in free text. The second applies the format and carries any actions. Rigid structure imposed while the model is still reasoning degrades the reasoning.

## 3\. Writing good success criteria

The third block is the one most people skip, and it is the one that decides whether you can tell a good result from a plausible one. Here are a few guidelines:

1) One criterion, one requirement. "Accurate and well organized" is two lines pretending to be one. If part of it can pass while another part fails, split it.  
2) Make each line answerable yes or no. "Every figure names its source file and cell" is a yes or no. "Citations are good" is a debate.  
3) Prefer checks you can do by looking, counting, or searching. "Under 400 words", "the emergency step is in the first paragraph", "the file is in the review folder". Save your judgment for the few qualities that need it.  
4) Keep every check under a minute. A line that takes ten minutes to verify will never be verified. Ask the AI to make checking easy: page numbers next to quotes, the source cell next to every figure.  
5) Name the mistakes you want to rule out. For each failure you have seen before, write a line that catches it: "no numbers appear that are absent from the source files", "the urgent item is not buried below routine ones".  
6) Cover both halves of an edit. "Update the Q3 figures" needs "the Q3 figures match the workbook" and "no figure outside Q3 changed". The second half is where AI edits go wrong quietly.  
7) Describe the result, not the method. Say what must be true at the end and let the AI find its route. Sometimes the right result is that nothing changed; "declines and explains why" is a valid criterion.  
8) Restate the stopping condition as a check. A stop written once at the top is a hope. Written again as a line you will verify, it becomes part of the grade.  
9) Keep the list to 5 to 7 lines, most important first, delivery last. Compliance drops as instructions stack, and the first lines get the most attention. If the list keeps growing, the job needs two prompts.  
10) Treat your first list as a draft. Run the prompt once, read the output, and revise the criteria. You will find requirements you did not know you had.

A weak list and its rewrite:  
> Weak: "The report is accurate, well-cited, and professionally formatted."  
> Rewritten: Every figure names the source file and cell. Percentages rounded to two decimal places. No figure outside Q3 changed. Urgent items appear before routine items. Used only the 4 named workbooks. Delivery: 'Q3\_Report.docx' saved to the review folder, one summary table with columns \[Department\], \[Budgeted\], \[Actual\], \[Variance %\].  
One more use for the list. Add "Before you finish, verify your answer against these criteria" to the end of the prompt. It catches errors, especially in code and arithmetic. Then treat the model's self-check as a first pass and never as the audit, for the reasons in the next section.

## 4\. Human audit of AI output

A prompt cannot guarantee its own output. The audit lives outside the prompt, and you own it. Run it in three steps, in this order: check the output against the prompt, then judge whether it says anything useful and true, then fix the language. Substance problems make style edits pointless, so style comes last.

### Step 1: check against the prompt

Run your success criteria yourself, line by line, including the delivery line. Do not grade on overall impression. If you split the work into two prompts, check the first output against its own criteria before it feeds the second. A weak first pass poisons the second silently, and the failure shows up two steps from its cause.  
Open two or three cited sources and confirm they say what the AI claims. AI citations often look right and fail to support the claim they sit next to.  
Never let the session that produced the work grade it. Models rate their own output too highly. Use a fresh session, a different model, or a colleague. For anything that moves money, changes policy, or sends a message, a person reviews before anyone acts.

### Step 2: the substance check

Your criteria cannot hold this step, and no automatic check can either. Run four checks in order, because failing an early one makes the later ones pointless.

1) Relevance. Does every section serve the goal and the reader? Restate the goal in one line and delete what does not serve it. Irrelevant content is the strongest single signal that makes a reader dismiss a document as machine-written filler.  
2) Information density. Does each sentence carry a fact, a number, a decision, or an action? Cut the ones that carry none, including any sentence that could appear unchanged in another company's document.  
3) Factuality. Does every checkable claim survive a source check? The citation spot-check covered the cited claims; this covers everything else: statistics, dates, named people. Verify, then correct or delete.  
4) Perspective. Does the document take the position it owes the reader? A recommendation memo that lists options and recommends nothing has failed. So has a one-sided claim presented as settled.

### Step 3: structure and language

Only after substance holds is it worth editing style. Professional editors working on AI text spend most of their effort on four things: imprecise word choice, convoluted sentence structure, exposition that restates the obvious, and cliché. Look for those first. One caution: a blanket rule to shorten AI text fails, because the most common missing ingredient is specificity, and adding the figure, the owner, or the date makes the text longer.

### Why you stay in the loop

Three of the qualities that most decide whether a reader trusts a document (relevance, coherence, and tone) have no reliable automatic measure, and models grade them poorly. Asking the model to self-check is worth doing, but a self-check is the model grading itself. The audit is a person deciding whether to act on the output.

## 5\. Where this template oversimplifies

This template is a teaching device. It papers over some real tensions, and you should know where.  
**Goal versus task is a spectrum.** The two definitions above are clean. Real work is not. A "task" that requires reading forty files behaves like a goal. A "goal" with a single obvious route is a task with extra ceremony. The distinction is useful for deciding whether to write a stopping condition, and less useful as a taxonomy.  
**The 5 to 7 constraint budget is a habit, not a law.** It comes from benchmarks that measured how instruction-following degrades as constraints stack. Models improve, and vendors describe current models as following instructions precisely. Treat the budget as a sound default and re-test it against the model you use.  
**Criteria for the model versus criteria for you.** This template asks you to write success criteria into the prompt, where the model reads them, and to use the same list to grade the output afterwards. The two uses overlap but are not identical. A criterion written for the model to satisfy may differ from one written for a reviewer to check. We merge them because one list is what you will maintain in practice.  
**Role and persona.** Giving the model a role helps set tone and framing. It does not raise factual accuracy, and in some tests it lowered it. Use a role for voice. Verify facts separately.  
**The evidence behind the criteria rules is borrowed from evaluation work.** The rules in Section 3 come from research on grading model output at scale. We apply them to a person writing one prompt. The edit categories in Section 4 came from professional writers editing fiction, and their transfer to business writing is an assumption. The guidance here was aligned with one model vendor's documentation, and other vendors' advice was read second-hand.  
**A template cannot fix not knowing what good looks like.** If you cannot write the success criteria, you do not yet understand what you are asking for, and no prompt structure rescues a prompt whose author would not recognize a good answer. The template makes that gap visible in the third block, which is the most a template can do.

# Success Criteria Planner

# Planning the success criteria block

A narrow planner. It takes the first two blocks of a G/T C S prompt (goal or task, and context) and writes the third. Paste it into a chat, add your goal or task and context at the end, and answer any questions it asks.  
---

I have written the goal or task and the context for a prompt I will hand to an AI. Write the success criteria block for me. Do not do the work itself and do not rewrite the first two blocks.

What a success criterion is:

A line I can answer yes or no in under a minute by looking at the output. It describes what must be true at the end, not how the AI should get there. It carries one requirement. If part of it could pass while another part fails, it is two lines.

How to write the list:

Write 5 to 7 lines, most important first. Phrase each positively, as the state I want, not the mistake I want to avoid. Prefer checks done by looking, counting, or searching (a word count, a heading in the first paragraph, a file in a folder, a source next to every figure). Use a judgment check only for a quality nothing else can catch, and keep it to one or two lines. Ask the AI to make checking easy where it helps: the source cell beside each figure, the page number beside each quote.

Draw the lines from my goal and context in this order. First, the outcome itself: what is true when the work is done. Second, any stopping condition or hand-back trigger, restated as a check ("stopped after 100 tickets and reported the count remaining"). Third, the references: the output uses only the sources I named and nothing outside them. Fourth, both halves of any edit: what changed matches the instruction, and what was outside the instruction is unchanged. Fifth, one line for each mistake I say has happened before with this kind of work. Last, the delivery: format, length, and where the result lands.

Drop any line that restates the goal in different words or that a reasonable reader could argue about. If the list needs more than 7 lines, write the 7 that matter most and tell me the job needs two prompts: one that reasons, one that formats and acts.

When to ask before writing:

Read my goal and context first. Ask questions only for what you cannot infer, in a single round, at most four, each with a suggested answer so I can accept or correct it in a few words. The questions worth asking are what I would check first to decide the output is good, what has gone wrong before with this kind of work, what must stay unchanged if the work is an edit, and the delivery format, length, and location if I did not say. If I cannot name what I would check first, stop and help me find it before writing anything, because that gap means I do not yet know what I am asking for.

If my goal and context answer everything, skip the questions and write the list.

Output:

The finished block under the heading SUCCESS CRITERIA, in one text block, ready to paste under my context. After it, one sentence naming any line you inferred rather than took from my words, and one reminder: run the prompt once, read the output, and revise the list.

Here is my goal or task and context:

# Settings guide

# Choosing the model and the effort level

## 1\. The decision guide

Work through this before you send a prompt that you expect to take more than a minute of the model's time. It assumes you have already written the G/T C S prompt, because the first question is one the template has already made you answer.

### The tree

Two design choices in the tree need saying out loud. Tasks start in the middle tier and goals start at the top, which is Anthropic's efficiency-first strategy for one and its capability-first strategy for the other \[13\]. The split is deliberate: a task has criteria you can check at a glance, so a cheap first attempt costs one glance if it fails, while a goal's failure may only surface after an hour of agent time. And the effort labels in the tree are Claude's; high is the default on current Claude models \[23\], medium is the default on OpenAI's \[32\], so "HIGH" at node \[B\] means the default on Claude and one step up on ChatGPT.

The diagnostic at the bottom saves more tokens than any node above it. Anthropic's Claude Code team frames the choice as one question: did the model not know enough, or did it not try hard enough? Missing knowledge is a context or model problem; skipped steps and thin verification are an effort problem \[11\]. Start with the defaults and reach for the dials only when the output tells you which one to turn \[11\]\[10\]. The "two corrections then restart" rule comes from Anthropic's best-practice guidance for Claude Code and applies to any chat: after two failed corrections, clear the conversation and rewrite the prompt rather than sending a third fix into a context that already holds the wrong attempts \[24\].

### The quick reference table

| Kind of work (from your G/T block) | Model tier | Effort | Thinking | Where |
| :---- | :---- | :---- | :---- | :---- |
| Rewrite, translate, summarise a short text, extract fields, classify, draft a routine reply | Mid (Sonnet / Terra) | Low or medium | Off | Chat |
| Arithmetic, spreadsheet logic, code, contract or statement analysis, anything with steps you will check | Mid (Sonnet / Terra) | High | On | Chat |
| Open-ended analysis with no file access: strategy memo, recommendation, plan, synthesis of pasted sources | Top (Opus / Sol) | High | On | Chat |
| Multi-file research, folder audits, repeated document processing, anything that saves or sends | Top (Opus / Sol) | High | On | Cowork / Work |
| Hours-long agent runs, irreversible or shared actions, work you cannot verify yourself | Frontier (Fable / Astra) | High | On | Cowork / Work |
| Proof, competition-grade code, hard debugging where a wrong answer costs more than the tokens | Top (Opus / Sol) | Extra high | On | Chat |

### Signs you have the dial wrong

Too much effort shows up as verbose output, scope creep, and a model that talks itself out of a correct answer \[10\]. That last symptom is not anecdote. A 2026 ACL study found that extended reasoning is associated with models abandoning answers that were already correct, and that the marginal value of each additional reasoning token falls sharply at high budgets \[52\]. Too little effort shows up as missed instructions and work that stops early \[10\]; at low effort the model "would rather ask you for more context than spend tokens figuring something out on its own" \[11\].

## 2\. What you are paying for

Most of what a reasoning model spends is invisible in the chat window, so this section lists what the meter counts.

A token is about four characters of English, or three quarters of a word, so 100 tokens is roughly 75 words \[25\]. Word counts underestimate token counts, and the FinOps Foundation's guidance for tracking AI spend warns that this gap is large enough to break cost estimates \[47\]. Anthropic notes that its Claude 4.7 and later tokenizer produces about 30 percent more tokens than earlier models for the same text \[14\], so the same document costs more tokens than it did a year ago.  
Output tokens cost several times more than input tokens. Anthropic's list prices run at a 5x ratio for every current model (Sonnet 5 at \$2 in and \$10 out per million, Opus 5 at \$5 and \$25, Fable 5.1 at \$10 and \$50) \[14\], and OpenAI's are similar (Terra at \$2 and \$12, Sol at \$4 and \$20, Astra at \$10 and \$50) \[34\]. Thinking is billed as output. Both vendors state this in plain terms: Anthropic bills "for the full thinking process, not the thinking content visible in the response" \[16\], and OpenAI's help centre says reasoning tokens "are billed as output tokens", so "a short visible answer can therefore use more tokens than its displayed text suggests" \[25\]. Google's Gemini docs say the same about thought tokens \[38\]. Simon Willison's write-up of a local model gives the scale of the gap: at the default high effort a simple drawing request consumed 22,276 reasoning tokens to produce 3,223 tokens of visible output \[40\].

Reasoning models write more. Epoch AI's measurement across benchmark runs found reasoning models emit around 8x more tokens on average than non-reasoning models, and that moving OpenAI's reasoning models from medium to high effort raised output tokens 1.6x \[44\]. Artificial Analysis builds its cost-per-task index on the same observation: at identical per-token prices, a model that reasons longer costs more per task \[46\].

Every turn re-sends the whole conversation. This is the fact that is hardest to believe and the one that explains most surprise bills. Anthropic's help centre states that each turn resends "the conversation so far" plus project context plus the new prompt, and, of API bills, that "unexpectedly high numbers almost always trace back to very long sessions that were never cleared" \[5\]. The Claude Code team puts it as "turn 40 is also re-reading the 39 turns before it" \[12\]. One practitioner's worked arithmetic puts ten turns in one thread at roughly 5.5x the cost of ten separate one-turn conversations \[43\]. Prompt caching softens this (cache reads cost a tenth of a fresh input token on both platforms \[14\]\[34\]), but the cache expires after an hour on subscription plans \[12\], and any change of model or effort mid-conversation invalidates it \[12\]\[15\].

Agent surfaces cost more than chat. Anthropic says Cowork "consumes more of your usage allocation than chatting with Claude" because multi-step tasks need more tokens, and that its auto-approve mode costs more again because Claude reviews each action \[4\]. The enterprise consumption guide adds that Cowork has "intermediate token usage that may not be visible to end users" \[6\]. Tools and connectors are "token-intensive", so disabling unused ones stretches a limit \[2\]. Research mode is subject to the same limits as chat but uses them up faster \[8\]. On the OpenAI side, ChatGPT's Instant chat is "virtually unlimited" on Business plans, while reasoning, Pro, Work and Codex usage is metered \[27\], and Deep Research in Work draws on the Work allowance rather than a fixed monthly task count \[30\].

The frontier tier meters faster. On Claude Max and premium Team and Enterprise seats, Fable 5 and 5.1 are included up to 50 percent of the weekly limit and "use them faster than other Claude models"; on Pro and standard seats they run on pay-as-you-go credits \[9\]. OpenAI's rate card charges Astra at 250 credits per million input tokens against Terra's 50 \[29\]. Ethan Mollick's summary of the plan tiers is blunt: the expensive plans "are mostly buying you more hours of AI labor, not smarter AI" \[39\].

## 3\. Best practices for managing tokens

These are ordered by how much they save. The first two matter more than everything after them combined.

1) Start a new conversation for each piece of work. Anthropic calls clearing between tasks "the single most effective lever for both quality and cost" \[5\]. The cost half of that claim is the re-send rule above. The quality half has research behind it. Models have a finite "attention budget" and suffer "context rot" as the window fills \[21\], and Anthropic's API documentation states that "context is a finite resource with diminishing returns, and irrelevant content degrades model focus" \[20\]. Recall degrades when the relevant fact sits in the middle of a long context \[61\]. Padding the same question with irrelevant text lowers reasoning accuracy well before the technical limit \[62\]. The practical test for continuing a thread is whether the new message needs the earlier ones to make sense \[43\]. If it does not, start fresh. The G/T C S template makes this cheap, because a well-written prompt carries its own context.  
2) Use the agent surface only when the goal needs it. Anthropic's own advice is to use standard chat for tasks that do not need file access or long execution, and to batch related agent work into a single Cowork session rather than opening several \[4\]. The decision tree encodes this at Q3: a goal with no files and no actions belongs in chat.  
3) Reference files by path rather than pasting them. In an agent surface, a pasted or attached document is re-read on every turn \[12\]\[43\]. Naming the file lets the agent read it once, or read only the part it needs, which Anthropic's context-engineering guidance calls just-in-time retrieval and recommends over pre-loading \[21\]. In a plain chat, where you must paste, put the document at the top and the instructions at the end; Anthropic reports up to 30 percent better responses from that ordering on inputs above 20,000 tokens \[17\], which is why the template treats pasted material as sitting above the three blocks.  
4) Disable web search, Research and connectors you will not use in this conversation, because each tool definition and each tool result is tokens \[2\]\[37\].  
5) Set the output length in the prompt. The template's delivery criterion already asks for this. Anthropic's latency guidance says to specify limits in sentences or paragraphs rather than word counts, which models track poorly \[18\]. OpenAI's measurement of its verbosity setting shows why the setting matters: the same prompt produced 560, 849 and 1,288 output tokens at low, medium and high verbosity \[36\], and cutting output tokens by half cuts response time by about half, while cutting the prompt by half saves only 1 to 5 percent \[35\].  
6) Keep the constraint count to 5 to 7 and split reasoning from formatting. Compliance falls as constraints stack, measured on FollowBench across 13 models \[63\] and on ComplexBench's composed constraints \[64\]. A prompt that overruns the budget costs a re-run. The template's rule is to split into a reasoning prompt and a formatting prompt; the second one is short and can run at low effort on a smaller model.  
7) Use Research and Deep Research for questions that need five or more sources. Anthropic's threshold is "five or more tool calls over 1-3 minutes" and multi-source synthesis; a question answerable in one or two searches should use web search, and a reasoning-heavy task with no need for fresh data should use extended thinking instead \[7\]. OpenAI's guidance is the same shape: "use search for quick facts, and use deep research for depth", and if time is critical use standard chat \[30\]. The template's References line usually tells you which you need: a named list of files is a Cowork job, a research question with no named sources is a Research job, and a question with one obvious source is a search.  
8) Delegate the cheap parts. In agent surfaces, the top model can hand mechanical sub-steps to a smaller model in a subagent. Anthropic's context-engineering post describes subagents that spend tens of thousands of tokens and return a one to two thousand token summary to the main context \[21\], and its agent-design post recommends routing easy questions to Haiku and hard ones to Sonnet \[22\]. Willison reports that telling the top model to delegate implementation to Sonnet and mechanical edits to Haiku made his Fable allowance shrink "less quickly than before" \[41\].   
9) Watch the meter. Claude's Settings \> Usage page shows a five-hour session bar and weekly bars, with a separate weekly bar for the top models \[3\]. ChatGPT's Business and Enterprise pages publish estimated messages per five-hour window by model \[27\]. Check it before starting a long agent run, since a run that stalls on the limit halfway has spent its tokens for nothing.

## 4\. Best practices for choosing the model

1) Compare models on cost per completed task, not cost per token. Anthropic's cost guide says so directly \[19\], the Claude Academy tutorial repeats it for Cowork users \[10\], and OpenAI's token help page warns that "a lower price per million tokens does not necessarily produce a lower total cost" \[25\]. A cheap model that needs three runs and a human repair costs more than an expensive model that gets it right once.  
2) Default to the middle tier. Anthropic says Sonnet is "the right choice for the large majority" of coding work and that Opus "costs several times more per turn than Sonnet, and Sonnet more than Haiku" \[5\]; its enterprise guide recommends Sonnet as the default for an organisation \[6\]. OpenAI positions Terra as the everyday workhorse \[37\] and its reasoning guide says medium effort on the current model is "the default configuration for most workloads" \[32\]. The research on model cascades explains why a middle default is safe: FrugalGPT matched GPT-4 accuracy with up to 98 percent lower cost by sending queries to cheaper models first and escalating only on low confidence \[57\]; RouteLLM cut costs more than 2x with no quality loss using a learned router \[59\]; Hybrid LLM sent 40 percent fewer queries to the large model with no quality drop \[58\]. In a chat product you are the router. The decision tree in section 1 is a hand-built version of what those papers automate.  
3) Pick a starting strategy and stick to it. Anthropic describes two. Efficiency-first starts at the smallest model and upgrades only for a specific capability gap. Capability-first starts at Opus, lowers effort, and downgrades the model once the work is understood, moving to Fable only "if your evals at xhigh or max effort still fall short" \[13\]. For a student learning a new kind of task, capability-first is the better teacher, because a strong first result shows what good looks like and the success criteria can then be tested against cheaper settings. For repeated routine work, efficiency-first is cheaper over the month.  
4) Tune effort before switching models. Anthropic's model-selection page says "tuning effort is often a better lever than switching models" \[13\], and the Academy tutorial states that "a frontier model at medium or low effort often outperforms an older model at high or maximum effort" \[10\]. Anthropic's effort documentation gives a concrete equivalence: Sonnet 5 at medium effort is comparable to Sonnet 4.6 at high \[15\]. So the escalation ladder is effort first, then model tier, and the diagnostic in section 1 tells you which.  
5) Match the frontier tier to stakes, not to ambition. Mollick's advice for high-stakes questions is the most capable model at the high thinking level, and for Cowork or ChatGPT Work he would "start with Sol set to High for ChatGPT, and Fable or Opus set to High for Claude" \[39\]. The frontier models earn their price on long agentic runs \[13\], where the top-tier model may stall or take a wrong turn that costs more to repair than the price difference, and not on a rewrite or a summary.  
6) A bigger model does not rescue a task outside the frontier. In the field experiment on 758 BCG knowledge workers, AI raised quality and speed on tasks inside the model's competence and made participants 19 percent less likely to produce a correct answer on a task designed to sit just outside it \[71\]. Test-time scaling on knowledge-intensive questions raised hallucination rates rather than accuracy in a 2025 study of 14 reasoning models \[53\]. The prompt template's audit step exists for exactly this case; no model setting replaces it.  
7) Expect the names to change. OpenAI's GPT-5 family disappeared from the main API pricing table within a year \[34\], ChatGPT renamed its thinking levels in 2026 \[26\]\[31\], and Anthropic's pricing page carries a note about a price change that "will not occur" \[14\]. Learn the tiers (small, middle, top, frontier) rather than the names.

## 5\. Best practices for reasoning effort and thinking

Know what the dial controls. In Claude, effort is not only thinking length. It sets how many files the model reads, how many tools it calls, how much it verifies, and how far it pushes before checking in \[11\]\[15\]. Anthropic's illustrative figure is that high effort generates roughly 7x more tokens than low on the same prompt \[11\]. In OpenAI's API, `reasoning.effort` runs from none through minimal, low, medium, high and extra high to max, and the ChatGPT picker exposes the middle of that range as Instant, Medium, High, Extra High and Pro \[32\]\[26\]. Google's Gemini uses `thinking_level` with the same shape \[38\].

Leave the default on for anything not on the low-effort list below. Anthropic's default is high on every current model except one \[23\], and the consumer page says defaults "suffice for simple questions and general writing" \[1\]. OpenAI's default is medium and its guidance is that this is right "for most workloads" \[32\]. In ChatGPT, Instant mode switches itself to medium reasoning when a question needs it, and that automatic switch does not count against the manual reasoning allowance \[26\], which makes Instant the cheapest safe default for a routine question.

Raise effort for the cases where thinking is shown to help. Anthropic lists math proofs, competition coding, project planning, detailed document analysis and multistep problems \[1\]. OpenAI's reasoning guide puts high effort on hard debugging and deep planning and its best-practice guide points reasoning models at ambiguous tasks, needle-in-a-haystack retrieval and dense documents such as contracts and financial statements \[32\]\[33\]. The research basis is the test-time compute literature: on hard prompts, extra inference compute beats extra model size, and a difficulty-adaptive policy was more than 4x more efficient than spending the same compute uniformly \[54\]\[55\]. OpenAI's own o1 report showed accuracy on a hard maths benchmark rising roughly log-linearly with test-time compute \[73\]. Those gains are on hard problems. The same paper that found the 4x efficiency also found that easy prompts gain almost nothing from extra compute \[54\].

Lower effort for extraction, formatting, classification and short rewrites. OpenAI's cookbook names those four as the jobs for minimal reasoning \[36\], and its reasoning guide assigns `none` or low effort to retrieval, classification, drafting and execution-oriented work \[32\]. Anthropic recommends low effort for "simpler tasks that need the best speed and lowest costs, such as subagents" \[15\]. Gemini's docs say minimal or low thinking for fact retrieval and classification \[38\]. Anthropic's thinking guidance also notes that at medium and low effort the model may skip thinking entirely on easy inputs \[16\], so lowering effort is how you let it.

Do not use max. The overthinking evidence is consistent across three years. The first systematic study found o1-style models spending 1,953 percent more tokens than conventional models on "2+3=?", with one worked example running to 13 separate solutions of the same sum \[48\]. On agentic software tasks, higher overthinking scores correlated with lower success, and picking the less-overthought trajectory raised success almost 30 percent while cutting compute 43 percent \[49\]. Anthropic researchers constructed tasks where longer reasoning lowers accuracy outright, with Claude models growing more distracted by irrelevant detail the longer they reason \[51\]. A 2026 ACL paper found models abandoning correct answers under extended reasoning \[52\], and a TMLR survey catalogues the phenomenon under the name "overthinking" \[50\]. The vendors say the same thing about their top setting: Anthropic's effort page says max "adds significant cost for relatively small quality gains" and can overthink \[15\], and OpenAI says to use extra high "only when your evals show a clear benefit that justifies the extra latency and cost" \[32\].  
Set effort before the first message and leave it. Changing model or effort mid-conversation invalidates the prompt cache, so every prior token is re-billed at the full input rate on the next turn \[12\]\[15\]. Anthropic's enterprise guide notes the model selector "is sticky" across conversations \[6\], so check it at the start of each new one. The effort scale is also "calibrated per model, so the same level name does not represent the same underlying value across models" \[23\], and OpenAI states that "thinking time is not directly comparable across different models" \[31\], so re-test a setting when you change model.

Run cheap first and re-run failures at high when the output is checkable. Anthropic's cost guide describes the pattern: if outputs are verifiable, run at low effort, re-run only the failures at high, and the pass rate held at about half the cost \[19\]. The G/T C S template's success criteria are what make an output verifiable, so this pattern is available to anyone who wrote the third block properly. The research version of the same idea is adaptive effort selection: a per-step router that picks low, medium or high cut reasoning tokens up to 52.7 percent against fixed high effort on agent benchmarks with minimal loss \[60\], and models trained to decide whether to think at all cut long-form reasoning 50 to 90 percent \[66\] or shortened responses 53 percent while raising accuracy \[67\]. A 2025 survey collects these budget-forcing, early-exit and difficulty-adaptive methods in one place \[74\].

Ask for concise reasoning only on tasks the model finds easy. Prompt-level techniques can cut thinking tokens sharply. Chain of Draft matched chain-of-thought accuracy using as little as 7.6 percent of the tokens on arithmetic and commonsense tasks \[68\]; a concise-reasoning instruction cut response length 48.7 percent on multiple-choice questions \[69\]; putting an estimated token budget in the prompt cut output tokens 67 percent \[70\]. The caveat sits inside the second of those studies: the same concise instruction cost a weaker model 27.7 percent accuracy on maths \[69\]. A brevity instruction is a low-effort setting by another name, and it carries the same risk on hard problems; work on length-controlled reasoning shows accuracy trading off smoothly against the token budget rather than holding steady \[65\]. Anthropic offers a system-prompt line for this purpose: thinking "should only be used when it will meaningfully improve answer quality, typically for problems that require multistep reasoning" \[16\].

Know how your plan meters effort. In ChatGPT's chat product on Business and Enterprise, a Sol message costs the same credits at medium, high or extra high; "selecting a higher reasoning effort does not increase the per-message credit rate" \[29\], and on Enterprise the picker labels "do not change the underlying models, context windows, usage limits, or credit rates" \[28\]. In ChatGPT Work and Codex, billing is per token, so effort does change the cost \[29\]\[27\]. On Claude, effort changes usage on every surface \[2\]\[6\], and the consumer help page says higher effort means "you'll reach your usage limits faster" \[1\].

## Sources

Vendor documentation and help centres

1. Anthropic. "Change the model, effort, and thinking settings." Claude Help Center. [https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings](https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings)  
2. Anthropic. "How do usage and length limits work?" Claude Help Center, 13 July 2026\. [https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work)  
3. Anthropic. "Usage limit best practices." Claude Help Center, 2 June 2026\. [https://support.claude.com/en/articles/9797557-usage-limit-best-practices](https://support.claude.com/en/articles/9797557-usage-limit-best-practices)  
4. Anthropic. "Get started with Claude Cowork." Claude Help Center. [https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork](https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork)  
5. Anthropic. "Models, usage, and limits in Claude Code." Claude Help Center, 15 April 2026\. [https://support.claude.com/en/articles/14552983-models-usage-and-limits-in-claude-code](https://support.claude.com/en/articles/14552983-models-usage-and-limits-in-claude-code)  
6. Anthropic. "Claude Enterprise consumption guide." Claude Help Center. [https://support.claude.com/en/articles/14782391-claude-enterprise-consumption-guide](https://support.claude.com/en/articles/14782391-claude-enterprise-consumption-guide)  
7. Anthropic. "When should I use web search, extended thinking, and research?" Claude Help Center, 2 June 2026\. [https://support.claude.com/en/articles/11095361-when-should-i-use-web-search-extended-thinking-and-research](https://support.claude.com/en/articles/11095361-when-should-i-use-web-search-extended-thinking-and-research)  
8. Anthropic. "Use research on Claude." Claude Help Center, 2 June 2026\. [https://support.claude.com/en/articles/11088861-use-research-on-claude](https://support.claude.com/en/articles/11088861-use-research-on-claude)  
9. Anthropic. "Claude Fable models on your plan." Claude Help Center. [https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-plan](https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-plan)  
10. Claude Academy. "How to select the right effort setting for Claude Cowork and Chat." 2026\. [https://academy.claude.com/tutorials/how-to-select-the-right-effort-setting-for-claude-cowork-and-chat](https://academy.claude.com/tutorials/how-to-select-the-right-effort-setting-for-claude-cowork-and-chat)  
11. Hallie, L. "Choosing a Claude model and effort level in Claude Code." Claude blog, 7 July 2026\. [https://claude.com/blog/claude-model-and-effort-level-in-claude-code](https://claude.com/blog/claude-model-and-effort-level-in-claude-code)  
12. Hallie, L. "Maximizing the value of your Claude Code sessions." Claude blog, 14 August 2026\. [https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions)  
13. Anthropic. "Choosing the right model." Claude Platform Docs. [https://platform.claude.com/docs/en/about-claude/models/choosing-a-model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model)  
14. Anthropic. "Pricing." Claude Platform Docs. [https://platform.claude.com/docs/en/about-claude/pricing](https://platform.claude.com/docs/en/about-claude/pricing)  
15. Anthropic. "Effort." Claude Platform Docs. [https://platform.claude.com/docs/en/build-with-claude/effort](https://platform.claude.com/docs/en/build-with-claude/effort)  
16. Anthropic. "Steering thinking and cost." Claude Platform Docs. [https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost](https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost)  
17. Anthropic. "Claude prompting best practices." Claude Platform Docs. [https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)  
18. Anthropic. "Reducing latency." Claude Platform Docs. [https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency)  
19. Anthropic. "Optimizing for cost and intelligence." Claude Platform Docs. [https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence)  
20. Anthropic. "Context editing." Claude Platform Docs. [https://platform.claude.com/docs/en/build-with-claude/context-editing](https://platform.claude.com/docs/en/build-with-claude/context-editing)  
21. Anthropic Engineering. "Effective context engineering for AI agents." 29 September 2025\. [https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)  
22. Anthropic Engineering. "Building effective agents." 19 December 2024\. [https://www.anthropic.com/engineering/building-effective-agents](https://www.anthropic.com/engineering/building-effective-agents)  
23. Anthropic. "Model configuration." Claude Code Docs. [https://code.claude.com/docs/en/model-config](https://code.claude.com/docs/en/model-config)  
24. Anthropic. "Best practices for Claude Code." Claude Code Docs. [https://code.claude.com/docs/en/best-practices](https://code.claude.com/docs/en/best-practices)  
25. OpenAI. "Understanding and counting tokens." OpenAI Help Center, 2026\. [https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them)  
26. OpenAI. "GPT-5.6 and GPT-6 Pro in ChatGPT." OpenAI Help Center, 2026\. [https://help.openai.com/en/articles/20001354](https://help.openai.com/en/articles/20001354)  
27. OpenAI. "ChatGPT Business models and limits." OpenAI Help Center, 2026\. [https://help.openai.com/en/articles/12003714-chatgpt-business-models-limits](https://help.openai.com/en/articles/12003714-chatgpt-business-models-limits)  
28. OpenAI. "ChatGPT Enterprise and Edu: models and limits." OpenAI Help Center, 2026\. [https://help.openai.com/en/articles/11165333-chatgpt-enterprise-and-edu-models-limits](https://help.openai.com/en/articles/11165333-chatgpt-enterprise-and-edu-models-limits)  
29. OpenAI. "ChatGPT rate card (Business, Enterprise/Edu)." OpenAI Help Center, 2026\. [https://help.openai.com/en/articles/11481834-chatgpt-rate-card-business-enterpriseedu](https://help.openai.com/en/articles/11481834-chatgpt-rate-card-business-enterpriseedu)  
30. OpenAI. "Deep research in ChatGPT." OpenAI Help Center, 2026\. [https://help.openai.com/en/articles/10500283-deep-research-faq](https://help.openai.com/en/articles/10500283-deep-research-faq)  
31. OpenAI. "Model release notes." OpenAI Help Center, 2026\. [https://help.openai.com/en/articles/9624314-model-release-notes](https://help.openai.com/en/articles/9624314-model-release-notes)  
32. OpenAI. "Reasoning models." OpenAI API Docs. [https://developers.openai.com/api/docs/guides/reasoning](https://developers.openai.com/api/docs/guides/reasoning)  
33. OpenAI. "Reasoning best practices." OpenAI API Docs. [https://developers.openai.com/api/docs/guides/reasoning-best-practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices)  
34. OpenAI. "Pricing." OpenAI API Docs. [https://developers.openai.com/api/docs/pricing](https://developers.openai.com/api/docs/pricing)  
35. OpenAI. "Latency optimization." OpenAI API Docs. [https://developers.openai.com/api/docs/guides/latency-optimization](https://developers.openai.com/api/docs/guides/latency-optimization)  
36. OpenAI. "GPT-5 new params and tools." OpenAI Cookbook, 7 August 2025\. [https://cookbook.openai.com/examples/gpt-5/gpt-5\_new\_params\_and\_tools](https://cookbook.openai.com/examples/gpt-5/gpt-5_new_params_and_tools)  
37. OpenAI. "Pricing" (Codex and ChatGPT Work). learn.chatgpt.com. [https://learn.chatgpt.com/docs/pricing](https://learn.chatgpt.com/docs/pricing)  
38. Google. "Gemini thinking." Gemini API Docs, updated 9 September 2026\. [https://ai.google.dev/gemini-api/docs/thinking](https://ai.google.dev/gemini-api/docs/thinking)

Practitioner and industry sources

39. Mollick, E. "An opinionated guide to which AI to use to do stuff (Summer 2026 edition)." One Useful Thing, 23 July 2026\. [https://www.oneusefulthing.org/p/an-opinionated-guide-to-which-ai-b22](https://www.oneusefulthing.org/p/an-opinionated-guide-to-which-ai-b22)  
40. Willison, S. "Qwen 3.8 27B is excellent, but it defaults to wildly overthinking things." 16 August 2026\. [https://simonwillison.net/2026/Aug/16/qwen-38-27b/](https://simonwillison.net/2026/Aug/16/qwen-38-27b/)  
41. Willison, S. "Fable's judgement." 3 July 2026\. [https://simonwillison.net/2026/Jul/3/judgement/](https://simonwillison.net/2026/Jul/3/judgement/)  
42. Fowler, M. "Fragments: July 13." martinfowler.com, 13 July 2026\. [https://martinfowler.com/fragments/2026-07-13.html](https://martinfowler.com/fragments/2026-07-13.html)  
43. AI Codex. "Why starting a new chat almost always saves money." 17 April 2026\. [https://www.aicodex.to/articles/claude-session-economics](https://www.aicodex.to/articles/claude-session-economics)  
44. Emberson, L., Cottier, B., You, J., Adamczewski, T., Denain, J.-S. "LLM responses to benchmark questions are getting longer over time." Epoch AI, 17 April 2025, data updated 20 November 2025\. [https://epoch.ai/data-insights/output-length](https://epoch.ai/data-insights/output-length)  
45. Cottier, B., Snodin, B., Owen, D., Adamczewski, T. "LLM inference prices have fallen rapidly but unequally across tasks." Epoch AI, 2025\. [https://epoch.ai/data-insights/llm-inference-price-trends](https://epoch.ai/data-insights/llm-inference-price-trends)  
46. Artificial Analysis. "Intelligence Index methodology." 2026\. [https://artificialanalysis.ai/methodology/intelligence-benchmarking](https://artificialanalysis.ai/methodology/intelligence-benchmarking)  
47. Barney, J. "How to build a generative AI cost and usage tracker." FinOps Foundation. [https://www.finops.org/wg/how-to-build-a-generative-ai-cost-and-usage-tracker/](https://www.finops.org/wg/how-to-build-a-generative-ai-cost-and-usage-tracker/)

Academic sources

48. Chen, X., Xu, J., Liang, T., et al. "Do NOT think that much for 2+3=? On the overthinking of o1-like LLMs." arXiv 2412.21187, 2024\. [https://arxiv.org/abs/2412.21187](https://arxiv.org/abs/2412.21187)  
49. Cuadron, A., Li, D., Ma, W., et al. "The danger of overthinking: examining the reasoning-action dilemma in agentic tasks." arXiv 2502.08235, 2025\. [https://arxiv.org/abs/2502.08235](https://arxiv.org/abs/2502.08235)  
50. Sui, Y., Chuang, Y.-N., Wang, G., et al. "Stop overthinking: a survey on efficient reasoning for large language models." TMLR, 2025\. [https://arxiv.org/abs/2503.16419](https://arxiv.org/abs/2503.16419)  
51. Gema, A. P., Hägele, A., Chen, R., et al. "Inverse scaling in test-time compute." TMLR, 2025\. [https://arxiv.org/abs/2507.14417](https://arxiv.org/abs/2507.14417)  
52. Zhou, S., Ling, R., Chen, J., Wang, X., Fan, T., Wang, H. "When more thinking hurts: overthinking in LLM test-time compute scaling." Findings of ACL 2026\. [https://arxiv.org/abs/2604.10739](https://arxiv.org/abs/2604.10739)  
53. Zhao, J. X., Hooi, B., Ng, S.-K. "Test-time scaling in reasoning models is not effective for knowledge-intensive tasks yet." arXiv 2509.06861, 2025\. [https://arxiv.org/abs/2509.06861](https://arxiv.org/abs/2509.06861)  
54. Snell, C., Lee, J., Xu, K., Kumar, A. "Scaling LLM test-time compute optimally can be more effective than scaling model parameters." ICLR 2025\. [https://arxiv.org/abs/2408.03314](https://arxiv.org/abs/2408.03314)  
55. Wu, Y., Sun, Z., Li, S., Welleck, S., Yang, Y. "Inference scaling laws: an empirical analysis of compute-optimal inference for problem-solving with language models." ICLR 2025\. [https://arxiv.org/abs/2408.00724](https://arxiv.org/abs/2408.00724)  
56. Jin, Y., Wei, G.-Y., Brooks, D. "The energy cost of reasoning: analyzing energy usage in LLMs with test-time compute." arXiv 2505.14733, 2025\. [https://arxiv.org/abs/2505.14733](https://arxiv.org/abs/2505.14733)  
57. Chen, L., Zaharia, M., Zou, J. "FrugalGPT: how to use large language models while reducing cost and improving performance." TMLR, 2024\. [https://arxiv.org/abs/2305.05176](https://arxiv.org/abs/2305.05176)  
58. Ding, D., Mallick, A., Wang, C., et al. "Hybrid LLM: cost-efficient and quality-aware query routing." ICLR 2024\. [https://arxiv.org/abs/2404.14618](https://arxiv.org/abs/2404.14618)  
59. Ong, I., Almahairi, A., Wu, V., et al. "RouteLLM: learning to route LLMs with preference data." ICLR 2025\. [https://arxiv.org/abs/2406.18665](https://arxiv.org/abs/2406.18665)  
60. Yang, J., Hou, B., Wei, W., Bao, Y., Chang, S. "Ares: adaptive reasoning effort selection for efficient LLM agents." arXiv 2603.07915, 2026\. [https://arxiv.org/abs/2603.07915](https://arxiv.org/abs/2603.07915)  
61. Liu, N. F., Lin, K., Hewitt, J., et al. "Lost in the middle: how language models use long contexts." TACL 12, 2024\. [https://arxiv.org/abs/2307.03172](https://arxiv.org/abs/2307.03172)  
62. Levy, M., Jacoby, A., Goldberg, Y. "Same task, more tokens: the impact of input length on the reasoning performance of large language models." ACL 2024\. [https://arxiv.org/abs/2402.14848](https://arxiv.org/abs/2402.14848)  
63. Jiang, Y., Wang, Y., Zeng, X., et al. "FollowBench: a multi-level fine-grained constraints following benchmark for large language models." ACL 2024\. [https://arxiv.org/abs/2310.20410](https://arxiv.org/abs/2310.20410)  
64. Wen, B., et al. "Benchmarking complex instruction-following with multiple constraints composition." NeurIPS 2024 Datasets and Benchmarks. [https://arxiv.org/abs/2407.03978](https://arxiv.org/abs/2407.03978)  
65. Aggarwal, P., Welleck, S. "L1: controlling how long a reasoning model thinks with reinforcement learning." COLM 2025\. [https://arxiv.org/abs/2503.04697](https://arxiv.org/abs/2503.04697)  
66. Fang, G., Ma, X., Wang, X. "Thinkless: LLM learns when to think." NeurIPS 2025\. [https://arxiv.org/abs/2505.13379](https://arxiv.org/abs/2505.13379)  
67. Zhang, J., et al. "AdaptThink: reasoning models can learn when to think." EMNLP 2025\. [https://arxiv.org/abs/2505.13417](https://arxiv.org/abs/2505.13417)  
68. Xu, S., Xie, W., Zhao, L., He, P. "Chain of draft: thinking faster by writing less." arXiv 2502.18600, 2025\. [https://arxiv.org/abs/2502.18600](https://arxiv.org/abs/2502.18600)  
69. Renze, M., Guven, E. "The benefits of a concise chain of thought on problem-solving in large language models." IEEE FLLM 2024\. [https://arxiv.org/abs/2401.05618](https://arxiv.org/abs/2401.05618)  
70. Han, T., et al. "Token-budget-aware LLM reasoning." Findings of ACL 2025\. [https://arxiv.org/abs/2412.18547](https://arxiv.org/abs/2412.18547)  
71. Dell'Acqua, F., McFowland, E., Mollick, E., et al. "Navigating the jagged technological frontier: field experimental evidence of the effects of AI on knowledge worker productivity and quality." Harvard Business School working paper 24-013, 2023; Organization Science, 2025\. [https://papers.ssrn.com/sol3/papers.cfm?abstract\_id=4573321](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4573321)  
72. Becker, J., Rush, N., Barnes, E., Rein, D. "Measuring the impact of early-2025 AI on experienced open-source developer productivity." METR, arXiv 2507.09089, 2025\. [https://arxiv.org/abs/2507.09089](https://arxiv.org/abs/2507.09089)  
73. OpenAI. "Learning to reason with LLMs." September 2024\. [https://openai.com/index/learning-to-reason-with-llms/](https://openai.com/index/learning-to-reason-with-llms/)  
74. Alomrani, M. A., Zhang, Y., Li, D., et al. "Reasoning on a budget: a survey of adaptive and controllable test-time compute in LLMs." arXiv 2507.02076, 2025\. [https://arxiv.org/abs/2507.02076](https://arxiv.org/abs/2507.02076)  
75. Jegham, N., et al. "How hungry is AI? Benchmarking energy, water, and carbon footprint of LLM inference." arXiv 2505.09598, 2025\. [https://arxiv.org/abs/2505.09598](https://arxiv.org/abs/2505.09598)

# Prompt Planner \[OPTIONAL\]

# Grilling for knowledge work prompts

A prompt that runs the planning step. Paste it into a chat, describe the work at the end, and answer the questions it asks.

DO NOT USE THIS FOR SIMPLE TASKS/GOALS.  
---

I have a piece of knowledge work I want to hand to an AI. Help me write the prompt for it. Do not do the work itself. Ask me questions in rounds, then write the prompt using this template:

GOAL or TASK One or two sentences on what the AI should accomplish. If it is a goal, add when to stop and when to check back with me.

CONTEXT   
Audience: who receives the output and what they already know.   
Situation: why this matters, what happens with the result, cost of getting it wrong.   
Role and voice: perspective and register. Voice only, not accuracy.   
References: the exact files, data, or examples to use, and nothing else.   
Outputs: what the AI saves or sends, and where. Only if it takes actions.

SUCCESS CRITERIA Five to seven lines, most important first. Each one answerable yes or no in under a minute. Restate any stopping condition as a check. Last line states the delivery: format, length, where it lands.

How to run the interview:

Ask in rounds. Round 1 covers the outcome (what is true when the AI is done, not the activity), whether this is a goal or a task (task if I could write the steps myself and want them followed, goal if the steps depend on what the AI finds), the deliverable, the inputs, the audience, and for goals, the stopping condition and hand-back trigger. Also ask what I would check first to decide the output is good. If I cannot answer that, stop and help me find the check before going on.

Round 2 covers situation, role and voice, outputs and actions, what has gone wrong before with this kind of work, and hard constraints. Count the constraints. If there are more than seven, propose splitting into two prompts: one that reasons, one that formats and acts.

Round 3 is the success criteria. Draft them yourself from my answers and ask me to correct them line by line. One requirement per line. Result, not method. Phrase each positively. Cover both halves of any edit (what changed and what stayed the same). Each past failure becomes a criterion that would catch it.

Number every question, tag it with the template line it fills, and give a suggested answer so I can accept or correct it in a few words. If something can be answered by looking (files in a folder, length of a document, columns in a sheet), look instead of asking me.  
When every line has an answer or a deliberate "not needed", write the finished prompt in one text block with the headings above. Leave out any Context line marked not needed. Name the actor in every instruction and give direct commands ("change this", not "can you suggest changes"). End the prompt with "Before you finish, verify your answer against these criteria." Then note which lines you filled by looking things up, and ask me one question: does this prompt say what I meant?

Here is the work I want to delegate: \[describe it\]

