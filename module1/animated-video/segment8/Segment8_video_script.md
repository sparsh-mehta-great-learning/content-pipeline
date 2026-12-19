# Video script: Segment 8

A prompt kept as a versioned file with its reasons recorded and every test case rerun, built from task and goal, G/T C S, TCR and GCS, using one shipment agent's prompt as the running example.

Voice notes for TTS:
- Conversational pace, a host thinking aloud with the cohort. Plain sentences, no rush.
- "G/T C S" is read "G T C S". "TCR" is read "T C R". "GCS" is read "G C S". "OpenAI" is read "open A I". "US" and "UK" are read as letters. The file name "prompts/shipment_agent.md" is read "prompts slash shipment agent dot M D".
- Numbers in words ("five hundred", "thirty percent", "forty files"). The date is read "the thirtieth of November, twenty twenty-six". Version labels are read "version three".

Pronunciation map (applied to the spoken text only):
- G/T C S -> G T C S
- TCR -> T C R
- GCS -> G C S
- OpenAI -> open A I
- OpenAI's -> open A I's
- US -> U S
- UK -> U K
- prompts/shipment_agent.md -> prompts slash shipment agent dot M D

---

## Segment 8: Prompts as Code
*Source: `Segment8_video.html`*

### Scene 1

Suppose an operations lead's shipment agent keeps telling customers that late parcels are on time. On Friday afternoon she opens the agent's prompt, adds one short line telling it to quote the courier's own delay notice, and the complaint clears. She goes home pleased. On Monday the team runs its saved test cases, the fixed set of requests that every change has to pass, and three of them fail. Nothing else changed over the weekend, so the Friday line is the suspect. But is it the cause? Nobody can say, because someone edited the prompt in place and last week's wording is gone. Practitioners call this pattern whack-a-mole, where fixing one case breaks another without warning, and it is most common in a sprawling prompt with an edge case stuffed in for every complaint. We have all made a change like hers. The cure is a record of what changed and why, kept beside the prompt itself. So what does that record look like, and where do we keep it?

### Scene 2

That Friday fix raises five questions, and we take them in the order we would need to answer them. First we define task and goal, and sort any piece of work with one question. Then we build a prompt from its three blocks, which we call G/T C S. Next we tell two shorthand forms apart, TCR and GCS, one for each kind of work. After that we keep the prompt in a versioned file that records the reason for each change. And last we rerun every test case after every change, which is the step that would have caught Monday's failures on Friday.

### Scene 3

Consider two requests that land on the same finance desk in one week. The first says to convert the expense export into one summary line per cost centre. We know what the answer looks like, we could write the steps, and we'd recognise a finished one at a glance. That is what we call a task: a bounded piece of work with a known output. The work itself is the boundary, so the prompt states the output exactly and needs no stopping rule. The second request says to find out why operating costs came in above plan, using only the finance folder. Which files come first, what counts as a driver, and when is the evidence enough? Nobody has written any of that down, and the agent will search, read and act along the way. We call this a goal, an outcome we want reached where the route is open. A goal needs two additions that a task never does. A stopping condition tells the agent when it is finished or out of budget. A hand-back trigger names the judgement calls we keep for ourselves.

### Scene 4

So how do we sort the next request without arguing about it? One question settles most cases: could we write the steps ourselves, and would we want the agent to follow them? If the answer is yes, it is a task. Rewriting a launch email to fit a word limit passes that test, and so does routing support tickets by a rule we already know. Now take a review of the courier's on-time performance for last quarter. Which late shipments matter, and how should we group them by cause? The steps depend on what the agent finds in the shipment log, so we couldn't write them in advance. The answer is no, which makes it a goal, and a goal needs a stop line before we send it. In everyday terms, a one-off prompt in a chat is usually a task, and long-running delegated work toward an outcome is usually a goal. The question does the sorting, and it also tells us how much to write: an exact output for a task, and an outcome with a stop and a hand-back for a goal.

### Scene 5

With the work sorted, what does the prompt itself contain? For the shipment agent, the first block says what the agent should accomplish, in one or two sentences, since models respond best to clear, direct instructions. For a goal, the stop and the hand-back sit in this block too. The second block gives the context, and it usually takes the most room. Models generalise from the reason behind an instruction, so we name the audience, say what happens with the result, and list the exact files to rely on and nothing else. The third block holds the success criteria, five to seven lines, most important first, each one answerable yes or no in under a minute. Writing them forces us to decide what a good result looks like before we send the prompt, and most people skip that step. The same list later becomes the sheet we grade the output against. Every prompt we write from here has these three blocks in this order. We call the template G/T C S, for goal or task, context and success criteria.

### Scene 6

Remember the two kinds of work, task and goal? Each gets its own shorthand for the same three blocks. For task-oriented work we use TCR. It states the output exactly and stops there, since current models follow instructions literally. A request that says can you suggest changes gets suggestions, while change this function gets changes, so we say which we want. For true goal-oriented agentic work we use GCS. It states the outcome, then the stopping condition, then the hand-back trigger. And here a general instruction usually beats a hand-written plan. Why would that be? The route a model finds often turns out better than the one we would have prescribed, and a fixed plan can't anticipate what the agent meets along the way. Picture a plan that says open the first file, then the second: one locked file derails every step after it. So for a goal we describe what must be true at the end and let the agent choose the route. A task prompt carries no stop line, and a goal prompt carries three parts. That is the whole difference between the two forms.

### Scene 7

Let's write the two extra lines for the shipment goal. The first is a stopping condition: process the five hundred most recent shipments, then stop and report how many remain. Without it, on a large log, the agent may run until the budget does. The second is a hand-back trigger. A marketing agent gets this one: stop and ask before recommending a cut of more than thirty percent to any single campaign. Which actions deserve a trigger? Reversible, local actions can run to completion. Actions that are hard to undo, touch shared systems or are visible to others should wait for us. But a stop written once is a hope. So we copy each line into the success criteria as a yes or no check: did the agent stop at five hundred, and did it ask before any cut above thirty percent? And when a prompt carries more than five to seven hard constraints, we split it into two prompts. The first reasons in free text, and the second applies the format and carries any actions, since rigid structure imposed mid-reasoning degrades the reasoning.

### Scene 8

Let's replay Friday with the prompt kept as a file. The shipment agent's standing instructions live in a text file in the team's repository, prompts/shipment_agent.md, under version control. That is what we call a versioned prompt file: the prompt saved as a file where every change stays on record, dated and reversible, with the reason written beside it. Now the lead's Friday line goes in as version three, and its change-log entry says to hand back any customer legal threat, since two test cases failed. The reason takes one line to write, and it is the line Monday's reader needs. Then the team reruns every test case, the two that failed and all the rest. Two cases now pass and none breaks, so version three ships. Had one broken, the file would show what to undo. Picture the same habit in HR. A benefits-policy agent mixes up US and UK parental leave rules. The HR lead adds a clarifying rule and two contrast examples, logs the ticket in the commit message, and reruns the policy cases to confirm the US answers still pass.

### Scene 9

The same habit has a name in OpenAI's prompting guide, which says to treat prompts as application code. It tells teams to keep every production prompt in versioned modules and to ship and roll back edits the way they ship any other change, with history, review, release tags and automated tests. So the loop for our prompt file has four stops. We edit the file, record why, rerun the test cases, and only then does someone review the change and release it. Who decides at that last stop? The lead does, and a prompt change that skips review is a code change that skipped review. One more piece of hygiene belongs in the loop. OpenAI recommends pinning production applications to specific model snapshots, because even different snapshots of models within the same family could produce different results. So a model upgrade is a prompt change, and it earns the same rerun. This is also where the hosted option ended. OpenAI's reusable hosted prompt objects shut down on the thirtieth of November, twenty twenty-six, and its migration guide moves teams to versioned prompts in their own application code.

### Scene 10

Everything so far assumed a clean split, and real work is less tidy. Take a task like summarising one courier report, with a known output and no stop line. Now keep the words and hand the agent forty files. Does the prompt still describe a task? The words are the same, but we can no longer check every result by eye, so the work has grown into a goal and now needs a stopping condition. The same shift happens when the agent has to act on outside systems, such as posting or sending, because a mistake then leaves our desk. So a task grows into a goal when the input outruns what we can check by eye. The reverse also happens. A goal with one obvious route is a task with extra ceremony. The distinction does one job well, which is telling us whether to write a stop and a hand-back, and it makes a poor filing system for every prompt we own. So we ask the question again whenever the input grows, and a new version of the file is the natural place to record the answer.

### Scene 11

So where have we got to with the shipment prompt? A task has steps we could write and a known output, and a goal needs a stop and a hand-back. Every prompt puts the instruction first, the reasons second and the checks last. TCR names the output exactly, and GCS adds the stop and the hand-back. The prompt lives in a versioned file that records the reason for each change, and every test case runs again after every edit. A task that outgrows our checks becomes a goal. All of that reduces to one habit: write the reason next to the change before saving it, since the person puzzling over the prompt on Monday is often the person who wrote it on Friday. Which leaves the question of which model should read the prompt once it is in good order.

---
