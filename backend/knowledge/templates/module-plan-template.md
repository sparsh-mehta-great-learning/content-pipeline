# Segment plan: {UNIT NAME}

> Module-level plan. The segment blocks live in `segment_plans/segment{M}.md` (from `knowledge/templates/segment-plan-template.md`); this file never holds them.

Profile: `{profile}`. {unit label} {N}. Inputs: `input/module-inputs.md`. Briefs read: {the brief files given in the prompt, `research/research-brief-<provider>.md`}. Reconciliation: `animated-video/plan/reconciliation.md`.
Audience: {the profile's audience}.
Already known (never re-taught): {the profile's `prerequisites`, the inputs' Prerequisites section, and the earlier units}. Segment 1's cover says it in one sentence.
Storyline across the module: {the people and situation the segments share, or one line per segment when the topics need their own}.

The module is planned from the unit's learning outcomes and conceptual topics, one segment per topic, and teaches each topic formally, building on what the learner already knows: new terms are defined on screen before use, each video tells one continuous story, the concept is built before the example, and every subtopic has a scene. Every segment runs on the frame cover, agenda, content, summary (`references/segment-planning.md`, "The segment frame"). Length follows the content, with no minimum and never padded: agenda and summary scenes at most 60 seconds, content scenes about 60 to 70 seconds (about 170 to 190 words; over 90 seconds, split it); at most {content_scenes_max} content scenes per segment, cover included, segment 1's objectives list not counted. Each scene is one visual idea, built in one to three phases (`references/scene-design.md`).

Illustrative scenarios: narration introduces a brief's illustrative example as a case to picture, never as a reported event. Named studies and vendor figures are told as fact.

## Learning outcomes

| LO | After this module, a learner can | Taught in segments |
|---|---|---|
| 1 | {outcome, in the inputs' wording} | {segments} |

{One line on any outcome whose verb is done in the deferred work, and which concepts the video teaches for it.}

## Topic coverage

| Topic (inputs' wording) | Subtopics | Segment, scenes |
|---|---|---|
| 1. {topic} | {subtopics after the colon, or drawn from the briefs when the topic has none} | {segment}: {scenes} |

## Shape sheet

| Signal | Reading from the briefs |
|---|---|
| Framework cardinality | {per topic} |
| Terms to define | {per topic} |
| Chronology | |
| Binaries | |
| Worked example | |
| Tensions and costs | |
| Reversal (click candidate) | |
| Experience (opening) | |
| Audience vocabulary ceiling | {terms taught then used; terms kept out} |

## Spine

{N} segments, one per conceptual topic, in the inputs' order. Each line: job <- the topic and brief content it carries. Every segment: cover, agenda, content, summary.

| # | Title (2 to 4 words) | Job | LOs | Scenes | Est. minutes |
|---|---|---|---|---|---|
| 1 | | | | | |

Total: {scenes} scenes, about {X} minutes of narration (as long as the topics need; the cap is the profile's `segment_minutes` per segment).

Notes for gate 1: {any topic too large for one segment, what was folded into a neighbour's narration and which subtopic it thins; or "none". A topic is never split across segments.}

## Segment plans

One file per segment in `segment_plans/`, each complete for its own segment. A segment's worker reads its file and nothing else from this plan. This file holds the module-level plan only.

| # | Segment plan | Scenes, estimated length |
|---|---|---|
| 1 | [{Title}](segment_plans/segment1.md) | {N} scenes, {X} min |

## Deferred

{Every item in the profile's deferred sections of the inputs file, by section and title, plus any brief passage (first words) that describes a learner exercise. None gets a scene or narration; another process plans and builds them.}

## Module close (final segment only)

- Big idea, stated once: {one sentence}
- After this module, {reader 1 from the profile}: {one line}
- After this module, {reader 2 from the profile}: {one line}
- After this module, {reader 3 from the profile}: {one line}
- Landing line: {one small observation or tip, under sixty words of narration}

The three takeaways describe what the learner can now do. They never describe or refer to the deferred work.

## Checks run before presenting this plan

- [ ] every conceptual topic has a segment, in the inputs' order, and no segment carries two topics
- [ ] every subtopic has a scene (topic coverage table), or is folded and noted for gate 1; every learning outcome has a segment
- [ ] every segment has a cover, an agenda as scene 2, at most {content_scenes_max} content scenes including the cover (segment 1's objectives list not counted), and a summary
- [ ] every agenda's definitions item names its terms
- [ ] every content scene names one visual idea (what moves, what the learner sees) and its labels, each one to four words
- [ ] no scene breaks a rule in the profile's `writing.md`
- [ ] segment 1 scene 1 names an experience, not a product; segment 1 carries the module objectives scene
- [ ] every segment has its own file in `segment_plans/`, complete for that segment alone
- [ ] every scene names a brief passage by its first words, not a heading (agenda and summary excepted)
- [ ] one `landing` layout, on the module's last scene
- [ ] every MONITOR claim on a scene is marked here
- [ ] each segment within the profile's runtime ceilings by the runtime arithmetic (the profile's limits set no minimum)
- [ ] every deferred item is listed under "Deferred"; no scene and no narration carries one
