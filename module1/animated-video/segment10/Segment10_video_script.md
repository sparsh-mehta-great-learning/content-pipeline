# Video script: Segment 10

What the effort level changes, what thinking and a long thread cost, when to raise or lower effort, and why more thinking can lower accuracy.

Voice notes for TTS:
- Conversational pace, a host thinking aloud. Plain sentences, no rush.
- "Simon Willison" is read "Simon Will ih son". "Epoch AI" is read "eh pock A I". "ACL" is read "A C L". "Anthropic", "OpenAI", "Claude" and "Gemini" are read as spelled. "xhigh" is spoken as "extra high".
- Numbers, percentages and multiples in words ("twenty-two thousand, two hundred and seventy-six", "five and a half times"). The year is read "twenty twenty-six".

Pronunciation map (applied to the spoken text only):
- Willison -> Will ih son
- Epoch -> eh pock
- ACL -> A C L
- AI -> A I

---

## Segment 10: Effort and Tokens
*Source: `Segment10_video.html`*

### Scene 1

An operations team has a shipment agent that writes a daily summary of late deliveries. The answer comes back in two lines, and the team reads it at a glance. Then someone opens the usage page, and the bill for that summary covers more than a page of text. Where did the rest go? Most of what a reasoning model spends never shows in the chat window. The model thinks before it answers, and the meter counts every token of that thinking. OpenAI's help center says reasoning tokens are billed as output tokens, so a short visible answer can use more tokens than its displayed text suggests. Anthropic's list prices charge five times as much for output as for input, so output is the costly direction. So the two lines we read are the small part of a purchase we never saw. That matters to all of us. The operations lead gets a surprise on the invoice, the developer gets a slow call, and the delivery manager gets a budget that missed. All three come back to one question, and the settings that answer it are the subject of this segment.

### Scene 2

Those hidden tokens raise five questions, and we take them in the order a careful person would ask them. First we name the terms, effort level, thinking tokens and token surface, and the bill makes no sense without them. Then we see what effort changes and what thinking costs. A long conversation has a cost of its own, so that comes next. After it we face the decision we make every day, which is when to raise effort and when to lower it. And we end on whether more thinking always helps, and the answer changes how we set the dial.

### Scene 3

The shipment agent needs a setting before it writes tomorrow's summary, and three terms decide what that setting costs. The first is a dial on the model, which runs from low through medium, high and extra high to max. Claude takes exactly those values, and OpenAI and Google offer the same kind of dial under their own names. This is what we call the effort level, the setting that tells the model how hard to work before it answers. Remember the hidden spend from the start? It has a name too. Thinking tokens are the tokens the model writes while it works the problem out, before the answer we read. Vendors bill them as output, whether or not we ever see them. Now the third term. Every call to the agent sends things in and gets things out: the instructions, the files, the tool results, the thinking and the answer. The meter counts each of them. So the token surface is everything that goes into a call and everything that comes out of it, and it is the whole of what we can tune.

### Scene 4

Suppose we run the same daily summary twice, once at low effort and once at high. At low effort the agent reads one file, calls one tool and checks its answer once. That is quick and cheap, and for a short list of late shipments it is probably enough. At high effort the same agent reads many files, calls more tools and checks again before it commits. So effort controls more than the length of the thinking. It sets how much the agent reads, how many tools it calls, and how far it pushes before it stops. Anthropic calls it a behavioral signal, and says it is no strict token budget. On the same prompt, Anthropic's own illustrative figure is that high effort generates roughly seven times more tokens than low. That is one vendor's example, so we treat it as a scale to remember and test on our own work. And because defaults differ between products, we leave the default on for anything outside the low effort jobs we list a little later.

### Scene 5

The cost of thinking shows up clearly on a request small enough to fit in one sentence. Simon Willison, a developer who tests new models in public, asked a local model to draw a simple picture. At its default high effort, the model wrote three thousand, two hundred and twenty-three tokens of visible output. It also spent twenty-two thousand, two hundred and seventy-six reasoning tokens that nobody saw. That is close to seven times as much hidden work as visible. Is that one odd case? Epoch AI, a research group that tracks AI trends, measured the pattern across benchmark runs. It found that reasoning models emit around eight times more tokens on average than models that do not reason. And moving OpenAI's reasoning models from medium to high effort raised their output by one point six times. So the answer we read is the small part of the spend, and the thinking is the large part. Vendors bill thinking as output, so the large part sets the price, and a summary that looks cheap can be a costly one to run.

### Scene 6

Thinking is one hidden cost, and the conversation itself is another. Suppose the operations team keeps one chat thread open all week for the shipment agent and asks a new question every few minutes. Each question feels small. But every turn sends the whole conversation back to the model, along with any documents attached to it. Anthropic's Claude Code team puts it plainly: turn forty is also re-reading the thirty-nine turns before it. One practitioner worked out the arithmetic and found that ten turns in one thread cost about five and a half times as much as ten separate one-turn chats. Caching softens this, but the cache expires, and changing the model or the effort mid-thread throws it away. So what do we do about it? Anthropic's help center calls starting a new conversation for each piece of work the single most effective lever for both quality and cost. The test is short. If the new message needs the earlier ones to make sense, we keep the thread. If it does not, we start fresh.

### Scene 7

Now we can decide where the dial belongs. The shipment agent does several jobs in a day, and they do not all deserve the same effort. We raise it where studies show that thinking helps. Anthropic lists planning, multistep problems, detailed document analysis and hard debugging, and OpenAI points reasoning models at ambiguous tasks and dense contracts. One study explains why. Extra thinking pays off on hard prompts, while easy prompts gain almost nothing from it. So we lower effort for extraction, formatting, classification and short rewrites. OpenAI's cookbook names those four as the jobs for minimal reasoning, and Anthropic recommends low effort for simple tasks and subagents, where speed and cost matter most. Pulling a tracking number out of an email is extraction. Sorting a ticket into a queue is classification. Neither gains from a long think, so both stay cheap. Planning how to reroute a week of delayed pallets does. So we match the dial to the job, and we leave the default alone for anything we have not measured.

### Scene 8

Suppose we cannot tell in advance which summaries are hard. Then we find out cheaply. We run every case at low effort first. Next we check each result against the criteria we wrote, and that check is where the pass and fail marks come from. Only the cases that failed run again, this time at high effort. Anthropic's cost guide describes this pattern for outputs we can check, and the pass rate held at about half the cost. The cost drops because most cases never needed the expensive run. One thing holds the pattern up, which is a check we can run by machine. Without criteria we cannot tell which cases failed, so every case would have to run at high effort. This is also why we reach for the effort dial before the model dial. Anthropic's model guide says tuning effort is often a better lever than switching models. And its academy tutorial adds that a frontier model at medium or low effort often outperforms an older model at high or maximum effort. So the order of repair is effort first, then tier.

### Scene 9

Effort has a cheaper companion, which is the length of the answer itself. Output costs five times what input costs, and vendors bill thinking as output, so a shorter answer saves more than a shorter prompt. OpenAI measured it. Cutting the output tokens by half cuts the response time by about half, while cutting the prompt by half saves only one to five percent. So we set the length in the prompt, in sentences or paragraphs, since Anthropic's guidance says models track word counts poorly. For the daily summary that means asking for the three worst delays and nothing else. Two habits trim the token surface from the other side. First, we name a file by its path. The agent then reads it once, or reads only the part it needs, while a pasted document gets re-read on every turn. Second, we switch off web search, research mode and the connectors that the task will not use. Each tool definition and each tool result adds tokens. Neither habit changes how the agent thinks, and both shrink what each call carries.

### Scene 10

It is tempting to turn the dial up and trust the result. We expect more thinking to give a better answer. The evidence says otherwise, and has for three years. The first systematic study asked reasoning models for the sum of two and three. They spent one thousand, nine hundred and fifty-three percent more tokens than conventional models, and one answer ran to thirteen separate solutions of the same addition. Is that only a toy sum? The pattern holds on real work too. On agentic software tasks, higher overthinking scores went with lower success, and picking the less overthought run raised success by almost thirty percent while cutting compute by forty-three percent. A twenty twenty-six study at the ACL language conference found models abandoning correct answers when pushed to reason longer. Anthropic's own guidance says max adds significant cost for relatively small quality gains. OpenAI says to use extra high only when our own tests show a clear benefit. So we do not start at max. A frontier model at max effort on every trivial step, with no measurement, is how teams optimize the wrong thing.

### Scene 11

We started from two lines of answer, and they were the small part of what we spent. The effort level and the token surface set the cost of every call. Vendors bill thinking tokens as output and every turn resends the thread. Higher effort makes the agent read more, call more tools and check more, so it earns its cost on hard jobs and wastes it on easy ones. A fresh conversation for each piece of work stops the thread from being re-read all week. We run cheap first, and we rerun the failures at high effort. And when a result disappoints, we tune effort before we switch models. Whether any of this worked is a question that only criteria can answer, and writing the criteria that tell us is where the next segment starts.

---
