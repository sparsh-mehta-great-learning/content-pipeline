# Video script: Segment 7

What a system prompt holds, how to write instructions with reasons, how to choose examples, and when the prompt is the wrong fix, shown on a shipment agent.

Voice notes for TTS:
- Conversational pace, a teacher thinking aloud. Plain sentences, no rush.
- "XML" is read "X M L". "markdown" is read "mark down". "Anthropic", "OpenAI" and "Claude" are read as usual.
- Numbers are spoken as words; "ninety percent" for the cache saving.

Pronunciation map (applied to the spoken text only):
- XML -> X M L
- markdown -> mark down

---

## Segment 7: Instructions and Examples
*Source: `Segment7_video.html`*

### Scene 1

Suppose a freight team gives its shipment agent a single line of instruction, which says you are a helpful assistant. A customer asks where a pallet is. The first reply runs to four paragraphs and apologises twice. The second says in transit and nothing more. The third offers a long note on customs law that nobody asked for. Each one is polite, and none is what the team wanted. All three are fair readings, since the agent has to guess everything the line leaves out, and it guesses differently each time. A short, vague prompt hands the guessing to the model. Whatever we meant by helpful, the agent never saw it. A real prompt also needs a stop line, the rule that says when the work is finished and when a person takes over. So what do we need to tell an agent, and how do we say it so the reading comes out the same each time? That is the question for this segment, and the answer starts with a few plain definitions.

### Scene 2

That one-line prompt raises five questions, and we will take them in the order we would meet them while building. We start with three terms we have used loosely until now: system prompt, instructions and examples. Then we open the shipment agent's own system prompt and see what a sound one holds. After that we write instructions that carry their reasons, and we pick a few examples that cover the awkward edges. Last comes the case that saves the most time: the failure that more prompt cannot fix. Each question gets a worked case from the freight team, so the answers come with something we can check.

### Scene 3

Before the shipment agent reads a customer's message, it reads a document that the team wrote once and that stays the same from one call to the next. We call that document the system prompt: the standing instructions an agent reads on every turn. Two kinds of material sit inside it. The first is instructions, which are lines of direction, and the useful ones carry their reason: reply in plain prose, because the reply lands in an email. A wrong date costs a customer a day, so another says to quote only dates the tracking system returns. The second is examples, which are cases we have worked through: a real customer question paired with the reply a careful colleague would send. So we have three terms. The system prompt is the document. The instructions tell the agent what to do and why, and the examples show what good looks like. Why keep them apart? Because they fail in different ways. A missing reason produces one kind of mistake, and a missing example produces another, so each needs its own fix. We start with what the document holds.

### Scene 4

Suppose we write the shipment agent's system prompt from scratch. It needs four groups of lines. The role says who the agent works for, in one sentence. The rules say what every reply must do. Tool guidance names the lookup to call before answering a status question, so the agent reads a date from the tracking system and never invents one. And the stop rules say when the work is finished, and which cases go to a person, such as any claim for damaged goods. Together the four groups run to about ten lines, short enough to read in one sitting. Wrapping each group in its own X M L tag keeps the groups apart, so the model never mistakes a rule for an example. Where does all of this go? Anthropic's API takes it in a system field, and OpenAI's takes it in an instructions field, each separate from the customer's message. That split matters. The customer's message changes on every call, the system prompt does not, and we write the standing part once.

### Scene 5

The first draft of a rule is usually a ban. The shipment agent's replies go straight into customer emails, where stray asterisks look like a mistake, so someone writes: do not use mark down. That works some of the time, but it names the very thing we want gone, and it gives the model nothing to reason from. The second draft says what to do: write in plain prose, because the reply goes into a customer email. Two things changed. The rule now describes the result we want, and it carries a reason. Does the reason matter that much? It does, because models generalize from reasons. An agent that knows the reply lands in an email will also skip headings and bullet lists, which nobody banned. Phrasing a rule as an action, with its reason attached, is the habit to build. Anthropic's guidance advises explaining the motivation behind each rule so the model generalizes accurately. A reason costs one clause, and it covers the cases we forgot to write down.

### Scene 6

A developer pastes a function into the agent and asks, can you suggest changes? The agent returns a tidy list of suggestions, and the function stays exactly as it was. The developer wanted the edit made. Was the agent being difficult? It answered the question we put to it, and a question about suggestions earns suggestions. Current models follow instructions literally, so the verb we choose decides what we get. The second request says change this function. Now the agent returns the edited function, ready to paste back into the file. Both requests were polite and reasonable. The function was the same, the agent was the same, and one verb differed. An agent acts on what it reads, so this matters more for agents than for chat. If we mean make the edit, we say so. If we want a review before anything changes, we say that, and we name who sees it. Literal reading spares us surprises when we are precise, and when we are not, it does what we typed.

### Scene 7

Say a team's code-review agent keeps missing one kind of problem, a function that works but ignores what happens when the call fails. Instructions describe that habit, but a worked review shows it. So the team adds three examples to the system prompt, each a real change paired with the review a senior colleague wrote. Anthropic recommends three to five examples for best results. Which three? The edge cases, because the easy ones already work: a change with no error handling, a clean change that needs no comment, and a change that looks wrong but is correct. That last one matters, since an agent shown only problems learns to find problems everywhere. Then the change meets a gate. The team runs the agent against its test set, the fixed cases it faces every time, and compares the pass rate before and after. If the rate holds or rises, the change merges. Examples also go stale. When the codebase moves and the examples stay put, they mislead the agent with full confidence, so we review them whenever the standards change.

### Scene 8

Many teams open a prompt with a role, and it is a sound habit. Tell the shipment agent it is a veteran freight coordinator, and the replies turn brisk and professional. Anthropic's guidance says that setting a role in the system prompt focuses the model's behavior and tone, and that even a single sentence makes a difference. So does the role also make the agent know more? A role sets tone and framing, and it does not raise factual accuracy; in some tests it lowered it. A confident coordinator's voice can sound certain about a delivery date the agent invented. So the date has to come from something checkable, the tracking tool, with a separate check that the date in the reply matches the date the tool returned. How do we know the whole prompt reads clearly? We show it to a colleague who knows little about the job and ask them to follow it. Anthropic calls this the colleague test, and if that person would get lost, the model will too.

### Scene 9

A system prompt that works well also travels with every single call. Picture the shipment agent on a busy day of customer messages, each one arriving behind the same role, rules, tool descriptions and examples. Paying full price to reread an identical front section, again and again, adds up. Providers answer this with prompt caching. When the front of a request matches the last one, the provider reads it from a cache, and on Claude a cached read costs about a tenth of fresh input, a saving of ninety percent. Prices like these change every few months, so the ratio is the part to remember. The saving depends on the front staying stable. Tool definitions, the system prompt and the examples go first and stay the same, and the parts that change go last. If someone edits the system prompt partway through a conversation, or adds a tool at the front, that invalidates the cache, and the next call pays full price and runs slower. A lead sets that habit, and the bill shows it.

### Scene 10

The shipment agent fails a test when it promises a delivery date for a pallet held in customs. So someone adds a line about customs to the system prompt. The agent now mentions customs in every reply, so that test passes and a different one turns red. A second line fixes that one, and a third case breaks. After a dozen rounds the prompt is long, and nobody remembers why the sixth line is there. Engineers who work on tests call this whack-a-mole: stuffing every edge case into a sprawling system prompt causes regressions, where each fix breaks another case. So when is more prompt the wrong fix? Anthropic's own documentation says that not every success criterion or failing test is best solved by prompt engineering. Choosing a different model may fix a problem of speed or cost more easily, and a stubborn edge case may belong in a check that runs outside the prompt. Before we write the next line, we ask whether a different fix would hold.

### Scene 11

The single line we started with has grown into a fuller prompt with parts, and each part has a job. The system prompt carries the role, the rules, the tool guidance and the stop rules. Each instruction says what to do and gives its reason. We name the action we want, because the agent reads it literally. A few examples cover the edges, and a role sets the voice without raising accuracy. A stable front keeps calls cheaper, and a prompt is one fix among several. Before we ship any of it, we show the prompt to a colleague who knows little about the job, and we listen to where they get lost. That prompt then needs a home where we can track every change, which is where the template and the versioned file come in.

---
