# Video script: Segment 11

How to write success criteria we can check in a minute, and why twenty cases from real failures come before the first feature.

Voice notes for TTS:
- Conversational pace, a host thinking aloud. Plain sentences, no rush.
- "Hamel Husain" is read "hah mel hoo sane". "SQL" is read "sequel". "JSON" is read "Jason". "Q3" is read "Q three". "Anthropic" and "eval" are read as plain English words.
- Numbers and dates in spoken form, for example "order eighty-eight twelve" and "the first of September, twenty twenty-six". Percentages and counts in words.

Pronunciation map (applied to the spoken text only):
- Hamel Husain -> hah mel hoo sane
- SQL -> sequel
- JSON -> Jason
- Q3 -> Q three

---

## Segment 11: Criteria and Test Sets
*Source: `Segment11_video.html`*

### Scene 1

Consider a team that has built a shipment agent, one that reads the carrier's delay notices and drafts a note to the customer. They try it on three orders, and all three notes come back right. Someone says it worked on the three things we tried, and that sounds like enough. Then the team adds a feature, a lookup for a second carrier. They try the same three orders again, get three good notes, and ship it. A week later a customer writes in about an order nobody tried, one with two delays stacked on each other, and the note covers only one of them. The customer is polite, and the team still owes an answer. Did the new feature cause that? Perhaps. Was the old agent any better on that order? Perhaps not. We cannot say, because nobody wrote that case down before the change. Three tries gave us a feeling, and nobody can compare a feeling from one week to the next. So how would we have known? That is the question for this segment, and it starts with what we mean by right.

### Scene 2

That fourth case raises five questions, and we take them in the order a careful team would. First we give four terms an exact meaning: success criteria, test case, test set and eval. Then we turn a weak list of criteria into lines that we can check in a minute each. After that we find out how far to trust the agent when it grades its own work. Next we settle how many cases we need before we write the first feature. And last we look inside one case, so we know what goes into it.

### Scene 3

The shipment agent gets one order that arrived late. We want to know whether the note it drafts is right, and right needs a meaning we can check. So we write yes-or-no lines about the note. It names the carrier. It gives the new delivery date. It adds no promise the carrier has not made. Those lines are the success criteria, and the agent can pass or fail each one. Next we pair that order with what a good note must contain, and one such pair is a test case. Keep twenty or more cases together, fixed, and we have a test set. Then we run the agent on every case and grade each note, line by line. Anthropic describes an eval as a test for an AI system: give it an input, then apply grading logic to its output to measure success. So an eval is the whole loop, the cases, the run and the grading. Why keep the set fixed? Because a set that changes between runs cannot tell us whether the agent changed.

### Scene 4

Suppose a finance team asks an agent for the quarterly report and writes one line of criteria. The report is accurate, well-cited and professionally formatted. Everyone nods, because it sounds like a standard. Then the agent hands in its finished work, and nobody can say whether it passed. We find tidy tables and a few footnotes, and still no way to answer. Accurate to whom, and checked how? That one line holds three requirements, and each of them starts an argument. So we rewrite it as lines that have an answer. Every figure names its source file and cell, and we check that by looking. Percentages carry two decimal places, and we check that by counting. No figure outside Q three changed, since the second half of any edit is where agents slip. Urgent items come before routine ones. And the finished file is one table in the review folder. Five lines, and a yes or a no waits at the end of each. Someone else could grade the same report and reach the same answer, which the first line never allowed.

### Scene 5

Each line in that list has to pass five gates before we keep it. The first gate is one requirement. Accurate and well organised is two lines pretending to be one, and if one part can pass while the other fails, we split it. The second gate is a yes or a no. A line saying every figure names its source file and cell has an answer, and a line saying citations are good starts a debate. The third gate is that we can check it by looking, counting or searching, like under four hundred words, or the file is in the review folder. We save our judgment for the few qualities that need it. The fourth gate is time. Nobody checks a line that takes ten minutes, so we ask the agent to make checking easy, with a page number beside every quote. The last gate covers the whole list, which stays at five to seven lines. Compliance drops as instructions stack up, and the first lines get the most attention. A list that keeps growing means the job needs two prompts.

### Scene 6

Those gates tell us how to build a line. They do not say which lines to write, and the best material is the mistakes we have already seen. Say the agent once put a figure into a report that appears in none of the source files, and nobody caught it for a week, until someone happened to check by hand. What line would have caught it? This one: no numbers appear that are absent from the source files. Now every report passes under that check, and an invented figure stops there. Each mistake we have met earns its own line. Edits earn two lines. When we ask the agent to update the Q three figures, we need one line saying they match the workbook and another saying no figure outside Q three changed. And remember the step limit on the shipment agent. A stop written once at the top of a prompt is a hope. Written again as a line we verify, it joins the grade. So one more line reads that the agent stopped within eight steps.

### Scene 7

One more use for the list goes at the very end of the prompt, as a line that asks the agent to check its answer against these criteria. The agent reads its own output line by line and fixes what it finds. This catches errors, especially in code and arithmetic, so we use it. Can it also be the grader? Only as a first pass, since a model rates its own output too highly. The session that produced the work already believes it. That is why the audit needs a different grader. A fresh session, a different model or a colleague reads the same output against the same lines, without the first session's confidence. And when the output moves money, changes a policy or sends a message, a person reviews it before anyone acts. Picture an agent that drafts a supplier payment and reports that every line passed. The finance lead still reads it, because the payment is real money, and a pass from the author is only a pass from the author.

### Scene 8

So how many cases do we need before the first feature? Many teams assume hundreds, and so they put the work off. Anthropic's guidance on evaluating agents says that twenty to fifty simple tasks drawn from real failures is enough to start. The reason is that early changes to an agent have large effects, so a small set is enough to see them. We take the floor of that range, which is twenty cases, written before the first feature. Real failures matter more than invented ones, since a failure that already happened is a case we know is hard. Anthropic also recommends writing evals before the agent can pass them, and it calls that eval-driven development. Twenty is where we start, small enough to finish and large enough to catch a change that breaks something. Hamel Husain, who publishes a guide to evaluating AI systems, says in his guide from the first of September, twenty twenty-six, that repeatable suites often grow past a hundred cases. So the set grows as failures arrive, and each new failure becomes a new case.

### Scene 9

Data teams already work this way, so their cases make a good model. Picture a team with twenty-five SQL questions, each with a known answer, graded by exact match. When one fails because a table was never described, the fix is the missing description. The shipment agent gets the same treatment. One case is a few lines of JSON, a plain text format of named fields. The input is the question about order eighty-eight twelve. The expected result says what a good note holds, which is both delay causes. The check says how we grade it, by looking for the customs hold and the port closure in the note. A last field marks the case as normal or awkward, since a set of easy cases proves very little. Each case is small and stands alone, so we can add one the day a failure appears. OpenAI's guidance asks for twenty or more sample inputs covering normal and edge cases. Anthropic adds the test for a good case: two domain experts would independently reach the same pass or fail verdict.

### Scene 10

That leaves the question of timing, and teams tend to get it wrong. They say a test set needs hundreds of cases and a proper tool, so it waits until after launch. Anthropic observes that teams procrastinate in just this way, and that evals become much harder to reverse-engineer after launch, when nobody remembers what the agent was meant to do. Early on, the failures are fresh. We remember the order that went wrong, and why. A fresh failure comes with its context: the order, the carrier data, what the customer expected. A case written while that is clear stays clear for whoever runs it next. Hamel Husain gives the starting advice in one line: start with error analysis, not infrastructure. That means reading the outputs, finding what went wrong and writing the case, before choosing any tool. The tools can wait for a later week. The cases can start with the failures we already remember. So before we write the next feature for the shipment agent, we write its first five cases from real failures, and the set is under way.

### Scene 11

So what began as three tries now gives us something to run again and again. The criteria are lines with a yes or a no at the end, each checked in a minute, one requirement to a line, with the mistakes we have already seen ruled out by name. The agent's own check counts as a first pass, and a fresh grader or a person does the audit. Twenty cases drawn from real failures come before the first feature, and each case holds an input, an expected result and a check. The smallest step is to write the first five cases from real failures before the next feature. Once those exist, every run needs saving so we can read a failed case afterwards, which is where the next segment starts.

---
