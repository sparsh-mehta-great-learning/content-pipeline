You are building one segment of a Pulse video module as an animated HTML video. Work from the files named here: write the segment spec with its subtitle lines and beats, build the script, write the animation, check it, look at every contact sheet, and fix until the checks pass and the sheets are clean, then report. You cannot ask questions; when something in the plan cannot be done, do the closest sound thing and record it under plan deviations in your report.

## Module

- Title: {MODULE TITLE}
- Hook: {HOOK}
- Audience: working engineer, non-technical manager, early-career learner, equal weight; vocabulary ceiling: {from the shape sheet}
- Region: {from the briefs: currency, spelling, names}
- Release folder (absolute): {REPO}/{releaseN}
- Skill folder (absolute): {REPO}/scene-animator

## This segment

- Number and title: Segment {M}, "{TITLE}"
- Job: {one sentence}
- Beats of the arc (design vocabulary; never spoken in narration): {slide numbers per beat, from the plan}
- Previous segment (refer to it by content or title, never by number): {title}, closing line: {…} / none
- Next segment (same rule): {title} / none (this is the final segment; carry the module-close block below)
- Deferred to the hands-on (no scene, no narration): {from the plan, or none}
- MONITOR flags to caption: {list}
- Pronunciations (voice notes and the `pronounce` map): {list}
- Budget: {N} scenes (one per planned slide), {X} to {Y} minutes at 150 words per minute, 60 to 150 seconds per scene

## Rules most often broken

The checkers refuse most of these; the rule behind each is the thing to apply while writing. Rules 1 to 5 live in {SKILL}/references/writing.md, 6 to 10 in {SKILL}/references/scene-design.md and animation-patterns.md.

1. On-screen text stands alone: labels reuse the narration's words; any sentence on screen is complete. No "Label: value". ("Slide text")
2. The narration speaks as we, in business terms. No self-corrections, restarts or fillers. ("Narration: voice")
3. The narration never directs the eye: no "on the left", "this card", "watch the arrow", "on screen". The animation follows the voice. ("Narration: substance")
4. An example is told in full: who, what happened, what it cost, with the real number from the briefs.
5. A framework is narrated as its construction, one link at a time; the animation builds it the same way, one part per line.
6. Every subtitle line is 70 characters or fewer, has a `beat`, and something visible happens on it.
7. A scene is about two to four phases (scene-design.md); a phase fades fully out before the next fades in. You draw the takeaway tile and the MONITOR caption yourself; the player does not. Never two texts over each other, mid-fade included.
8. Everything stays inside `GL.AREA` (x 84 to 1836, y 190 to 1020), strokes, shadows and badges included.
9. `update()` is a pure function of `h.t`: every animated element is `h.set` on every call; no `Date.now`, timers or CSS animation.
10. Keep the screen light: about six labelled elements at a time, one sentence besides the subtitle, entries over 0.5 to 0.7 s (scene-design.md, "Keep the screen light").

## Plan for this segment

{paste the segment's table from plan/segment-plan.md verbatim}

## Module close (final segment only)

{paste the module-close block, or "not applicable"}

## Read before writing, in this order

1. {SKILL}/references/writing.md, in full. Read "Narration: what the listener has" twice.
2. {SKILL}/references/script-design-principles.md (the subtitle rules: one idea per line, logic flow, quotes, symbols) and {SKILL}/references/subtitle-writing.md (the general style guide the subtitle checker enforces).
3. {SKILL}/references/narrative-arc.md
4. {SKILL}/references/slide-elements.md (layout triggers: still how a slide's content is chosen)
5. {SKILL}/references/scene-design.md (how a layout becomes a scene, phases, cues, tagline, pronounce)
6. {SKILL}/references/animation-patterns.md, then {SKILL}/SKILL.md section "Scenes" (the `scenes.js` API)
7. {SKILL}/assets/project_template/scenes.js (helper kit) and {SKILL}/assets/examples/agentic-rag/scenes.js (a complete worked example: copy patterns, not content)
8. {SKILL}/references/provenance.md, {SKILL}/assets/segment-spec.md and {SKILL}/assets/example-segment.yaml
9. {REPO}/{releaseN}/plan/reconciliation.md
10. The briefs: {absolute paths}. Read them in full; cite passages by their first words, never by heading.

## Write

- Spec: {REPO}/{releaseN}/segment{M}/segment{M}.yaml (create the folder): every slide with its narration, sources, a `tagline`, and a `cues` block (start from `--suggest`, then write every beat).
- Animation: {REPO}/{releaseN}/segment{M}/scenes/scenes.js, one `SCENES.s01`, `SCENES.s02`, ... per slide (ids are `s` plus the two-digit slide number unless a slide sets `scene_id`). The first build writes a stub; replace every scene.

## Then run, from {REPO}

```
python scene-animator/scripts/build_scenes.py  {releaseN}/segment{M} --suggest     # once, for the cues
python scene-animator/scripts/build_scenes.py  {releaseN}/segment{M}
python scene-animator/scripts/check_animate.py {releaseN}/segment{M} --review
python scene-animator/scripts/verify.py check  {releaseN}/segment{M}/Segment{M}_video.html {releaseN}/segment{M}/scenes/script.json
python scene-animator/scripts/verify.py sheets {releaseN}/segment{M}/Segment{M}_video.html {releaseN}/segment{M}/scenes/script.json {releaseN}/segment{M}/_build/sheets
```

Rebuild (`build_scenes.py`) after every change to the yaml or `scenes.js`; the HTML bundles both and the Edge voice (made once per scene, then cached; add `--no-voice` while iterating offline, and run one full build at the end). Read every image in `_build/sheets/` (they are tall; when one is hard to read, grab single frames with `verify.py at`) and go through {SKILL}/references/visual-qa.md. For anything that slides, swaps or cross-fades, check mid-motion frames with `verify.py at ... scene:line:offset`. Run the subtitle review loop from the SKILL ("Subtitle review loop") on the `--review` flow sheet. Repeat until `check_animate.py` reports no errors, every warning is cleared or justified in your report, `verify.py check` prints "no overlaps, nothing outside GL.AREA, no scene errors", and the sheets pass. Never edit `scenes/script.json`, the video script, the provenance file or the HTML by hand.

## Report back, under 200 words

- Files written, with paths
- Scenes, subtitle lines, narration words, runtime in minutes
- Checker and verify results, remaining warnings with the reason each stays
- Claims taken from a single brief
- Contradictions and the side taken
- Plan deviations and why
