# Video script: Segment 5

The code around the model that sets which tools an agent may use, how far it may run and spend, and what it checks on the way in and out, shown on a shipment-delay agent.

Voice notes for TTS:
- Conversational pace, a host thinking aloud with a colleague. Plain sentences, no rush.
- "Claude" is read "clawd". "Sonnet" is the ordinary word. "Opus" is read "oh pus". "CORE-Bench" is read "core bench". "CI" is read "C I". "Kevin Welter" is read as spelled.
- Prices and limits in words, "two dollars per million tokens", "fifty cents", "twenty thousand characters". Percentages in words.

Pronunciation map (applied to the spoken text only):
- Claude -> clawd
- Opus -> oh pus
- CORE-Bench -> core bench
- CI -> C I

---

## Segment 5: Building the Harness
*Source: `Segment5_video.html`*

### Scene 1

A contractor is starting at a logistics company next week, and she is highly capable. She has never worked there before, and nobody has seen how she handles a deadline. On her first morning she gets a building badge that opens only the doors her job needs. She gets a company spending card with a daily cap. And she gets a list of approved vendors. Nobody doubts her skill. The company still sets up all three before she starts, since a capable person with no limits can run up a large bill in one afternoon. Now put an agent in her place. Say it handles shipment delays. It reads the carrier system, works out which orders are late, and drafts messages to customers. It chooses each next step itself, it can call tools that cost money, and some of its actions have no undo. So what stops it, and who decides what it may touch? The answer is code that sits around the model, and building that code is the work of this segment.

### Scene 2

So that question splits into five smaller ones, and we take them in the order a careful manager would ask them. First we give the code around the model a name and define its parts: the harness, the allowed tools, a limit, and the checks on what goes in and what comes out. Then we choose which tools the agent may use. After that we set the limits in code, and each limit needs a unit that matches what it protects. Next come the checks on the way in and the way out. Last, we weigh tight limits against loose ones, since both settings cost us something.

### Scene 3

Now say the shipment-delay agent runs with nothing around it. It reads the carrier system, finds a pile of late orders and starts writing to customers. One order sends it into the same lookup again and again, and every pass costs money. Nobody told it to stop, and nothing in the code can. So we add code around the model. A harness is the code around the model that decides what the agent may touch and when it must stop. It does four jobs. The first is a list of allowed tools, the only tools the agent may call. The second is a limit on steps, and the third is a limit on time and money. A limit is a number the code enforces, whatever the model wants. The fourth job is an input and output check, a screen that looks at the request before the model sees it, and at the answer before anything leaves the system. So the contractor's badge is the allowed tools, the spending card is the limits, and the sign-off gate is the checks.

### Scene 4

That gives the harness its first decision, which tools the shipment agent may call. It needs to read the carrier system and draft customer emails. Should it also send them, or issue a credit when a delivery is late? It could, and both would save a person a click. But a sent email cannot be unsent, and a credit moves money. So we sort every tool by risk. Risk follows from three things: whether the tool only reads or also writes, whether the action can be undone, and whether money moves. Reading the carrier system is low risk, because nothing changes. Drafting an email is medium, since the draft waits for a person to approve it. Sending and crediting are both high. That gives us two lists, and the harness builds the allowed list from them. A tool off the list never reaches the model, so the agent cannot call it, whatever it decides. Forget to restrict tools, and the agent may use anything it finds, web search and file access included. Risk follows from access, reversibility and money, so the allowed tools follow from risk.

### Scene 5

And all of those decisions fit in a handful of lines, with the first line setting the limits. It holds three constants: eight steps, fifty cents and one hundred twenty seconds. Next comes the allowed list, which names the two tools we approved and nothing else. The loop asks the model for its next move, and it passes along only the tools on that list. Then comes the line people forget. After every call, the code adds to a running total, multiplying the tokens used by the price per token. If that total passes the cost limit, or the clock passes the time limit, the code stops the run. A stopped run still has to end somewhere, so the harness hands the case back to a person, with the reason attached. The same thing happens if the loop uses all eight steps. So the shipment agent stops at eight steps or fifty cents a case, whichever comes first. Remember the contractor's spending card? This is the card, written as constants. Changing a limit means changing one number, and a colleague can review that change before it ships.

### Scene 6

But why does cost need a line of its own, when we already count steps? Picture the shipment agent on a case with a very long carrier history. Every step re-reads it, so one step carries sixty thousand tokens in and two thousand out. At the list price for Claude Sonnet 5.5, two dollars per million tokens in and ten dollars per million out, that step costs fourteen cents. Four steps cost fifty-six cents, and the budget is gone. The turn limit does not notice, since it counts steps and stops at eight whatever each one costs. Eight of these steps would cost a dollar twelve. A turn limit alone does not cap cost. The cost limit does its own arithmetic, tokens times price, after every step, and it stops the run after step four. A limit is only as good as its unit, since turns, tokens and dollars measure different things. Prices like these change every few months, so the habit to keep is the multiplication. And the dollar limit, the one a finance lead will ask about, belongs in code next to the step limit.

### Scene 7

Now limits cap what the agent spends and how long it runs, and the harness has one more job at each end of the run. Consider a CI triage agent, which reads a failed build and suggests the cause. A developer pastes in a log that runs past twenty thousand characters. The input check turns it away before any model call, since a huge input costs money and can bury the one line that matters. The same check screens for relevance and for injection, which is text hidden in a log or a web page that tells the agent to ignore its instructions. Tool content can carry that text too. A log that passes goes through the loop, and the agent writes its answer. Then comes the output check. Say the answer quotes a log line that contains a secret key. The output check looks for secrets, personal data and the right format, and it blocks that answer before it leaves. The log held a key and the model copied it, which is the slip a check exists to catch. Both checks are plain code, so they run every time.

### Scene 8

But could we write these rules in the prompt instead, and tell the agent never to issue a credit without approval? For most runs it would obey. Then a customer message arrives that says a manager already approved the credit, and the agent has to decide whom to believe. A rule in a prompt is an instruction the model can read, weigh and sidestep, especially when injected text steers it. A rule in the harness is a locked gate. The call to issue a credit never reaches the tool unless an approval exists. Anthropic's own guidance for Claude Code says that Claude Code enforces permission rules itself, and that instructions in a prompt do not change them. Kevin Welter, a practitioner who writes about Claude Code hooks, says it in one line: "Memory is context, not law. A hook is law." The same holds when one agent passes work to another. OpenAI's Agents SDK skips the receiving agent's input checks by default, unless we switch them on. So every agent in a chain needs its own gate, and the gate lives in code.

### Scene 9

And checks come in two kinds, each with a price. Rule-based checks are the ones we have used so far: a length limit, a pattern for secret keys, an allowed list, a cap on turns. They add almost no delay, cost nothing to run, and give the same answer every time. They also catch only what we thought to write down. Model-based checks fill that hole. A second model reads the request and answers a question such as, is this about shipments at all, or does this reply look safe to send. That handles cases no pattern anticipated, and it adds an extra model call, in a separate step, with its own delay and cost. Anthropic recommends running such a check in a separate model instance, so the model writing the answer does not also police it. OpenAI's guide to building agents makes the case for layers, and warns that no single check is enough alone. So the lead has a decision to make: how much delay and cost can this workflow carry? We put cheap rules at every gate, and add a model check where the risk is highest.

### Scene 10

Still, tight limits look like the safe choice, so should we always set them as low as we can? Anthropic's own article on testing agents shows what that can cost. On a benchmark called CORE-Bench, Opus 4.5 scored forty-two percent inside the first scaffold, which is the harness around the model. After a less constrained scaffold and some fixes to the grading, the same model scored ninety-five percent. The model had not changed. The limits and the grading had been hiding what it could do. So a limit can fail in two directions. Too loose, and a run loops, spends and acts with nobody watching. Too tight, and valid multi-step work gets cut off and handed back early, and we may decide the agent cannot do the job when the harness never let it try. Limits protect the budget, and limits set too tight hide what the model can do. So we set limits by testing. We run the agent on real cases, look at where the runs stop, and move the numbers. The lead picks the numbers, and a test set shows whether they were right.

### Scene 11

Altogether, the harness is the code around the model, and it sets the tools, the steps, the time and the money. The allowed list follows from risk, so reading sits low and sending sits high. Cost gets its own limit in dollars, since a turn limit alone does not cap it. Checks live in code, because the model can sidestep a note in a prompt and cannot open a locked gate. And we set limits by testing, since limits set too tight hide what the model can do. If we keep one habit, it is writing the cost limit in dollars next to the step limit, before the first run. When a limit does fire, the run ends in one of three ways, and that is where we pick up next.

---
