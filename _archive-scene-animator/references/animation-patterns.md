# Animation patterns and lessons (read before writing `scenes.js`)

Distilled from building a 9-scene, 42-line explainer (Agentic RAG, worked example end to end). The worked example
itself is in `assets/examples/agentic-rag/` (script.json, scenes.js, make_script.py): copy its structure, not its content.

## 1. Inputs that must be settled before writing a line

| Input | Why it matters | What went wrong when it was assumed |
|---|---|---|
| Audience and prior knowledge | decides which terms need defining | none, asked up front |
| One running example | every scene reuses it | none, asked up front |
| **Region / locale** (currency, units, spelling, names, rules, paperwork) | the example must feel native | the first version assumed India (rupees, lakh, EMI, "salaried", Priya); the audience was American and the whole video was redone. Ask it in the same question as the other two, or infer it from the user's own spelling and say what you inferred. |

When the region changes, everything changes together: names, money, the rule of thumb the story relies on, the
paperwork, spelling (maths/math), and the *numbers*, which must be recomputed (see 4).

## 2. Layout

* Content area is `GL.AREA`: x 84-1836, y 190-1020. **Measure the whole bounding box**, including strokes, drop
  shadows' visible edge, badges that sit on a corner, and moving dots (a dot of radius 14 on a path at x=1828 pokes out).
  `scripts/verify.py check` reports these.
* The title block is top-left and the Great Learning logo is top-right (x > ~1640, y < ~130). A 60 px bold title fits
  in about 38 characters; the tagline (28 px) in about 65.
* Text sizes: labels 26-40 px, small captions never under 22 px (they are unreadable in a 1080p video).
* Three equal columns: centres 340 / 960 / 1580 with cards 500 wide (not 520: that leaves the area). Four columns:
  centres 300 / 740 / 1180 / 1620, cards 380 wide.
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
   invisible, then in over 0.4 s. Never let them cross.
3. **Sequential cross-fades.** Old value fully out first, new value starts after: `out = 1 - seg(i, t, .25)`,
   `in = seg(i, t + .35, .4)`. Same for bars, badges and values that change together (loan amount, then the result).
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
* **Define a term in the narration the first time it is spoken** (rule 7). "EMI" was used in scene 3 and only defined in
  scene 6; the cure was to avoid the term until it is defined, and (for a US audience) to drop it for "monthly payment".
* **Step labels are one fixed set** across the whole video (Plan, Act, Observe, Decide) and the same pattern
  "Label: what happens, and why". If a later scene needs another label ("Verify"), it is a sign it belongs under an
  existing one (it became "Observe").
* **Taglines follow the final wording** of the lines: re-read them after any script edit.
* Voice-over text is spoken: write money and percentages as words in `text` ("400,000 dollars", "28 percent");
  `$` and `%` are fine in on-screen labels. `check_script.py` warns about symbols in spoken lines.

## 5. Process that worked

1. Settle audience, example and region (section 1). Verify the example's numbers (section 4).
2. Draft scenes and the connector between each pair; write lines to the principles; keep a per-line "visual seconds".
3. Generate `script.json` from a small Python list so `dur` is computed, not typed:
   `dur = ceil10(max(words / 2.4 + 0.3, visual_seconds) * multiplier)`, multiplier 1.0 for simple scenes, 1.3 for dense
   ones (see `assets/examples/agentic-rag/make_script.py`). Run `scripts/check_script.py`; fix every ERROR and WARN.
4. Build `scenes.js` from the helper kit in `assets/project_template/scenes.js` (`tile pill docCard icon* dbIcon ap drawIn`).
5. Loop: `build_preview.py` -> `verify.py check` (must be clean) -> `verify.py sheets` and **look at every sheet** ->
   `verify.py at ... scene:line:offset` for mid-motion frames of anything that moves, swaps or cross-fades.
6. Before handing over: `scripts/test_voiceover_panel.py preview.html` (guards the voice-over panel), and for one
   complex scene run `render_mp4.py` on a one-scene copy to prove the real exporter handles your elements
   (about 2 s of wall time per second of video at 60 fps).
7. Hand over with the instructions in SKILL.md ("Hand-over message"): especially *download the file and open it
   directly*, never from the chat preview.

## 6. Scene shapes that were reused

| Idea | Shape | Notes |
|---|---|---|
| a pipeline | Question -> store -> model -> answer in one row, outputs stacked below the store | dotted flow line + three small docs flying along it |
| several failures | three equal cards, one per line, same inner pattern | title pill, mini visual, grey caption; each card pops on its own line |
| four checks of one thing | four cards under one model icon, dim until their line | dotted links from the model; content pops when lit |
| a loop | ellipse of four node pills with arrow heads, agent icon in the middle, tool cards on the right | one segment drawn per line; dot circles once closed |
| a worked example | plan chips (left) + Act/Observe/Decide rows (right) | numbered circles stay put; chips fade-swap |
| a number against a limit | calculator card + two bars on one scale + dashed limit line | red bar overshoots, then green bar fits; sequential cross-fade |
| a recap | three columns: icon, caption, result tile with a semantic badge | last column gets a blue outline on the final line |
