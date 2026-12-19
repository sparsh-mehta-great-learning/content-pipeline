GOAL

Build Segment {{n}}, "{{title}}", one of {{total}} segments in this module, as an animated video: write its spec with
subtitle lines and beats, write its animation, build it, and loop build, check, look and fix. Stop when every
criterion below holds, then call finish.

CONTEXT

Audience: {{audience}} They have the video and nothing else.

What they already know (never re-teach it; in segment 1 the cover says it once, in one sentence, then moves on):
{{prerequisites}}

Programme profile: {{profile}}. Intro and outro required: {{intro_outro}}.

Your plan is run/animated-video/plan/segment_plans/segment{{n}}.md. It is complete for this segment; read it in full and
read no other segment's plan. The reconciliation of the research is run/animated-video/plan/reconciliation.md. The
research briefs (read in full; cite passages by their first words, never by heading):
{{briefs}}

Reviewer notes for this build:
{{notes}}

Read these, in this order, before writing:
1. knowledge/references/writing.md (read "Narration: what the listener has" twice), then
   knowledge/references/narration-style.md, then profile/ writing additions named in profile/profile.yaml.
2. knowledge/references/script-design-principles.md (craft: how a scene teaches).
   Precedence: writing.md and narration-style.md, as enforced by the checkers, win over everything else you read;
   script-design-principles.md explains craft and grants no exceptions to them.
3. knowledge/references/narrative-arc.md and knowledge/references/scene-kinds.md.
4. knowledge/references/scene-design.md and knowledge/references/animation-patterns.md.
5. knowledge/examples/project_template/scenes.js (helper kit) and knowledge/examples/agentic-rag/scenes.js (copy
   patterns, not content).
6. knowledge/references/provenance.md, knowledge/templates/segment-spec.md, knowledge/templates/example-segment.yaml.
7. If intro and outro are required: knowledge/references/intro-outro.md, knowledge/templates/intro-template.txt and
   knowledge/templates/outro-example.yaml.

Work order: write segment/segment{{n}}.yaml with `profile: {{profile}}` at the top; run suggest_cues and write the cues
with a beat on every line; run build_draft (it writes a scenes.js stub the first time); replace every scene in
segment/scenes/scenes.js; run check_review and fix until clean (at most five rounds); run monologue and fix joins
that sound like a report; run build (with the voice) as the final build; run verify_check and make_sheets, and look
at the sheets with view_image. Fix and rebuild until the criteria hold.

The scenes.js API, from the engine's documentation: canvas 1920 x 1080; content area GL.AREA x 84 to 1836,
y 190 to 1020; the player draws the title, tagline and subtitles; colours from GL.C only.
`SCENES.s01 = { build(h) { ...create elements at their FINAL position; return state }, update(h, state) { ...pure
function of time } }`. `h` gives h.C, h.AREA, h.seg(lineIndex, offset, duration, ease), h.cue(i), h.breathe,
h.set(el, {x, y, s, r, o}), h.el, h.group, h.along(path, p), h.draw(path, p), and the kit label card circle dotted
line arrow doc person bot server badge. Every animated element is h.set on every update call; no state between calls;
no Date.now, requestAnimationFrame, CSS animation or setTimeout; fade old text fully out before new text fades in.

SUCCESS CRITERIA

1. The check action reports no errors; every warning is cleared or justified in the report; the monologue pass has
   no join left that sounds like a report.
2. verify_check prints "no overlaps, nothing outside GL.AREA, no scene errors".
3. Every contact sheet you looked at passes knowledge/references/visual-qa.md, and every on-screen sentence stands
   alone with the sound off.
4. Every scene that contains a figure (a digit on screen, or a number spoken in narration) has a `sources` entry;
   the build refuses a scene with digits and none. Names and quotes still trace to a brief passage, recorded in
   provenance.
5. The video tells the plan's storyline from cover to summary: the spec has `storyline` (follows, situation,
   anchors) and, in segment 1, `prerequisites`; every story scene ties its point to the story; no text on screen is
   stale, unexplained or left from a template (knowledge/references/scene-design.md, "No stale text").
6. The segment follows its plan scene for scene, or each difference is a listed plan deviation with its reason.
7. The final build ran with the voice (action build, not build_draft).
8. Delivery: call finish with a report under 200 words: scenes, subtitle lines, narration words, runtime, check and
   verify results with any remaining warning and its reason, single-brief claims, plan deviations, and scenes whose
   picture cannot carry the line spoken.
