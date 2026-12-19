# Video script: Segment 6

The three ways an agent run ends (done, give up, hand back), who signals each, where the hand-back line sits, and why done is a claim to check.

Voice notes for TTS:
- Conversational pace, a host thinking aloud. Plain sentences, no rush.
- "OWASP" is read "oh wasp". "ASI" is read letter by letter, "A S I". "SDK" is read "S D K" and "API" is read "A P I".
- Numbers and amounts in words. The shipment counts (five hundred, two hundred and twelve) are spoken in full.

Pronunciation map (applied to the spoken text only):
- OWASP -> oh wasp
- SDK -> S D K
- API -> A P I
- ASI -> A S I

---

## Segment 6: Knowing When to Stop
*Source: `Segment6_video.html`*

### Scene 1

Think of a time we handed a piece of work to a junior analyst and then went into meetings for the afternoon. Say it was a review of a courier's on-time performance, covering the five hundred most recent shipments in a log. Before we leave, the analyst needs three answers from us, and most of us have been caught out by at least one of them. What does finished look like? Without an answer, we come back to a half-done file or to a spreadsheet that has grown for hours. How long should the analyst keep going when stuck, before telling us? Without an answer, an afternoon disappears into one missing column. And which decisions belong to us? Those are the red lines, the points where the analyst stops and brings us the file. A good analyst asks all three before starting. An agent never asks. It does what the prompt allows for as long as the loop turns. So the answers have to be written down first, and they are the three ways an agent's run can end.

### Scene 2

Those three answers raise five questions, and we take them in the order a careful analyst would ask them. First we name the three exits and give each a plain definition: done, give up and hand back. Then we look at who signals each one, since the model, the harness and our own code each play a part. Next comes the line that decides which actions wait for a person. After that we weigh the cost of asking too often against the cost of asking too rarely. Last, we check a finished claim against what really happened.

### Scene 3

The shipment agent gets its afternoon alone with the log, and it can end that afternoon in three different ways. Suppose it works through all five hundred shipments, ticks every success criterion and returns the vendor summary. That run ended well, and we call it done. Now suppose the courier's data feed fails three times in a row, and the harness stops the run and says why. Nothing was finished, yet nothing was left in doubt, so we call this one give up. And suppose the agent reaches a courier credit above the amount we set. The run pauses there, because a person has to decide, and we call that hand back. So done means every success criterion is met. Give up means a limit stopped the run and the agent states the reason. Hand back means the run paused for a person to decide. Each one is easy to recognise once we have written it down in advance. Without names for them, an agent can stop and leave us guessing which kind of stop it was.

### Scene 4

Of the three exits, done is the one we meet most, and it starts with the model. When the shipment agent has written its vendor summary, it ends its turn without asking for another tool. In Anthropic's API, the stop reason is then no longer tool use, and that is the model's signal. Should we believe it? Not yet, because a model that sounds finished may have skipped a shipment. So our code reads the answer against the success criteria, for example that every shipment has a status and every late one has a cause. If the answer meets them, the function returns done. If it does not, the run goes to a person with the answer attached. So the signal comes from the model, and the word done comes from our code. The check itself is ordinary code that answers yes or no for each criterion, so it costs almost nothing to run. That small cost is worth paying on every run. We write those few lines once, and every agent we build can use them unchanged.

### Scene 5

Sometimes the agent cannot finish, and then the harness has to be the one that says so. Picture an order for the shipment agent to process the five hundred most recent shipments, then stop and tell us how many remain. That order is itself a limit. Remember the step limit and the cost limit in dollars? A step limit ends a run that keeps looping. Three failed lookups end a run that keeps hitting the same missing data. A reply cut off by the length limit ends a run that cannot finish its answer, and a refusal ends a run the model will not continue. The model decides none of these, since a counter or a flag in the code does. When a gate closes, the run leaves a note with the reason and the state: say, five hundred shipments processed and two hundred and twelve remaining. With that note a person can pick the work up without starting over. We can also write a plain phrase into the prompt for giving up and a different one for handing back, so the code can tell the two apart.

### Scene 6

The third exit needs a person, and the agent has to know ahead of time which moments those are. Suppose the shipment agent has finished its analysis and now wants to claim a service credit from the courier, for an amount over the limit we set. The prompt carries a rule for that moment: any credit above the limit waits for approval. Is a rule in a prompt enough? It is only a request, so our code enforces it before the claim goes out. The code pauses the run and saves where it stands. A person reads the proposed action and approves or rejects it. OpenAI's Agents SDK surfaces pending approvals for this purpose, and when the person answers, the run resumes from the saved point without repeating a finished step. The same pattern works outside operations. A pipeline-repair agent is done when its tests pass, and it hands back whenever its fix would change a production schema. In both cases the rule is written in plain words for the model and enforced by code that the model cannot talk its way past.

### Scene 7

Once we have met all three exits, the next question is who raises the signal for each one, since that decides where our checks go. Inside the loop the agent reasons, calls a tool and reads the result, round after round, until something ends it. Done comes from the model, which stops asking for tools, and then our code confirms it. The shipment agent says it has covered all five hundred, and the code checks that every shipment has a status. Give up comes from the harness. Nobody asks the model whether it feels like quitting, since a counter notices when the step limit arrives. Hand back comes from a rule in code. The prompt names the situation, and the code spots the courier credit above the limit and stops the run. So the model supplies the meaning, the harness supplies the hard limits, and our rules supply the red lines. OpenAI's practical guide to building agents draws the same split between the model's own signals and the harness's fixed exits.

### Scene 8

Deciding which actions go behind the gate falls to us. How do we choose? One test settles most cases. We ask whether the action can be undone and whether it stays inside our own files. Reading the shipment log, drafting the vendor summary and sorting late shipments by cause all pass, so they run to completion without anyone watching. These are cheap to repeat, so a mistake costs us a rerun and little else. Sending the summary to the courier, posting a claim in a shared finance system and changing a production schema fail it. They are hard to reverse, they touch shared systems, or other people see them, so they wait for a person. Where we set that line has a price. A low threshold means more review time and lower risk. A high threshold means more autonomy and more exposure to errors that compound, because each step builds on the last. So whoever owns the workflow sets the line, and a lead can take the cost of each setting into a planning meeting.

### Scene 9

Setting the line too low is a failure of its own. A team that approves everything soon stops reading, and OWASP, the group that publishes security risks for agent applications, lists human-agent trust exploitation as ASI nine. A stack of polished summaries stamped without reading is how that risk gets in. Setting the line too high fails differently: a write slips through that nobody meant to allow, or a retry loop spins unnoticed and spends money. The middle setting depends on how well we know the agent. Early in a rollout, we can require sign-off on every medium and high risk write, which costs review time and also shows us the edge cases for the test set. Once the pass rates settle, low-risk actions can move to automatic. One signal does not belong in this balance, which is asking the model how confident it feels. A fluent answer can sound sure and still be wrong, so a confidence figure from the model is a poor reason to skip a person.

### Scene 10

Everything so far assumes that done is true whenever the agent says so, and that assumption deserves one more look. Anthropic's own article on evaluating agents describes a flight agent whose transcript ends with the words your flight has been booked. The test that matters is whether the reservation exists in the database, and in that example it did not. The transcript made a claim, and the database held the outcome. The same gap can open with the shipment agent. Its summary can say that all five hundred shipments are processed while a dozen have no status at all. That is why the check in our code reads the environment, such as a passing test or a saved row, and leaves the model's own words out of it. Anthropic's guidance for unattended agents puts it in one line: treat a text-only end of turn as a report, and look elsewhere for proof that the task is done. This also answers the question this module started with. A sentence can sound finished and still be wrong, and we find out by checking.

### Scene 11

So where does that leave the afternoon we handed over? Every run ends in one of three exits, and the answers we write down before leaving name each of them. Done starts with the model's signal and becomes true only when our code confirms it. A hand-back pauses the run for a person, and the rule for it lives in the prompt and in code. Reversible work runs on to the end, while hard-to-reverse work waits at the gate. A done is a claim until the database, the tests or a saved row confirm it. We write the stop as a line we can check, such as stopped after five hundred shipments and said how many remain. That line is also the first of the standing instructions an agent reads on every turn, which is where we go next.

---
