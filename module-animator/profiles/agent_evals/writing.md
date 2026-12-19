# Writing additions: Agent Evaluations

Read after `references/writing.md`. These rules hold for this program only. The rule pack `course_label` in `profile.yaml` makes the checker enforce the last one.

## Every video stands on its own

The source document says of every video: "This video stands on its own and does not rely on any other video." So:

- Each video defines every term it uses, even when another video also defines it. Never say "as we saw earlier" or point back to another video.
- The summary closes the video with its own practical tip. It does not hand off to the next video by title or by content.
- Each video's titles are the document's exact names ("What agent evaluation means and why it matters"). Do not shorten them on the cover.

## Three readers in every scene

The cohort mixes functional professionals, hands-on builders (developers, analysts, data scientists) and technical leads. Each scene must work for all three:

- Lead with the idea in plain language, then show the mechanism. A functional professional should follow the narration with any code hidden.
- Code or a config is welcome on screen only when the video's document section asks for it, kept to the five to fifteen lines that carry the idea.
- Where a decision is the point (ship or hold, which grader, how many trials), say what it costs and who decides.

## Audience vocabulary

Use the source document's terms exactly, defined at first use with its one-line wording: agent, evaluation (eval), task, trial, grader, transcript, outcome, harness, launch gate, release gate, end state, pass@k, pass^k. "Eval" is fine after "evaluation" is defined.

- **Agent, not assistant.** An agent is a language model that uses tools in a loop until a task is done. A "chatbot" answers questions and does not act in other systems; use that word for the contrast the document draws.
- Say "made-up" examples as cases to picture ("Picture a clinic that..."), never as reported events.

## Examples and numbers

- Use the document's examples first, in its wording: the clinic booking agent, the shop agent that says "refund sent", the driving test, and the others each video names.
- Every example in the document is made up. Narration introduces them as cases to picture. Any number on screen is labelled as an example (a small grey caption, "Example numbers").
- If a video section says a figure or survey is "still to check", do not use it.

## Course conventions are stated, never labelled

Rules the videos teach (read runs before you measure, run each task several times, a gate has a level and a range) are stated as practice. Narration and on-screen text never say the course's, this course, the course framework, the framework's, rule of thumb, or no outside source names this. When a named outside source backs the rule, name it.

The word "brief" as a business document trips the production-vocabulary scan; say memo, summary or one-pager.
