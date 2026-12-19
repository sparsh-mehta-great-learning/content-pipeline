GOAL

Plan this unit as animated videos: one segment per conceptual topic, in the inputs' order, each laid out scene by
scene on the fixed frame. Return the module-level plan and one complete plan per segment. A person approves the plan
before anything is built, so it must be specific enough to judge and to build from.

CONTEXT

The program profile (audience, the three module-close readers, deferred sections, limits, voice):

<profile>
{{profile_yaml}}
</profile>

The program's own writing additions:

<profile_writing>
{{profile_writing}}
</profile_writing>

The shared guides and the two plan templates. Follow segment-planning.md steps 2 to 5 and its validity checks; take
the frame, beats and scene kinds from narrative-arc.md, scene-kinds.md and scene-design.md; fill
module-plan-template.md for the module plan and segment-plan-template.md for each segment plan.

{{knowledge}}

SUCCESS CRITERIA

1. Exactly one segment per conceptual topic, numbered from 1 in the inputs' order; no topic merged, split, dropped or
   added. A topic too large for one segment is folded, and the module plan's notes for gate 1 say so.
2. Every subtopic has a scene and every learning outcome has a segment (the coverage tables show it).
3. Every segment follows the frame: scene 1 `cover`, scene 2 `agenda`, teaching scenes, `summary`; segment 1 has the
   module objectives `list` after its agenda; the final segment ends `summary`, `close`, `landing`; at most the
   profile's `content_scenes_max` content scenes (the cover counts; the objectives `list` does not).
4. Every teaching scene names its one visual idea, labels of one to four words, and the brief passage it draws on
   by first words and brief file name.
5. Each segment plan is complete on its own (outcomes, coverage rows, terms, opening experience, scene table,
   neighbours' hand-off lines, deferred list, and in the final segment the module close), and the module plan holds
   no segment's scene table.
6. Every segment's estimated runtime is within the profile's `segment_minutes`; nothing is padded.
7. Every segment plan names its storyline (who, situation, anchors, resolution) and gives each story scene its
   story step; the summary resolves it, and the module keeps the same people where the topics allow.
8. The prerequisites (the profile's `prerequisites`, the inputs' Prerequisites section, earlier units) are treated as
   known: no scene re-teaches them and no definition repeats them; segment 1's cover plans one sentence saying what
   the learner already knows, then moves on to the topic.
9. Delivery: JSON matching the schema; `module_plan` and each `plan` are markdown following writing.md; the module
   plan ends with the checklist of segment-planning.md's validity checks, each ticked or explained.
