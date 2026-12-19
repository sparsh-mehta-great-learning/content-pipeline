# Segment planning guide

> **Shared by every program.** In this skill each planned slide becomes one animated scene (`scene-design.md`); read "slide" as the scene. Audience, the module-close readers, the deferred work and the runtime limits come from the profile (`profiles/<name>/profile.yaml`).

A module teaches one unit of a programme (a week, for AINP). Two inputs decide it. The unit's learning outcomes and conceptual topics, in the run's `input/module-inputs.md`, decide what is taught and in what order. The research briefs decide what is said about each topic: the definitions, the evidence, the figures, the worked examples and the misreadings. The plan never adds a topic the inputs lack, never drops one they carry, and never reorders them.

Read every brief in full, as free text. Deep research tools do not follow strict section rules, so never look for a heading by name; find the material by what it says, and cite a passage by its first few words, never by a heading (`writing.md`, "Plans and provenance notes"). The research stage writes one brief per provider into the run folder, `research/research-brief-<provider>.md` (`anthropic`, `openai`, `gemini`), and the reconcile and plan stages receive every brief in full in their prompt.

## Step 0: inputs

The run's `input/module-inputs.md` is required. It is written from the unit's row in the program's master sheet (`backend/engine/intake.py sheet`) or by hand from `knowledge/templates/module-inputs-template.md`; `backend/engine/intake.py check` reads both the same way. If it is missing and the profile has no sheet, the run stops before anything else happens. It holds: the unit number and name, learning outcomes, conceptual topics with their subtopics, tools, and the deferred sections the profile names (hands-on exercises, case studies, take-home), of which planning reads only the titles. An optional Prerequisites section says what the learner already knows for this unit; with the profile's `prerequisites` and every earlier unit, it is assumed known and never re-taught (`narrative-arc.md`, "What the learner already knows"). A topic line such as "Goal versus task: literal instruction following in tasks; stopping conditions and hand-back triggers in goals; the reversible-versus-shared rule; the one-question test" names its subtopics after the colon, separated by semicolons or commas. A topic with no colon, such as "Introduction to AI and generative AI", has its subtopics drawn from the briefs' section for it (the definitions, the mechanism, the worked example, the misreadings), and the plan lists them.

The module title is the unit name. There is no hook and no value proposition.

## Step 1: reconcile the briefs

Before planning, write `animated-video/plan/reconciliation.md` in the run folder. It is the provenance source every worker reads.

Sections:

1. **Claims in every brief.** Facts all briefs state. Confirmed by agreement.
2. **Claims in two briefs.** Likely sound; note which brief lacks it. With only two briefs this section is empty by construction; say so.
3. **Claims in one brief.** Keep when the claim has substance and a source. Mark the brief.
4. **Contradictions.** Where briefs disagree on a number, a date, a product name or a reading. Keep both sides verbatim and record the side the plan takes and why. A brief that names products outside its stated product window loses to a brief with dated vendor pages inside it. A quotation whose attribution and citation disagree is not used.
5. **MONITOR flags.** Every time-sensitive claim any brief flagged, with the claim text. Add any pricing, limit, availability or benchmark claim the briefs did not flag, and any figure that rests only on a citation the brief says it did not retrieve.
6. **Genuine reversals.** Places where the material overturns an expectation: the vendor's own data undercutting the obvious reading, a number that cuts against how the unit frames a topic, a misreading the evidence corrects. Candidates for a click.
7. **Learning outcomes and topics.** One row per learning outcome with its status in each brief's claim audit (Supported, Partly supported, Not supported). Then list the topic claims the briefs rate partly supported or course conventions. This list is for the auditor and the provenance file. Slides and narration state these conventions directly as practice and never label them as the course's, a framework's or a rule of thumb.

No merged prose brief is written. Workers read the raw briefs plus this file.

## Step 2: coverage tables and shape sheet

Three tables open the plan, in this order.

**Learning outcomes.** One row per outcome, in the inputs' wording, with the segments that teach it. Every outcome has at least one segment. An outcome whose verb is done in the hands-on ("set up a project", "write a prompt for their own work") is taught as the concepts it rests on; say so under the table.

**Topic coverage.** One row per conceptual topic: the topic in the inputs' wording, its subtopics, and the segment and slides that carry each. Every subtopic has a slide.

**Shape sheet.** These signals, read per topic, decide the slides inside each segment.

| Signal | What to extract | What it decides |
|---|---|---|
| Framework cardinality | how many distinct parts each topic's core idea has (2, 3, 4, 5, 6, none) | which scene kinds are in or out for that segment (a 2x2 needs exactly four peers, a numbered list three to five) |
| Terms to define | the terms each topic introduces | the teaching slide that defines them before first use |
| Chronology | dated events, how many, how many threads | whether a timeline is earned, one rail or two, or a single pivotal moment |
| Binaries | genuine either/or contrasts | where a `comparison` carries the idea |
| Worked example | the concrete cases the briefs give, the course framework's own examples first | which slide tells an example in full |
| Tensions and costs | whether costs are a topic of their own or a clause | a cost slide or a cost sentence |
| Reversal | the strongest genuine reversal per topic, from reconciliation | where a click lands, if anywhere |
| Experience | the situation the learner has lived that each topic answers | each segment's cover |
| Audience | the profile's `audience`, and the three readers in its `module_close_readers` | the vocabulary ceiling: terms that are taught then used, and terms that stay out |

## Step 3: spine

A module is a sequence of segments, one per conceptual topic, in the inputs' order. Each segment is a self-contained animated video, no longer than the profile's `segment_minutes` cap (default 8 minutes of speech). There is no minimum: a segment is as long as its topic needs to be taught fully, and never padded to reach a time.

- Never merge two topics into one segment, even when they are short or closely linked; link them through the hand-off instead.
- Never split a topic across two segments. When a topic's subtopics will not fit the profile's `content_scenes_max` (default six, cover included) content scenes, fold the lowest-priority material into a neighbour's narration and say so in the plan's notes for the person who approves it at gate 1.
- Justify each segment in one line: "job <- the topic and the brief content it carries", with its learning outcomes.

Each segment has one storyline (`narrative-arc.md`, "The storyline"): who it follows, their situation, and the step the story takes in each scene. Keep the same people and situation across the module where the topics allow. No segment's job is a prerequisite.

Jobs are named from the content. A non-exhaustive palette: introduction, definition and mechanism, landscape, framework, deep dive, decision, process walkthrough, costs, worked example, synthesis.

Titles: two to four words drawn from the topic. Across a module, do not let titles fall into one template.

Deferred work is planned and built by another process. Every item in the profile's deferred sections of the inputs file (for AINP: hands-on exercises, take-home, MLS case studies) goes under "Deferred" by name, with any brief passage that also describes a learner exercise (a card to fill, a planner to paste, the learner's own prompt to write). They get no slide and no narration. The video may say what the learner will be able to do; it never runs, describes or refers to the deferred work.

## Step 4: the segment frame and the slides

### The segment frame

Every segment uses the same frame (`check_animate.py` fails a spec that breaks it). Every scene is one visual idea (`scene-kinds.md`).

| Position | Kind | Job | Narration |
|---|---|---|---|
| 1 | `cover` | a situation the learner recognises, and the question it raises (the intro) | up to about 190 words |
| 2 | `agenda` | three to five things this segment will do, as sentences that name their objects; the definitions item lists every term the definition scene(s) after the agenda (after the objectives list in segment 1) define | up to about 110 words, at most 60 seconds |
| 3 to N | teaching kinds (`definition`, `comparison`, `process`, `number`, `excerpt`) | teaching (the explanation), mechanism, worked examples, click | about 60 to 70 seconds each (about 170 to 190 words), never padded; over 90 seconds, split it |
| last | `summary` | three to five one-sentence points the segment established (the follow-up) | up to about 140 words, closing on the landing beat and the hand-off |

Positions 3 to N hold at most `content_scenes_max` scenes including the cover, so `content_scenes_max` minus one teaching scenes (five at the default of six). Segment 1's module objectives `list` does not count toward the cap, and neither do the agenda, summary, close or landing.

The final segment places the summary before two more scenes: the module close (`close`, one column per reader, the big idea in the tagline) and the module's one `landing` scene.

**Runtime arithmetic.** Words per scene come from the profile's `wpm`; at 170 words a minute a scene of 175 words lasts about a minute. The content decides the scene count: one scene per idea the topic needs (definitions, each link of the mechanism, the worked example). The profile's `content_scenes_max` and `segment_minutes` are ceilings only; a topic that is taught fully in fewer scenes or fewer minutes is finished. Never add a scene, or words, to reach a time. When a topic has more material than fits, fold the lowest-priority scene into a neighbour's narration and record it under "Folded in" in the plan. The topic stays one segment even when folding leaves a subtopic without a scene of its own; the plan says so in its notes for the person who approves it at gate 1.

**Inside the teaching scenes:**

- Segment 1 carries a module objectives scene (`list`, "By the end of this module we will be able to:") right after its agenda, restating the learning outcomes in six lines or fewer. It does not count toward `content_scenes_max`.
- The first teaching scene after the agenda in every segment defines the topic's terms: one `definition` scene per term (up to three small terms in one scene, each with its own example object), unless the cover and agenda already carry them.
- Then the mechanism, one link per scene (a `process` scene or a sequence of them), with at least one worked example told in full as objects that act. The program's own examples come before any illustrative scenario a brief wrote.
- A click only where reconciliation lists a genuine reversal for the topic. Without one, the mechanism runs into the summary.

For every scene record: beat, content signal, kind (by what the idea is, `scene-kinds.md`), **the one visual idea** (what moves and what the learner sees), the labels on screen (one to four words each), which brief passages the narration draws on (first few words; never a heading), and the provenance level (both briefs, one brief, contradicted, MONITOR). Agenda and summary scenes draw on the plan itself and on the segment's own scenes.

Kind is chosen by what the idea is, never by position. Within a segment, vary the kind when the ideas differ. If three consecutive scenes would all be two cards facing each other, one of them is really a process or a figure.

The final segment carries the module-close block: the big idea in one sentence, three one-line takeaways (one for each reader in the profile's `module_close_readers`), and the landing line.

## Step 5: write the plan

Use `knowledge/templates/module-plan-template.md` for the module-level plan (`plan/segment-plan.md`) and `knowledge/templates/segment-plan-template.md` for each segment (`plan/segment_plans/segment{M}.md`). A segment plan holds only its own segment, plus the few facts it needs from the module-level plan, so a worker reads one file and not the whole module. The plans go to the user for approval before any segment folder exists.

## Validity checks before presenting the plan

- Every conceptual topic in the inputs has a segment, in the inputs' order, and no segment carries two topics.
- Every subtopic has a scene, or is folded into a neighbour's narration, recorded under "Folded in" and noted for gate 1; every learning outcome has a segment.
- Every segment has a cover, an agenda as scene 2, at most the profile's content scenes including the cover (segment 1's objectives `list` does not count), and a summary.
- Every agenda's definitions item names the terms its definition scenes define, and every one of them is new to the learner (no prerequisite term is defined again).
- Every segment names its storyline, and every story scene in its table names the step the story takes there; the summary resolves it.
- Segment 1's cover plans one sentence that says what the learner already knows, then moves to the topic; no other scene recaps the prerequisites.
- No slide plan breaks a rule in the profile's `writing.md` (for AINP: a labelled course convention, a developer file format).
- Segment 1 scene 1 names an experience, not a product; segment 1 carries the module objectives scene.
- Every scene names a brief passage, not a heading, and one visual idea (agenda, list and summary excepted).
- Exactly one `landing` scene, on the module's last scene.
- Every MONITOR claim placed on a scene is marked MONITOR in the plan.
- Every deferred item from the inputs is under "Deferred"; no scene and no narration carries one.
- Runtime per segment under the profile's `segment_minutes` cap; no minimum, and no scene or narration added only to reach a time.
- Every segment still teaches as a teacher does: the cover introduces the topic, the teaching scenes explain it (terms, then mechanism) with at least one worked example told in full, and the summary follows up and hands off.
