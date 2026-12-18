# Video script: Segment 9

Choosing a model tier on capability, cost and speed, pricing one real workload, and knowing when a smaller model is enough.

Voice notes for TTS:
- Conversational pace, a host thinking aloud with a colleague. Plain sentences, no rush.
- "Claude" is read "clawd". "Fable" is read "fay bull", "Opus" is read "oh pus", "Haiku" is read "high koo". "Sonnet" is the ordinary word. "FrugalGPT" is read "frugal G P T", "GPT-4" is read "G P T four", "BCG" is read "B C G".
- Model versions are read as spoken numbers, "Claude Opus five point five". Prices in words, "eight dollars", "ten cents". Percentages and counts in words.

Pronunciation map (applied to the spoken text only):
- Claude -> clawd
- Fable -> fay bull
- Opus -> oh pus
- Haiku -> high koo
- FrugalGPT -> frugal G P T
- GPT-4 -> G P T four
- BCG -> B C G

---

## Segment 9: Tiers and Prices
*Source: `Segment9_video.html`*

### Scene 1

We saved the prompt, and the reason for every change sits beside it, so the next question is which model should read it. Picture a support lead who sends ten thousand tickets a month to a frontier model at its highest effort, when all it has to do is sort each ticket into billing or shipping. That is like paying a senior trial attorney eight hundred dollars an hour to sort the office mail. The attorney will sort it correctly, and so would anyone else in the building. The difference shows up on the invoice, and in the wait for every answer. Nobody notices in the first week, because the sorting works. People notice when the bill arrives, and by then the habit has set. Choosing the model is a decision with a price attached, and someone on the team makes it whether they mean to or not. So how do we find the model that is enough for the job, without paying for one that is far more than enough?

### Scene 2

So that question breaks into five smaller ones, and we take them in the order each answer builds on the last. First we define three terms the rest depends on: model tier, list price and latency. Then we compare four tiers on price and speed, and price one month of the ticket workload on each of them. After that we choose the unit to compare models by, and settle whether to start small or start strong, since sensible teams argue for both. Last, we ask when a smaller model is enough. That question sits behind the whole segment.

### Scene 3

Before we choose, we need three words we can use without squinting. Take the ticket sorter again, and suppose the vendor offers four models for it, from a small, quick one up to a very large, slow one. Those four size classes are what we call model tiers, so a model tier is a class of model that trades capability for price and speed. Each tier costs something, and the vendor publishes the rate. That published rate is the list price, quoted in dollars per million tokens, with the tokens going in priced apart from the tokens coming out. A token is a small chunk of text, a little shorter than a word. Then there is the clock. The time from sending the ticket to getting the answer is latency, and for a support queue with a customer waiting, it matters as much as the bill. Can one of the three decide the choice alone? Each can be bought with the others, so the three move together, and the rest of this segment is about the exchange rate.

### Scene 4

Now we can read an actual price list. Anthropic's frontier model, Claude Fable five point two, costs eight dollars per million tokens going in and forty coming out, and Anthropic points it at demanding reasoning and long agentic work. One tier down, Claude Opus five point five takes four dollars in and twenty out, and Anthropic aims it at long-running coding and knowledge work. The middle tier is Claude Sonnet five point five, at two dollars in and ten out, which Anthropic calls the best combination of speed and intelligence. The small tier is Claude Haiku five point five, from ten cents in and fifty cents out, and it is the fastest of the four. Speed rises as the price falls, so every step down shortens the wait as well as the bill. Why learn the tiers when we could learn the names? Names change every few months. Vendors retire models and rename levels, and OpenAI and Google sell the same four-step shape under other labels. So we keep the tiers in our heads, small, middle, top and frontier, and look the names up when we need them.

### Scene 5

That price list has a gap of eighty times between its ends, and it hides in the half of the bill most of us forget to read. Every call bills the tokens going in and the tokens coming out at different rates. Output costs five times what input costs, on every tier we just saw, and the hidden thinking a reasoning model does before it answers counts as output. So the model bills the higher rate for every word of that thinking. On the frontier tier, a million output tokens cost forty dollars. On the small tier, the same million cost fifty cents. Forty dollars divided by fifty cents is eighty. Does the gap shrink if we only look at input? Eight dollars against ten cents is eighty again, and Anthropic and OpenAI both price their tiers this way. For a lead planning a budget, the sentence to carry is short: the frontier tier costs eighty times the small tier per token, so we should be sure the job needs it.

### Scene 6

Now we can price the support lead's whole month. Picture ten thousand tickets, each one carrying about fifteen hundred tokens of ticket and instructions going in, with about four hundred tokens written back. Multiplied out, that is fifteen million tokens in and four million out. On the small tier, the input costs a dollar fifty and the output costs two dollars, so the month comes to three dollars fifty. On the top tier, Claude Opus five point five, the input costs sixty dollars and the output eighty, which makes one hundred forty. On the frontier tier, the input costs one hundred twenty dollars and the output one hundred sixty, for two hundred eighty. The tickets are the same, the prompt is the same, and so are the two piles. The same month of work costs eighty times more on the frontier tier. These are list prices before retries and thinking tokens, so a real bill runs higher on every tier. The ratio between them still holds, and it is the part to remember. Prices like these change every few months.

### Scene 7

A price per token is only half a price, though. The work still has to get finished. Say a cheap model misses the ticket's second question, so we run it again, and a third time, and then a teammate fixes the reply by hand. That is three runs and a human fix. The expensive model answers in one run and nobody touches it. Which one cost more? Add up the three runs and the teammate's time, and the cheap model often does. OpenAI's guide to building agents warns that a cheap model that retries five times or fails its tool calls can cost more than a middle-tier model that finishes cleanly on the first turn. Anthropic's cost guidance and OpenAI's own token help page say the same thing in their own words. So we compare models on cost per completed task, and we keep cost per token for the price list. Completed here means the output passed the checks we wrote for it, which is why the checks come before the comparison.

### Scene 8

With cost counted per finished task, the next choice is where to begin. Anthropic describes an efficiency-first path: start on the small tier, test, and upgrade only where the tests show a gap. OpenAI describes the reverse sequence: reach the accuracy target with the strongest model first, then swap in smaller ones, step by step, wherever the tests keep passing. Tests here mean a test set, a fixed list of cases with known correct answers. Both paths end in the same place, a cheaper model that still passes, and they differ in what a mistake costs on the way. A task like sorting a ticket has criteria we can check at a glance, so a cheap attempt costs one glance if it fails. A goal, like an agent working for an hour, may only fail at the end of that hour, and by then the cheap attempt has cost us the hour. So tasks start in the middle tier, with the small tier getting its turn once the tests pass, and goals start at the top. Which path suits a team depends on which mistake it can afford.

### Scene 9

Starting small works best when the work arrives as a mix, so we look at a job where it does. Picture a data team with fifty thousand archived PDFs, where the task is to pull a few structured fields out of each one overnight. Nothing about the job is urgent, so it can use batch pricing, where the vendor runs the requests later and halves the rates. The small tier reads every file. Then a schema check, a rule saying which fields must exist and what type each one is, looks at every result. Files that pass go straight into the archive, and only the files that fail go on to a stronger tier. Is that safe? It is as safe as the check is strict. The check decides which files ever reach a stronger model. Anthropic lists routing easy questions to smaller models and hard ones to capable models as a documented pattern. One research team's paper, FrugalGPT, matched GPT-4 accuracy with up to ninety-eight percent lower cost, by sending queries to cheaper models first and escalating only when confidence was low.

### Scene 10

Routing sends hard work to a stronger model, which makes it tempting to think the strongest model solves anything we hand it. A field experiment says otherwise. Researchers at Harvard Business School and Wharton gave seven hundred fifty-eight consultants at Boston Consulting Group realistic tasks to do with and without AI. On tasks inside the model's competence, AI raised quality and speed. On one task built to sit just outside it, the consultants who used AI were nineteen percent less likely to reach the correct answer. The model sounded as sure as ever, and the consultants had no reason to doubt it. A bigger model moves that edge a little, and past the edge it still produces fluent answers that are wrong. So how do we know when a smaller model is enough? Anthropic's advice is that a smaller model is enough only when our own test set says so, and the same set tells us when a bigger one has earned its price. That is the evidence worth paying for, so the test cases come before the model choice.

### Scene 11

So where have we got to? A model tier trades capability for price and speed. Frontier output costs eighty times small-tier output, and ten thousand tickets a month make that visible. We compare models on cost per completed task. A cheap model that needs three runs and a human fix costs more than it looks. We start small or start strong depending on what a mistake costs, and we route the easy items down. A smaller model is enough when our own test set says so. Before choosing, we price one month of our own workload on two tiers. That leaves how long a model should think and how many tokens it may spend, which is where effort and tokens begin.

---
