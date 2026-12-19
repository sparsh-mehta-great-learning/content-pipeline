---
name: module-animator
description: Plans and builds a programme's video module as animated HTML videos with subtitles and a built-in voice (inputs from the programme's master sheet or a module-inputs.md, reconciliation, segment plan, then per segment a spec, subtitle lines with beats, an SVG animation on the GL template and one self-contained Segment{N}_video.html that previews, voices and exports MP4 + SRT). Works for any programme through a profile (profiles/<name>/profile.yaml); AINP is the first. Use when the user asks for an animated or scene-based video module, or says /module-animator with a profile and a unit folder.
compatibility: Designed for Claude Code. Needs python with PyYAML, openpyxl (to read a master sheet), edge-tts (internet access to Microsoft's speech service at build time), playwright (python -m playwright install chromium) and Pillow; ffmpeg for the voice and the headless MP4. No LibreOffice, no python-pptx, no API key.
metadata:
  version: "0.1"
  based_on: ainp-module 2.0 (inputs, topic-based spine, six-beat arc, planning, writing) and scene-animator (player, voice, verify)
---

# Module animator

Turn one unit of a programme (a week, a module) into a planned, built and checked set of animated videos. The unit's learning outcomes and conceptual topics decide what is taught, one video per topic; the research briefs supply the evidence. Each planned scene is one visual idea, animated on the Great Learning template (objects that act, a dotted path, two cards facing each other, one large number; `references/scene-kinds.md`), its narration split into subtitle lines with a visual beat each, and each segment ships as one `Segment{N}_video.html` that plays with a built-in voice and exports a narrated MP4 plus an SRT. The human audits at two gates; this skill executes.

Invocation: `/module-animator ainp_sample module5` (`$1` is the profile, `$2` the unit folder). Everything runs from the repository root. `{SKILL}` is this skill's folder, `{UNIT}` the unit folder, `{OUT}` is `{UNIT}/{output_folder}` from the profile (AINP: `animated-video`, so the slide pipeline's `video-content` is never touched).

## What is shared and what the profile sets

Shared by every programme, never changed per programme: the narration style (`references/writing.md` for the rules, `references/narration-style.md` for how the voice teaches), the six-beat arc and the segment frame (`references/narrative-arc.md`, `references/segment-planning.md`), the scene kinds and scene design, the GL brand, the voice engine, the checkers' core rules, the two gates, and the prompt template every brief follows (`references/prompt-template.md`).

Set by the profile (`profiles/<name>/profile.yaml`, loaded with `python {SKILL}/scripts/profile.py <name>`): how the master sheet maps onto `module-inputs.md`, what a unit is called, where the briefs are, the audience, the three module-close readers, which inputs sections are deferred (no scene), runtime limits, the default voice, the narration rule packs, and the programme's own writing additions (`profiles/<name>/writing.md`). A new programme gets a profile by copying `profiles/_template/`; no code changes.

## Before you start

1. **Profile.** Run `python {SKILL}/scripts/profile.py $1`. Stop and list the profiles if it fails.
2. **Inputs.** `{UNIT}/module-inputs.md` is the one input file.
   - Missing, and the profile has a `sheet`: write it from the sheet row, taking the unit number from the folder name (`module5` is 5; ask the user only when the name has no number): `python {SKILL}/scripts/intake.py sheet --profile $1 --unit 5 --out {UNIT}/module-inputs.md`.
   - Missing, and no sheet: stop. Point the user to `{SKILL}/assets/module-inputs-template.md`.
   - Then always: `python {SKILL}/scripts/intake.py check --profile $1 {UNIT}/module-inputs.md`. Stop on any error. Its JSON (outcomes, topics, tools, deferred titles) is what planning works from. Never reconstruct a section from the briefs.
3. **Briefs.** The files the profile's `research_glob` matches under `{UNIT}`, plus any `seed_material`. At least one must exist. Read each in full, as free text; cite a passage by its first words, never a heading.
4. **Writing.** Read `references/writing.md`, then `references/narration-style.md`, then `profiles/$1/writing.md`. Together they govern every word you and the workers write, including the plan and your replies.

## Workflow

Do not create any segment folder before gate 1 closes.

1. **Load.** Read the inputs file, the briefs, both writing guides, `references/segment-planning.md`, `references/narrative-arc.md` and `references/scene-design.md`.
2. **Reconcile.** Write `{OUT}/plan/reconciliation.md` with the seven sections in segment-planning.md; section 7 is the status of each learning outcome from the briefs. No merged prose brief.
3. **Shape and spine.** The learning-outcome table, the topic-coverage table and the shape sheet, then one segment per conceptual topic, in the inputs' order, each with its job, outcomes and title (segment-planning.md steps 2 and 3). Every deferred item goes under "Deferred" and gets no scene.
4. **Scenes.** Read `references/scene-kinds.md`. Lay out each segment on the frame: cover, agenda, teaching scenes, summary (final segment: summary, module close, landing). Order the content by the beats, pick every scene's kind by what its idea is, write the one visual idea (what moves, what the learner sees) and its one-to-four-word labels, name the brief passage each scene draws on, and keep each scene to about a minute and one idea (`scene-design.md`). Note under "Folded in" anything moved into narration to stay within the runtime.
5. **Write the plans.** The module-level plan goes to `{OUT}/plan/segment-plan.md` from `assets/module-plan-template.md` (outcomes, coverage, shape sheet, spine, a table linking the segment plans, deferred items, module close, checks), with the profile's audience and readers filled in. Then one plan per segment, from `assets/segment-plan-template.md`, to `{OUT}/plan/segment_plans/segment{M}.md`. A segment plan is complete for its own segment alone (its outcomes, coverage rows, terms, opening experience, scene table, neighbours' hand-off lines, the deferred list, and in the final segment the module close) and holds nothing of any other segment's scenes; the module-level plan never holds a segment's scene table. Run the validity checks at the end of the module-level plan.
6. **Gate 1.** AskUserQuestion: approve the plan, or revise with notes. Include the module-level plan path, the `segment_plans/` folder, the inputs file path (say when intake wrote it from the sheet, so the user checks it too), segment and scene counts, and the estimated runtime. Loop until approved.
7. **Dispatch.** For every segment, fill `assets/worker-brief-template.md` (GOAL / CONTEXT / SUCCESS CRITERIA, `references/prompt-template.md`) with absolute paths, the profile's values and the path of that segment's own plan file; the worker reads that file and no other plan file. Launch one general-purpose subagent per segment, all in one message so they run in parallel. Workers cannot ask questions and must not be told to.
8. **Collect and cross-check.** When every worker has reported, for each segment run `scripts/check_animate.py` and `scripts/verify.py check`, then `verify.py sheets` into `{segment}/_build/sheets/` and Read every sheet. Across segments: titles differ; every segment has its agenda and summary; each summary's last sentence hands off to the next segment by content or title; the module's last scene is a `landing`; every subtopic in the coverage table reached a scene; every agenda names the terms its segment defines; the same running example and labels where segments share them; no narration names a document, a source in generic terms, a beat or a segment number. Run the two reading passes in `references/visual-qa.md`, then the read-aloud pass: `python {SKILL}/scripts/monologue.py {segment}` for each segment and `--joins` across the module's segments, fixing every join that sounds like a new report paragraph (`references/narration-style.md`, "One talk, cut into scenes"). Write `{OUT}/plan/review-sheet.md`: per segment, the spec, HTML, video script, provenance and sheets paths, scenes, subtitle lines, words, runtime, checker and verify results, and a two-line defect note.
9. **Gate 2.** One AskUserQuestion after the review sheet exists: the user opens each `Segment{N}_video.html` (see "Hand-over"), watches it, reads its provenance, and confirms the module or returns amendments per segment. On amendments, send each segment's notes to its worker with SendMessage; if the worker is unreachable, launch a fresh worker with a new G/T-C-S brief carrying the original brief, the notes, and the existing spec and scenes.js paths, with the instruction to edit them. Re-run step 8 for the amended segments and present gate 2 again. A change to segment count or order returns to gate 1.
   - Wording changes come back as notes, never as page edits: the page's subtitles are read-only because the voice is built in. Carry each change into the yaml (narration and matching cue together) and rebuild.
10. **Hand off.** Only when gate 2 closes with no amendments, print for each segment the headless command and the in-page export (see "Hand-over"), and remind the user to watch every MP4 before anything goes to the content team. Do not run the video build unless asked.

## Converting a segment already built as slides

A unit built by a slide pipeline (for AINP, `ainp-module` in `video-content/`) already has an approved plan and a spec per segment with approved narration. Its specs read here unchanged except for one added line, `profile: <name>` (`briefs` is read as `refs`). Skip steps 1 to 6: copy `video-content/plan/` and each `segment{M}/segment{M}.yaml` (plus any artifact image) into `{OUT}`, add the `profile` line, then dispatch as in step 7 with one change to the brief's GOAL: *the narration is approved; keep every word; add `tagline`, `cues` with beats and `pronounce`, and write `scenes.js`.* Gates and steps 8 to 10 are the same.

## What a worker produces

```
{OUT}/segment{M}/segment{M}.yaml                  the spec, the only text file anyone edits
{OUT}/segment{M}/scenes/scenes.js                 the animation, the only code file anyone edits
{OUT}/segment{M}/scenes/script.json               generated by build_scenes.py
{OUT}/segment{M}/Segment{M}_video.html            generated: the player (preview, built-in voice, export)
{OUT}/segment{M}/Segment{M}_video_script.md       generated: the narration, scene by scene, with the voice notes
{OUT}/segment{M}/Segment{M}_video_provenance.md   generated: read this first when auditing
{OUT}/segment{M}/_build/sheets/                   contact sheets from verify.py
```

## Scenes (`scenes.js` API)

Fixed design: canvas 1920 x 1080; content area `GL.AREA` x 84 to 1836, y 190 to 1020; the title block (scene title, Montserrat bold 60 px navy, and the grey tagline) is drawn by the player and never animated; colours from `GL.C` only, red, green and yellow only for meaning; Montserrat embedded; flat, rounded, soft-shadow style; calm pace; subtitles one line, 70 characters or fewer, never burned into the video.

```js
SCENES.s01 = {
  build(h)  { /* create elements at their FINAL position; return state */ },
  update(h, state) { /* pure function of time: set every animated property each call */ }
};
```

`h` (see `player/lib.js`): `h.C`, `h.AREA`, `h.seg(lineIndex, offset, duration, ease)` (progress 0..1 anchored to a subtitle line, scaled by that line's speed), `h.cue(i)`, `h.breathe`, `h.set(el, {x, y, s, r, o})` (relative to the built position), `h.el`, `h.group`, `h.along(path, p)`, `h.draw(path, p)`, and the kit `label card circle dotted line arrow doc person bot server badge`. The template's helpers (`tile pill docCard icon* dbIcon ap drawIn`) live in `assets/project_template/scenes.js`: copy the ones you use into the segment's file.

Rules: every animated element is `h.set` on every `update` call; no state between calls; no `Date.now`, `requestAnimationFrame`, CSS animation or `setTimeout`; fade the old text fully out before the new one fades in; scene ids match `script.json`. `references/animation-patterns.md` holds the layout limits and motion rules; `references/scene-design.md` holds phases and how each scene kind becomes an animation.

## Timing

0.5 s before the first line and 1.0 s after the last line of every scene (the finished picture holds), 0.3 s between lines on a page without a voice. A line lasts its `dur` (floor: words / 2.4 + 0.3 s) until a voice exists; with a voice, every line lasts as long as its own voice, so picture and voice cannot drift. Animation holds its final state until the scene ends.

## Subtitle review loop (every segment, before building the animation)

`check_animate.py --review` runs the subtitle checker (`check_script.py`) over `scenes/script.json` and prints its flow sheet. One round: fix every ERROR; fix or justify every WARN; read the flow sheet pair by pair (does each line read on its own; does every question get one answer; is anything used before it is introduced; does a line split a name, a number and its unit, or an article from its noun). Fixes go into the yaml (narration and cue together), then rebuild and run again. Stop when a round is clean; give up after five rounds and record what is left.

Narration opens scenes by its own rules (`writing.md`, "Narration: openers"), so the subtitle checker's connector-variety warnings ("first line of a scene should open with a connector") are advisory: clear them where a connector reads naturally, otherwise justify them in the report. Its logic-flow errors are errors.

## Voice

The voice is made at build time and travels inside the page. `build_scenes.py` calls `scripts/edge_voice.py`: one Microsoft Edge TTS call per scene (free `edge-tts` package, no key, no account), so the scene is read as one continuous thought; Edge's word timestamps give each subtitle line its start; the audio is levelled to -16 LUFS, encoded as 32 kbit/s MP3 and written with the line starts to `scenes/voice.json`, which the page embeds (about 0.25 MB per minute).

- Voice and pace: the profile's `voice` (default `en-US-AndrewMultilingualNeural` at its natural pace, `+0%`, about 170 words a minute with pauses; never a negative rate, which sounds stretched); a spec may override with `edge_voice` and `edge_rate`. Keep one voice across a module. `python {SKILL}/pipelines/generate_scene_video.py --list-voices en-` lists voices.
- A scene whose words did not change is not voiced again (cache in `_build/scenes/voice-edge/`). The first build needs internet access; each scene's text is sent to Microsoft's speech service. `--no-voice` builds a silent DRAFT page while iterating offline; the final build must run without it, and `check_animate.py` fails a page with no voice. The voice is always on in the page (there is no sound toggle); it starts when the viewer presses Play.
- Pronunciation: Edge takes no instructions. Every name the voice notes respell must be in the spec's `pronounce` map (applied to the spoken text, never the subtitle). Listen to the first scene of each segment and add any word Edge gets wrong.
- Edge sometimes drops a call ("No audio was received"); the builder retries up to four times.

## Hand-over (say this at gate 2 and at the end)

1. Open `Segment{N}_video.html` directly in Chrome or Edge (double-click; the address bar starts with `file:///`). Press Play: the voice is built in.
2. *Download MP4 with voice-over* renders 1080p, 60 fps with the voice embedded (roughly 2 s per second of video; keep the tab in the foreground); *Download SRT* gives the subtitles. Subtitles are never burned in.
3. Or headless: `python {SKILL}/pipelines/generate_scene_video.py {OUT}/segment{M}` (same Edge voice and cache, 1080p60 MP4 and SRT next to the spec, about 4 s of wall time per second of video; `--voice` picks another voice).
4. To change words: edit the yaml (narration and cue together), rebuild, reopen the page.

## Intro and outro (when the profile sets `intro_outro: true`)

Each segment's one video runs: a blank, silent intro slot (white, about 30 s; the speaker's on-camera intro is laid over it later), the segment, then a voiced "Key principles" outro with a gray avatar PIP box in the bottom-right corner (x 1450 to 1920, y 820 to 1080, as in the slide template). The worker writes `segment{N}/intro_outro/Segment{N}_intro.txt` and `segment{N}/intro_outro/outro.yaml` with the segment; `build_scenes.py` adds both to the video, and `check_animate.py` fails a segment without them. The user approves them at gate 2 with the segment. Read `references/intro-outro.md`.

## Gotchas

- Workers have no AskUserQuestion. Both gates run here.
- The inputs file is the source of truth for what is taught; the yaml for words; `scenes.js` for motion. Never edit `script.json`, the HTML, the video script or the provenance file by hand; rebuild.
- Every spec starts with `profile: <name>`; the builder refuses a spec without a known profile.
- The frame is checked: scene 1 `cover`, scene 2 `agenda`, last `summary` (final segment: `summary`, `close` module close, `landing`), at most the profile's `content_scenes_max` content scenes.
- `cues` joined must equal the narration exactly; change both together. The builder shows the first difference.
- Never use a negative `edge_rate`: it stretches the audio and sounds slowed down. The narration is planned for the voice's natural pace (`wpm` in the profile), so adjust the word count, not the rate.
- Quote any YAML value that contains `: ` or ends with a colon; quote cue texts that start with a quote mark.
- Straight quotes become curly ones in the subtitles automatically; dashes do not, and fail.
- Windows: the file system ignores case, so never keep two files whose names differ only in case (`writing.md` and `subtitle-writing.md` are distinct on purpose).
- `scripts/test_profile_checks.py` covers the profile, frame, rule packs and intake; `scripts/test_*.py` the player and voice code. Run them after touching `scripts/` or `player/`.

## Files in this skill

- `profiles/<name>/`: `profile.yaml` (the programme's settings), `writing.md` (its narration additions), `research-prompt.md` (its research prompt template). `profiles/_template/`: copy it for a new programme.
- `references/writing.md`: every word in every deliverable, shared by every programme. `references/narration-style.md`: how the narration teaches (Dr. Sarkar's style: we, task first, build in versions, failure beat, definition after the example, questions answered at once), the banned generated-sounding words, and the read-aloud pass. `references/prompt-template.md`: how every brief this skill writes is structured. `references/script-design-principles.md`, `references/subtitle-writing.md`: subtitle rules.
- `references/segment-planning.md`, `references/narrative-arc.md`, `references/scene-kinds.md`, `references/provenance.md`: inputs, reconciliation, coverage, spine, frame, arc, scene kinds, sources.
- `references/scene-design.md`, `references/animation-patterns.md`, `references/visual-qa.md`: slide to scene, motion rules, the eyes-only checklist.
- `assets/module-inputs-template.md`, `assets/module-plan-template.md`, `assets/segment-plan-template.md` (one segment), `assets/worker-brief-template.md`, `assets/segment-spec.md`, `assets/example-segment.yaml`; `assets/project_template/` (helper kit); `assets/examples/agentic-rag/` (a worked animation); `assets/backgrounds/`, `assets/fonts/` (the GL template and Montserrat).
- `scripts/profile.py` (load a profile), `scripts/intake.py` (sheet row to module-inputs.md; check), `scripts/build_scenes.py` (yaml to script, voice, video script, provenance, HTML), `scripts/check_animate.py` (frame, narration, subtitle and build checks), `scripts/narrationrules.py` (shared rules and rule packs), `scripts/check_script.py` (subtitle checker), `scripts/edge_voice.py` (built-in voice), `scripts/monologue.py` (the narration as one talk, for the read-aloud pass), `scripts/build_preview.py` (bundler), `scripts/verify.py` (overlap, bounds, sheets, frames), `scripts/render_mp4.py` (headless render).
- `player/`: the page. `pipelines/generate_scene_video.py`: headless narrated MP4 + SRT.
