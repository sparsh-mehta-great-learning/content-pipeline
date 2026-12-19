# Segment 7: Instructions and Examples

Module: Foundations and Prompting for Agents. Written for the worker of this segment alone: everything the segment needs is in this file. The module-level plan is `../segment-plan.md`; do not read it for this segment.

Previous segment: Knowing When to Stop. It closes on: the stop restated as a line we can check, and a hand-off to the standing instructions the agent reads on every turn.
Next segment: Prompts as Code. It opens on: Friday's prompt fix that broke Monday's cases.
Refer to other segments by content or title, never by number.

## Learning outcomes this segment serves

| LO | After this module, a learner can |
|---|---|
| 4 | Write a complete G/T C S prompt for their own work, adding a stopping condition and/or a hand-back trigger when it is a goal, and keep an agent's system prompt as a versioned file recording why each change was made; and tell TCR (for task-oriented work) from GCS (for true goal-oriented agentic work). |

## Topic and coverage

| Topic (inputs' wording) | Subtopics | This segment's scenes |
|---|---|---|
| 6. Prompt engineering for agents: system prompts; instructions and examples; prompts kept as versioned code | system prompts; instructions and examples | 7: 3 to 10 |

## Terms this segment defines

system prompt, instructions, examples.

## The experience it opens on

a one-line prompt and an agent guessing the rest.

## The segment

LOs: 4. Topic 6, subtopics system prompts and instructions and examples. Job: define the system prompt, instructions and examples, show what a system prompt holds, write instructions with reasons, show literal following, choose examples, separate voice from accuracy, keep stable context stable, and show that a prompt is not always the fix. Opens on: a one-line prompt and an agent guessing the rest. Closes on: show the prompt to a colleague with little context before shipping it, and a hand-off to the template and the versioned file. Folded in: XML tags as structure (scene 4 narration). Running example: the shipment agent's system prompt.

| Scene | Beat | Content signal | Kind | The one visual idea: what moves, what the learner sees | Labels | Narration draws from (brief, first words of passage) | Provenance |
|---|---|---|---|---|---|---|---|
| 1 | experience | a one-line prompt | `cover` | A prompt box reading "You are a helpful assistant." sits alone; three replies drift out of it, one chatty, one terse, one off topic, and the question "What does an agent need to be told, and how?" lands under them | One-line prompt ; Drifting replies ; Told how? | O "A common mistake is vague or contradictory prompts..."; C "Setting a role in the system prompt focuses Claude's behavior..." | C, O |
| 2 | agenda | segment agenda | `agenda` | Five numbered chips appear one per spoken item; the first chip shows three term pills | Define system prompt, instructions, examples ; What a system prompt holds ; Instructions with the reason behind each ; Three to five examples for the edges ; When the prompt is the wrong fix | this plan | none |
| 3 | teaching | terms defined | `definition` | Three small term pills, each with its own example: a bot reads a standing doc on every call (system prompt), a line of direction with its reason (instructions), a worked input and output pair (examples); each term appears as the voice names it | System prompt ; Instructions ; Examples ; Standing instructions ; Direction with reason ; Worked cases | C "The system prompt is the standing brief..." (spoken as "standing instructions"); G "An agent's system prompt is the standing operating manual..."; O "A **system prompt** (or metaprompt) provides high-level instructions..." | all briefs |
| 4 | mechanism | what a system prompt holds | `excerpt` | The shipment agent's system prompt as a panel of about ten lines in four groups, role, rules, tool guidance, stop and hand-back rules, each group getting one callout as it is spoken; apart from the panel, a small card holds the user's message | Role ; Rules ; Tool guidance ; Stop rules ; User message | C "role, rules, tools guidance and stop rules"; G "Mechanistically, provider APIs separate standing instructions from dynamic user inputs..."; G "wrap instructions, context, examples, and inputs in XML tags..." | C, G |
| 5 | mechanism | instructions with reasons | `comparison` | Two cards face each other: the weak line "Do not use markdown." on the left, the strong line "Write in plain prose paragraphs, because the reply goes into a customer email." on the right; on the comparing line both light and the reason clause glows | Weak ; Strong ; Reason added | S "Phrase constraints positively..."; S "Models respond best to clear, direct instructions... because they generalize from the reason."; G "explain the motivation behind rules..." | S, G |
| 6 | mechanism | literal following | `comparison` | Two requests each send a doc to a bot: "Can you suggest changes?" returns a list of suggestions, "Change this function" returns the edited function; both light on the line that says the model follows literally | Suggest ; Change ; Literal following | S "Current models follow instructions literally, so 'can you suggest changes' gets suggestions..." | S |
| 7 | mechanism, worked example | examples | `process` | A code-review bot takes in three worked review docs one at a time, each marked as an edge case; its test pass rate is then compared before the change merges | Three examples ; Edge cases ; Pass rate ; Merge | C "Include 3..."; C "Engineering: a code-review agent's prompt adds three worked review examples..."; O "Finally, ensure examples are up-to-date..." | C, O, G |
| 8 | mechanism | voice is not accuracy | `comparison` | A bot wearing a role badge: a voice bar rises with the role while the accuracy bar stays flat or dips, so a separate fact check sits beside it | Voice ; Accuracy ; Role set ; Check facts separately | S "Giving the model a role helps set tone and framing. It does not raise factual accuracy..."; S "Show the prompt to a colleague..."; G "write clear, direct instructions that pass the 'colleague test'..." | S, G |
| 9 | mechanism | stable context, cheaper calls | `number` | The figure 90% counts up with a block of system prompt, tools and examples fixed at the front of a request; cached reads shrink to a tenth of fresh input; MONITOR caption on cache pricing | 90% ; Cached reads ; Fresh input ; MONITOR cache pricing | G "Keeping stable content..."; S "Prompt caching softens this (cache reads cost a tenth..."; G "Conversely, mutating the system prompt or prepending tools mid-conversation invalidates the cache prefix..." | G, S; MONITOR |
| 10 | click | the prompt is not always the fix | `process` | A loop of patching: an edge case is added to the prompt, a different test case turns red, another edge case is added, and the loop keeps turning (whack-a-mole); a tile quotes Anthropic: "Not every success criterion or failing eval is best solved by prompt engineering." | Add edge case ; Another case breaks ; Whack-a-mole ; Anthropic | G "Stuffing every edge case into a sprawling system prompt causes 'whack-a-mole' regressions..."; C "Anthropic notes 'Not every success criterion..." | C, G |
| 11 | summary, landing (beat) | recap | `summary` | The five points build one per line in the order taught, with the shipment agent's prompt doc as a small anchor, then all light | System prompt carries role, rules, tools, stops ; Say what to do, with the reason ; Ask for exactly what we want ; Examples cover edges, role sets voice ; One fix among several, stable prompts cost less | scenes 3 to 10 | none |

MONITOR flags: cached input pricing, a tenth of fresh input (scene 9).
Pronunciations: XML (X M L); markdown (mark down).

## Deferred: no scene, no narration

From `module1/module-inputs.md`. None gets a scene or narration; another process plans and builds them.

- Hands-on exercises: 1. Refund Decision Agent. 2. Harness Stress Test.
- Take-home: 1. Leave Request Agent.
- Mentored Learning Session (MLS) Case Studies: 1. Choosing the Model for an Invoice Query Agent.

Brief and seed passages that describe a learner exercise, also deferred:
- C "For LO5, learners write a three-line card per tool (what it can read, do and remember), then hand the Section 3 tool spec to the coding agent to build." The video teaches what the card and the spec contain (segment 2, scenes 7 and 9), never the act of writing them.
- C "Learners run both against the same eval set and compare accuracy, cost and latency."
- S "Success Criteria Planner" (the paste-in planner) and S "Prompt Planner [OPTIONAL]" (the grilling prompt).
- C "Anthropic also notes that product managers and salespeople 'can use Claude Code to contribute an eval task as a PR'" (tool setup, not taught here).
