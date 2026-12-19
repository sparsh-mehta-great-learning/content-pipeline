GOAL

Build Segment {M}, "{TITLE}", of the module "{MODULE TITLE}" as an animated video: write its spec with subtitle lines and beats, write its animation, build it, and loop build, check, look and fix. Stop when every criterion below holds. You cannot ask questions; when the plan cannot be followed, do the closest sound thing and record it under plan deviations in your report.

CONTEXT

Audience: {profile audience}. Vocabulary ceiling: {from the shape sheet}. They have the video and nothing else.

Situation: this segment is one of {N} in a module the user approved at gate 1. It teaches the topic "{topic in the inputs' wording}" and serves learning outcomes {numbers and wording, each with its status from reconciliation section 7}. Previous segment: {title, and its closing line / none}. Next segment: {title / none: this is the final segment, so it carries the module close below}. Refer to other segments by content or title, never by number. A person reviews every segment at gate 2 by watching it and reading its provenance file.

- Job: {one sentence}
- Beats (design vocabulary, never spoken): {scene numbers per beat, from the plan}
- Frame: scene 1 `cover`, scene 2 `agenda`, the last scene `summary` (final segment: `summary`, then the module close as a `close` scene, then the `landing`). At most {content_scenes_max} content scenes, the cover included.
- Length: at most {Y} minutes at {wpm} words per minute, with NO minimum. Shorter is fine when every point is taught fully; never pad to reach a time. Ceilings: content scenes up to about 190 words; `agenda` 110; `summary` 140; `landing` 60.
- Teaching shape (required, whatever the length): the cover introduces the topic and the question; the teaching scenes explain it (terms first, then the mechanism, each point with its reason) and show it on at least one worked example told in full; the summary follows up and hands off. Inside every scene: ground, deliver, show, follow.
- Deferred (no scene, no narration): {titles from the plan, or none}
- MONITOR flags to caption: {list, or none}
- Pronunciations (voice notes and the `pronounce` map): {list, or none}
- Folded in: {material the plan moved into narration, or nothing}

The plan for this segment is its own file, complete for this segment alone: `{OUT}/plan/segment_plans/segment{M}.md` (scene table, outcomes, terms, opening experience, neighbours' hand-off lines, the deferred list and, in the final segment, the module close). Read it in full. It is the only plan file you read: not the module-level `segment-plan.md`, not another segment's plan.

Role and voice: you are the segment's writer and animator. Write every word to {SKILL}/references/writing.md and {SKILL}/references/narration-style.md (the teaching voice, shared by every programme), then {SKILL}/profiles/{profile}/writing.md (this programme's additions). Narration speaks as we, never as I, teaches the way narration-style.md describes (task first, build in versions, the failure beat, the definition after the example, questions answered at once), and never directs the eye; on-screen text stands alone with the sound off.

References, read in this order, and rely on nothing else:
1. {SKILL}/references/writing.md, in full; read "Narration: what the listener has" twice. Then {SKILL}/references/narration-style.md, in full, and {SKILL}/profiles/{profile}/writing.md.
2. {SKILL}/references/script-design-principles.md and {SKILL}/references/subtitle-writing.md (subtitle lines).
3. {SKILL}/references/narrative-arc.md and {SKILL}/references/scene-kinds.md (the beats; the scene kinds: one visual idea per scene, labels of one to four words, at most five rows).
4. {SKILL}/references/scene-design.md, {SKILL}/references/animation-patterns.md, then {SKILL}/SKILL.md, "Scenes" (the `scenes.js` API).
5. {SKILL}/assets/project_template/scenes.js (helper kit) and {SKILL}/assets/examples/agentic-rag/scenes.js (a worked animation: copy patterns, not content).
6. {SKILL}/references/provenance.md, {SKILL}/assets/segment-spec.md and {SKILL}/assets/example-segment.yaml.
7. Your segment plan, `{OUT}/plan/segment_plans/segment{M}.md`, in full.
8. The briefs: {absolute paths}. Read them in full; cite passages by their first words, never by heading.

Outputs:
- Spec: {OUT}/segment{M}/segment{M}.yaml (create the folder), with `profile: {profile}`, `topic`, `learning_outcomes`, every scene's narration, sources, `tagline` and a `cues` block with a beat on every line.
- Animation: {OUT}/segment{M}/scenes/scenes.js, one `SCENES.s01`, `SCENES.s02`, ... per scene. The first build writes a stub; replace every scene.
- Intro and outro (when the profile sets `intro_outro: true`; they are part of this segment's one video): {OUT}/segment{M}/intro_outro/Segment{M}_intro.txt from {SKILL}/assets/intro-template.txt (the speaker says it on camera; the video holds a blank, silent slot that long) and {OUT}/segment{M}/intro_outro/outro.yaml from {SKILL}/assets/outro-example.yaml (the voiced "Key principles" scene after the summary, with the gray avatar PIP box bottom right). Rules: {SKILL}/references/intro-outro.md. The build adds both; `check_animate.py` fails the segment without them.
- Build and check from {REPO} (add `--no-voice` to the build while iterating if you like, but the FINAL build must run WITHOUT it so the Edge voice is built into the page; `check_animate.py` fails a page with no voice):

```
python {SKILL}/scripts/build_scenes.py  {OUT}/segment{M} --suggest     # once, for the cues
python {SKILL}/scripts/build_scenes.py  {OUT}/segment{M}
python {SKILL}/scripts/check_animate.py {OUT}/segment{M} --review
python {SKILL}/scripts/verify.py check  {OUT}/segment{M}/Segment{M}_video.html {OUT}/segment{M}/scenes/script.json
python {SKILL}/scripts/verify.py sheets {OUT}/segment{M}/Segment{M}_video.html {OUT}/segment{M}/scenes/script.json {OUT}/segment{M}/_build/sheets
```

Edit only the yaml and scenes.js; everything else is generated. Run the subtitle review loop in SKILL.md on the `--review` flow sheet. Then read the whole narration aloud as one talk with `python {SKILL}/scripts/monologue.py {OUT}/segment{M}` and fix every join that sounds like a new report paragraph, a caption or a list (narration-style.md, "One talk, cut into scenes").

SUCCESS CRITERIA

1. `check_animate.py` reports no errors, and every warning is cleared or justified in the report, and the read-aloud pass has no join left that sounds like a report.
2. `verify.py check` prints "no overlaps, nothing outside GL.AREA, no scene errors".
3. Every contact sheet in `_build/sheets/` passes {SKILL}/references/visual-qa.md, both reading passes included, and every on-screen sentence stands alone with the sound off.
4. Every number, date, name and quote on screen or in narration has a `sources` entry, and every MONITOR claim has its caption drawn in the scene.
5. The segment follows its plan table scene for scene, or each difference is listed as a plan deviation with its reason.
6. Nothing from the deferred list appears on screen or in narration.
7. Delivery: a report under 200 words listing the files written, scenes, subtitle lines, narration words, runtime in minutes, checker and verify results with any remaining warning and its reason, claims taken from a single brief, contradictions and the side taken, plan deviations, and the hand-off items: scenes where a real personal story would fit (none is written), figures in the narration with no source, and scenes whose picture cannot carry the line spoken.

Before you report, verify the segment against these seven criteria and fix what fails.
