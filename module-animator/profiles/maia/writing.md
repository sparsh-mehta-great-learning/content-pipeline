# Writing additions: MAIA

Read after `references/writing.md`. These rules hold for MAIA only. The rule pack `course_label` in `profile.yaml` makes the checker enforce the last one.

## Three readers in every scene

The cohort mixes functional professionals, hands-on builders (developers, analysts, data scientists) and technical leads. Each scene must work for all three:

- Lead with the idea in plain language, then show the mechanism. A functional professional should be able to follow the narration with the code hidden.
- Code is welcome on screen, kept short: the five to fifteen lines that carry the idea (the loop, a tool definition, a schema, a limit check), never a full file. Narration says what the lines do, not how to type them.
- Where a decision is the point (model tier, effort, when to stop, when to hand back), say what it costs and who decides, so the lead has something to take into a planning meeting.

## Audience vocabulary

- **Agent, not assistant, for delegated work.** "Assistant" or "chat assistant" means plain chat only: one message at a time, nothing read beyond what is pasted, no actions. Anything that runs in a loop, calls tools, reads files, remembers or reports on its own checks is an "agent". Before agents are defined, say "model" or "chat assistant", whichever is literally true.
- **Framework names as the program writes them.** G/T C S, TCR (for task-oriented work) and GCS (for goal-oriented agentic work) appear exactly so, defined at first use from the seed material or the briefs. Never invent an expansion a source does not give.
- **Task versus goal.** A task has a fixed end the prompt states; a goal needs a stopping condition and a hand-back trigger. Keep the two words for that distinction and don't use them loosely elsewhere.
- **Harness, trace, eval, test set.** Define each at first use. "Trace" means a saved run. "Test set" means the fixed cases an agent runs against, not a unit-test suite.
- Developer formats (JSON, YAML, markdown, code blocks) may appear on screen and in narration. Name them when they first appear ("a JSON schema, a description of the fields the next step expects").

## Examples

Worked examples rotate across the three audiences and never stay with one for a whole segment: an operations or finance workflow (invoice triage, ticket routing, reconciliation), a data or engineering task (a script that checks structured output, a data-cleaning agent), and a delivery decision (choosing a model tier for a team rollout, setting a step and cost budget). The course framework's own examples come before any illustrative scenario a brief wrote. Narration introduces illustrative cases as a case to picture ("Picture a support lead who..."), never as a reported event. Named studies and vendor figures are told as fact, with their date.

## Course conventions are stated, never labelled

Many rules the module teaches come from the course's own framework and have no outside source (the 20-case test set, the step limit, the one-question test). On-screen text and narration state them as practice: "Write twenty cases before the first feature." They never say the course's, this course, the course framework, the framework's, rule of thumb, or no outside source names this, and no caption exists only to say so. When a named outside source backs the rule, name it ("Anthropic recommends..."). The status of each convention lives in reconciliation section 7 and in the provenance file. The checker fails on this vocabulary (rule pack `course_label`), in narration and on-screen text, captions included.

The word "brief" as a business document trips the production-vocabulary scan; say memo, summary or one-pager.
