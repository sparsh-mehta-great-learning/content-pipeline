# Video script: Segment 12

Saving every run as a trace, choosing graders, allowing for run-to-run variation, matching each failure to a fix, and checking the grader itself.

Voice notes for TTS:
- Conversational pace, a host thinking aloud. Plain sentences, no rush.
- "Laban" is read "lah ban". "Opus" is read "oh pus". "CORE-Bench" is read "core bench". "SDK" is read "S D K". "Sonnet" and "Opus" are ordinary words.
- Numbers and percentages are spoken as words ("seventy-five percent", "ninety-six point one two").

Pronunciation map (applied to the spoken text only):
- Laban -> lah ban
- Opus -> oh pus
- CORE-Bench -> core bench
- SDK -> S D K
- OpenAI -> Open A I

---

## Segment 12: Traces and Fixes
*Source: `Segment12_video.html`*

### Scene 1

Consider a team whose shipment agent runs against twenty test cases every Friday. The agent reads carrier data and drafts delay emails for customers. This Friday, nineteen cases pass and one fails, case fourteen. Nineteen out of twenty sounds like a good week, until someone asks about the one. The team opens the results to find out why, and finds a red mark and nothing else. The run was never saved. There are no messages, no list of the tools the agent called, and no way to tell which version of the prompt made the failure. So the team does what most teams do, and runs case fourteen again. It passes. Is the problem fixed? We can’t say, as nobody saw the first attempt. An agent can vary from run to run, so a second pass proves little. That leaves a failure we can neither explain nor fix, since the right fix depends on what the agent actually did. And what it did is gone. So before the next failure arrives, here is the question to answer: what would we need to see to fix it?

### Scene 2

So that question has five parts, and we’ll take them in the order a careful team would meet them. First we name the three terms that carry the rest: trace, grader and trial. Then we save every run, tagged with the prompt version that made it. After that we choose what marks each run: code, a model or a person. Next we allow for runs that vary, since one attempt says little. And last we match each failure to the fix that suits it, which sometimes means starting the conversation over.

### Scene 3

Now go back to case fourteen and suppose we had saved the run. The agent read the order, called the carrier lookup, read what came back, and drafted an email to the customer. Every message, every tool call and every result in that sequence, kept in order, is what we call a trace. So a trace is a saved run, the full story of what the agent did. With it, we can follow the agent step by step and see where it went wrong. Anthropic’s guide calls this a transcript, and treats trace as another name for it. Something then has to decide whether that run was good. It might be a few lines of code, another model, or a person. That marker is a grader, which scores a run against our criteria. One more word. Case fourteen can run more than once. Each attempt at a single case is a trial. Run it twice and we have two trials, and the two can differ. Trace, grader and trial are all we need to build everything else.

### Scene 4

Next, saving every run takes about a dozen lines around the agent we already have. The first two lines load the test set and stop the run if it holds fewer than twenty cases. That check keeps us from adding features before the test set exists. Next, a loop sends each case through the agent, and gets back the final answer along with the full transcript. Then comes the grade: one line applies our criteria and returns pass or fail. Last comes the save. Every case writes one line to a file for this run, holding the case, the result, the prompt version and the whole trace. A failure means little until we know which prompt version made it. Change the prompt next week, and we can still tell which runs belong to which version. Some tools save runs for us. OpenAI’s Agents SDK turns tracing on by default, recording model calls, tool calls and guardrail checks. The setting that includes sensitive data defaults to on as well, so before tracing customer data, we decide who may read the traces.

### Scene 5

Once we save the runs, something has to mark them, and there are three kinds of marker to choose from. The cheapest is code. A short function checks that the delivery date is present, or that the refund matches the order total. Code is fast, cheap and objective, and it is brittle, since it only knows the exact thing we told it to look for. That makes code the right marker for anything with one correct answer. A model can mark what code can’t, like the tone of a delay email. It is flexible, but it varies from run to run, so we compare its marks with a person’s before we trust it. A person is the gold standard, and the costliest and slowest option. So who should mark what? Code can mark every run, since it costs almost nothing. A model can mark the judgment calls, once a person has checked it. And people check a sample, because their time is the scarcest. That split is a cost decision, and the team lead owns it.

### Scene 6

A grader marks one run, but how much does one run tell us? Say case fourteen passes three times in every four attempts. That is a seventy-five percent success rate for each trial. We run it once, and it passes. Good news? Barely, because one time in four it would have failed. That is also why case fourteen passed the second time, with nobody having fixed anything. Now ask for something harder: three passes in a row. Each trial is a fresh attempt, so the chances multiply. Three quarters, times three quarters, times three quarters, comes to about forty-two percent. So an agent that passes three attempts in four fails to pass three in a row more often than it succeeds. Anthropic’s guide uses these same numbers to show how much agents vary from run to run. So one passing run is a sample, and each case should run more than once. Every extra trial is another billed run, so the number of trials is a budget decision. That cost is small next to shipping an agent that passed by luck.

### Scene 7

Now suppose case fourteen fails in two of its three trials, and this time we saved the runs. Opening the trace, we see the agent called the carrier lookup, got back a status code nobody had explained to it, and guessed the delay. That is a failure we can name, and a named failure is one we can fix. Anthropic’s Claude Code team frames the choice of fix as one question: did the model not know enough, or did it not try hard enough? Here it did not know enough, because nobody had described that code. Missing facts call for the first fix: add context. Skipped steps or thin checking call for the second: raise effort, or move to a stronger model tier. Vague instructions or missing limits call for the third: update the prompt or the harness. And a thread that went wrong early calls for the fourth, a new conversation. Without the trace, every one of those would be a guess. The trace tells us which fix to try. We change one thing, then run the twenty cases again to see what moved.

### Scene 8

But the fourth fix needs more care, because it feels like giving up. When a conversation has gone wrong, most of us keep patching it. A long thread feels like context, but it keeps every wrong turn. A twenty twenty-five preprint tested that habit on fifteen models across six kinds of generation task. When the requirements arrived piece by piece over several turns, performance fell thirty-nine percent on average. Most of the drop came from models trusting early wrong assumptions. When the same requirements arrived together in one clean prompt, the models recovered ninety-five point one percent of their single-turn performance. That was a controlled simulation in which the simulated user never corrected a wrong assumption, so thirty-nine percent is a stress test. Real chats may fall less, but the direction is very probably the same. Anthropic’s guidance for Claude Code gives a practical limit: after two failed corrections, clear the conversation and rewrite the prompt with everything in it. That makes the fourth fix a cheap test. Write the requirements once, in one message, and run the case again.

### Scene 9

Everything so far has assumed the grader is right. Sometimes the grader is the thing that failed. Remember the code grader that checks an answer exactly? Suppose the saved run shows the agent answered ninety-six point one two, and the grader expected ninety-six point one two four nine nine one. That answer is correct to two decimal places, and the grader had no room for it. Anthropic’s own guide reports this on a benchmark called CORE-Bench. Claude Opus four point five first scored forty-two percent, partly because rigid grading rejected valid answers like that one. With a less constrained setup and the grading fixed, the same model reached ninety-five percent. So a failed case has two suspects, the agent and the grader. A person reading the saved run can tell which in seconds. Neither suspect shows up without the saved run. Anthropic advises that it’s often better to grade what the agent produced, not the path it took. Grading the output gives the agent more than one way to be right.

### Scene 10

So case fourteen comes down to five habits, in the order we met them. Every run gets saved with the prompt version that produced it. Code graders are brittle, model graders are flexible, and people are the gold standard we compare against. One passing run is a sample, so each case runs more than once. When a case fails, the trace points to the fix: more context, more effort, a better prompt or harness, or a fresh start. And before we blame the agent, we check that the grader was fair. A saved run turns a debate about case fourteen into a fix we can test. Twenty saved and graded cases tell us which fix we need.

### Scene 11

A functional professional can write a goal and a criteria list. A developer or analyst can run the loop against twenty saved cases. A technical lead can set tier, effort and hand-back from saved runs. An agent is a model in a loop that our code bounds, and we trust it as far as its saved test runs show.

### Scene 12

And all of this comes down to one small habit we can keep. Before the next feature, we run the twenty cases again. It takes less time than explaining afterwards why nobody did.

---
