# Video script: Segment 1

What an agent and an eval are, why a demo that works is not evidence, and what evals give a team before and after launch.

Voice notes for TTS:
- Conversational pace, a host thinking aloud with a class. Plain sentences, no rush.
- "Eval" is read "ee VAL", the first two syllables of evaluation. "AI" is read as the letters A I. There are no other proper nouns.
- No figures or dates are spoken; the only count, "five demo runs", is read as words.

---

## Segment 1: What agent evaluation means and why it matters
*Source: `Segment1_video.html`*

### Scene 1

Consider a small clinic that lets an AI agent book its appointments, a made-up case, but a familiar one. Before launch, the team tries it five times. Each time a patient asks for a slot, and each time the agent finds one, books it and sends a confirmation. Five demo runs, five clean results, so the team switches it on. In its first week of real use, a patient asks for an appointment, and the agent books one without a pause. But the clinic is closed that day! The patient travels in and finds the door locked. That costs the patient a morning, costs the clinic a slot it could have filled, and costs both of them some trust. Nobody on the team saw it coming, since every run they watched went well. It worked when we tried it. So what went wrong, and what would have told the team before a patient found out?

### Scene 2

That question has an answer, and we'll reach it in four steps. First we define four words the rest depends on: agent, eval, task and launch gate. Then we look at why a demo that works proves so little, with the help of a shop agent and a refund. After that we name what evals give a team before launch. And last, we see why the testing goes on once the agent is live, which is where the clinic's closed day comes back.

### Scene 3

And by the time it does, we should be able to do four things. We can say what an agent is and what an eval is, in one sentence each. We can explain why a demo that works is no proof that an agent is ready. We can name three things evals give a team. And we can describe an eval as work a team keeps doing, long after the first test.

### Scene 4

The first of those, what an agent is, is easiest to see in the clinic's booking agent itself. Picture a patient asking it for a check-up next Tuesday morning. At its centre sits a language model, the kind behind any chat tool, and the model decides what to do first. Does it already know which slots are free? It has to look, so it checks the calendar, which is the first of its tools. It reads what comes back and decides the next step itself, which is to book the free slot. Then it writes the booking into the patient database, its second tool, and checks that the booking saved. Only then does it send a confirmation and stop, with the task done. So the request went round the same loop several times, and each pass picked one tool. That is what we call an agent. An agent is a language model that uses tools in a loop until a task is done. A model, some tools and a loop, and the loop is where it decides for itself.

### Scene 5

A chatbot can look a lot like that agent, so it helps to have a way to tell them apart. Picture the clinic's website chatbot, which answers questions about opening hours. Does it act in other systems? Usually it only replies, and the reply is the whole job. The booking agent does act in other systems, since it writes into the calendar and the database. A chatbot usually gives one reply to one message, while the agent works in several steps and picks each next one. When a chatbot gets something wrong, it rarely changes anything real. When the agent gets something wrong, a booking exists that nobody wanted. And that settles the last question, which is what a test must check. For a chatbot, checking the answer is usually enough. For an agent, a test checks the answer and what really changed in the calendar.

### Scene 6

So how would the clinic team know the agent is ready, before a patient tells them? They need an evaluation, or eval for short. A driving test is a good model. It puts the learner in a real car on a real road, and the examiner judges the driving itself. An eval works the same way, and it has three parts. The first is a set of realistic tasks, the requests real patients send, and those are what the agent will face. Each one is a task, which means a request plus what counts as success. Book a check-up on an open day is a task, and success is a saved booking the clinic can keep. The second part is a written rule for what counts as good, so two people judging the same run agree. The third is a score, so the team can see whether a change moved it. We'd judge a new employee the same way, on weeks of real work, since one good interview tells us little. So an eval is a repeatable test with realistic tasks, a rule for good, and a score.

### Scene 7

Why does an agent need all that, when a quick demo looks fine? Picture a different agent, one that handles returns for an online shop. A customer asks for a refund, and the agent replies that it has sent the refund. The message is polite and confident, and in a demo, that reply is all anyone sees. So the run looks like a pass. But the payments record shows no refund at all! The customer waits, then writes in angry, and the shop pays for the mistake in money, time and trust. The agent's message was a claim about the world, and only the record could confirm it. That's why a working demo proves so little. A demo shows what the agent said, on the runs we happened to pick. An eval checks what changed, on tasks written down in advance. Back at the clinic, the same kind of mistake raises a question. Whose benefit is at stake, the patient, the clinic, or the team that runs the agent? Usually all three, and a booking on a closed day costs each of them something.

### Scene 8

Once the clinic team has an eval, the closed-day problem becomes something they can catch, and the eval gives them three things. The first is a clear answer on whether to launch. The team sets a launch gate, which is a level of results they must reach before they release a change. Say the gate asks for every closed-day task handled correctly. The agent runs the eval, and it ships only when its score clears the gate. The second is a fair way to compare two versions. When someone rewrites the agent's instructions, version A and version B run the same tasks under the same rule. So the better score means better work, and the luck of a demo drops out. The third is a record. When a manager asks why the team held the launch for a week, the team can show the tasks, the rule and the scores. Who decides to ship, then? The people who set the gate, and now they can explain their choice.

### Scene 9

Now picture the agent clearing its gate and going live. Can the team stop testing at that point? For a day, perhaps, since real use soon brings cases nobody planned for. Remember the closed day from the start. No one on the clinic team thought to write that task, so no demo and no early eval could catch it. Once it happens in real use, though, the team can turn it into a new task. A patient asks for a day the clinic is closed, and success means the agent offers the next open day. That task joins the set, and the next run of the eval includes it. So the work runs in a loop. We evaluate, we launch, we watch real use, and every surprise becomes a new task for the next round. An eval is something a team keeps doing, for as long as the agent keeps working.

### Scene 10

Everything we covered points back to that closed day, which was a missing task all along. An agent is a language model that uses tools in a loop until a task is done, and that loop lets it change real things. An eval is a repeatable test with realistic tasks, a rule for good and a score. An agent acts, so a demo that worked is no evidence, and the refund the agent never sent looked fine too. Evals give a team a launch decision, a fair comparison and a record, and they keep running after launch. One small thing to try: before the next demo, write down three tasks and what counts as success for each. If nobody can agree on what success means, that's worth finding out before a patient does.

---
