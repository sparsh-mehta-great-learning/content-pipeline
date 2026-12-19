# Animation patterns and lessons (read before writing `scenes.js`)

Distilled from building a 9-scene, 42-line explainer (Agentic RAG, worked example end to end). The worked example's
animation is `knowledge/examples/agentic-rag/scenes.js` (its `script.json` is also the subtitle checker's test fixture):
copy its motion technique, not its content (see the last point below).

**In the pipeline.** This guide was written from a hand-built video; inside a run some of it works differently:
* The audience comes from the profile and the running example from the segment plan. Nobody answers questions
  mid-run: where this guide says "ask", take the answer from the profile and the plan, or infer it and state the
  inference in the report.
* The segment agent works through its run actions (`suggest_cues`, `build_draft`, `build`, `check`, `check_review`,
  `verify_check`, `make_sheets`, `monologue`), looks at sheets with `view_image`, and hands over with `finish`
  (`prompts/segment_agent.md`). Steps below that name `verify.py at`, `build_preview.py` or `render_mp4.py` are for
  manual use outside the pipeline.
* The worked example predates the current rules: copy its motion technique, never its timings, layouts or narration.
  Its narration uses digits ("8,000 dollars"), where narration now spells numbers out, and some of its entrances are
  faster than 0.5 s.

## 1. Inputs that must be settled before writing a line

| Input | Why it matters | What went wrong when it was assumed |
|---|---|---|
| Audience and prior knowledge | decides which terms need defining | none: the profile's `audience` |
| One storyline (the running example, told as one story) | every story scene moves it one step (`narrative-arc.md`, "The storyline") | none: the segment plan names it, the spec carries it as `storyline` |
| **Region / locale** (currency, units, spelling, names, rules, paperwork) | the example must feel native | the first version assumed India (rupees, lakh, EMI, "salaried", Priya); the audience was American and the whole video was redone. Take it from the profile's audience and the plan; when neither says, infer it from their spelling and state the inference in the report. |

When the region changes, everything changes together: names, money, the rule of thumb the story relies on, the
paperwork, spelling (maths/math), and the *numbers*, which must be recomputed (see 4).

## 2. Layout

* Content area is `GL.AREA`: x 84-1836, y 190-1020. **Measure the whole bounding box**, including strokes, drop
  shadows' visible edge, badges that sit on a corner, and moving dots (a dot of radius 14 on a path at x=1828 pokes out).
  `backend/engine/verify.py check` reports these.
* The title block is top-left and the Great Learning logo is top-right (x > ~1640, y < ~130). A 60 px bold title fits
  in about 40 characters; the tagline (28 px) in about 65.
* Text sizes: labels 26-40 px, small captions never under 22 px (they are unreadable in a 1080p video).
* Three equal columns: centres 340 / 960 / 1580 with cards 500 wide (not 520: that leaves the area). Never four
  columns: four cards side by side are two ideas, so split the scene (`scene-kinds.md`, "The rule").
* Don't leave the lower third empty, and don't pack everything at the top: put the main row around y 400-450 and a
  second row or a stack below it.
* A worked example reads best as **two panels**: a left column for the plan/steps (numbered chips at x=370, rows
  440 / 610 / 780) and a right area for tool calls and results (rows 420 / 620 / 820). Label the rows with the same
  words as the narration (Act, Observe, Decide).

## 3. Motion rules (the overlap check enforces most of these)

1. **Appear in place.** Fade + a small slide (`dy` of 20-40 px) + a little scale. Do **not** slide an object a long way
   across the stage: it passes through other objects' slots and the two texts overlap mid-move (three chips sliding
   from one tile to three slots did exactly this).
2. **Swap = fade out both, jump, fade in.** Two chips trading places: out over 0.25 s, then positions exchange while
   invisible, then in over 0.5 s. Never let them cross. Exits and swap-outs may be fast (0.25 to 0.4 s); every
   entrance, a swap-in included, takes at least 0.5 s (`scene-design.md`).
3. **Sequential cross-fades.** Old value fully out first, new value starts after: `out = 1 - seg(i, t, .25)`,
   `in = seg(i, t + .35, .5)`. Same for bars, badges and values that change together (loan amount, then the result).
4. **Progress bars**: `rect.setAttribute('width', max * h.seg(...))` plus `h.set(rect, {o})`.
5. **Drawing a line in**: `h.draw(path, p)` then also `h.set(path, {o: p > 0.001 ? 1 : 0})` (a round cap shows a dot at
   p = 0). `h.dotted` paths use their own dash pattern: **fade** them in, never `h.draw` them. Draw arrow heads as a
   separate polygon that appears when the line is done; to place one on an arc use `h.along(path, 0.76)` so it sits
   clear of the node pill that covers the end of the path.
6. **Something travelling** (a document flying to a model, a dot circling a loop): build the element at the path start,
   then `x = pt.x - startX, y = pt.y - startY` from `h.along`. Fade it out in the last 15 % of the path.
7. **Dimming** a group of cards while something new arrives: fade the cards **fully out** if the new thing overlaps
   them; a 25 % ghost behind a new object still counts as two texts competing.
8. Ambient motion that should not wait for a line (a dot circling a closed loop): `h.t`-based, started at a
   `h.cue(i).start + offset`, and hidden before then.
9. `h.badge` has no `parent` option. To put one inside a group that gets dimmed/hidden, `group.appendChild(badge)`.
10. Everything animated is `h.set` on every `update()`. Elements that should simply be there from the start still get a
    short `ap(h, el, -1, ...)` fade so a scene never "snaps" on.

## 4. Content honesty

* **Numbers are computed, not typed.** If the story says "400,000 dollars costs 2,528 a month and her limit is 2,240",
  compute it in Python first (`P*r*(1+r)**n/((1+r)**n-1)`) and check the twist actually works (the failing case fails,
  the fitting case fits). Then use the same figures in narration, on-screen values and bar lengths (bar px = value x scale,
  one scale for all bars).
* **On-screen labels reuse the narration's words** and must not contradict them. Narration said "last year’s rates"
  while the card said "Rate sheet 2023": fixed to "Last year’s rates" / "This year’s rates". Avoid calendar years in labels.
* **Define a term in the narration the first time it is spoken** (`narrative-arc.md`, "Teaching: define before use"). "EMI" was used in scene 3 and only defined in
  scene 6; the cure was to avoid the term until it is defined, and (for a US audience) to drop it for "monthly payment".
* **Step labels are one fixed set** across the whole video (Plan, Act, Observe, Decide) and the same pattern
  "Label: what happens, and why". If a later scene needs another label ("Verify"), it is a sign it belongs under an
  existing one (it became "Observe").
* **Taglines follow the final wording** of the lines: re-read them after any script edit.
* Voice-over text is spoken: write numbers, money and percentages as words in the narration ("four hundred thousand
  dollars", "twenty-eight percent"); digits, `$` and `%` are fine in on-screen labels. `check_animate.py` warns on
  digits in narration and `check_script.py` on symbols in spoken lines.

## 5. Process that worked

1. Take audience, example and region from the profile and the plan (section 1). Verify the example's numbers (section 4).
2. Draft scenes and the connector between each pair; write lines to the principles; keep a per-line "visual seconds".
3. Write the narration and `cues` in the segment's yaml; the `build` action (`backend/engine/build_scenes.py`) generates
   `script.json` and computes `dur` (floor: words / 2.4 + 0.3 s; set `dur` on a cue only when a visual needs longer).
   Run `check_review` (`backend/engine/check_animate.py --review`, which runs `backend/engine/check_script.py`); fix
   every ERROR and clear or justify every WARN.
4. Build `scenes.js` from the helper kit in `knowledge/examples/project_template/scenes.js` (`tile pill docCard icon* dbIcon ap drawIn`).
5. Loop: `build_draft` -> `verify_check` (must be clean) -> `make_sheets` and **look at every sheet** (`view_image`).
   Manual use outside the pipeline: `build_preview.py`, and `verify.py at ... scene:line:offset` for mid-motion frames
   of anything that moves, swaps or cross-fades.
6. Manual use outside the pipeline: for one complex scene, run `render_mp4.py` on a one-scene copy to prove the real
   exporter handles your elements (about 2 s of wall time per second of video at 60 fps).
7. Hand over with `finish` and the report `prompts/segment_agent.md` asks for.

## 6. Scene shapes that were reused

| Idea | Shape | Notes |
|---|---|---|
| a pipeline | Question -> store -> model -> answer in one row, outputs stacked below the store | dotted flow line + three small docs flying along it |
| several failures | three equal cards, one per line, same inner pattern | title pill, mini visual, grey caption; each card pops on its own line |
| up to three checks of one thing | up to three cards under one labelled model object, dim until their line | dotted links from the model; content fades in when lit; a fourth check is a second scene |
| a loop | ellipse of four node pills with arrow heads, a labelled agent object in the middle, tool cards on the right | one segment drawn per line; dot circles once closed |
| a worked example | plan chips (left) + Act/Observe/Decide rows (right) | numbered circles stay put; chips fade-swap |
| a number against a limit | calculator card + two bars on one scale + dashed limit line | red bar overshoots, then green bar fits; sequential cross-fade |
| a recap | the `summary` kind: one short label per point on a tile, built one per line in the order taught | all stay lit for the hand-off; the running object as a small anchor; no icons |
