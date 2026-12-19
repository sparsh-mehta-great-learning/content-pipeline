---
name: scene-animator
description: Plans and builds a Pulse video module as animated HTML videos with subtitles (segment plan, then per segment a spec, subtitle lines with beats, an SVG animation on the GL template and one self-contained Segment{N}_video.html that previews, voices and exports MP4 + SRT) from the research briefs in a release folder. The animated counterpart of pulse-module; same research, reconciliation, plan and gates. Use when the user asks for an animated, HTML or scene-based video module, or says /scene-animator or /pulse-animate with a release folder.
compatibility: Designed for Claude Code. Needs python with PyYAML, edge-tts (internet access to Microsoft's speech service at build time), playwright (python -m playwright install chromium) and Pillow; ffmpeg for the headless MP4. No LibreOffice, no python-pptx, no API key.
metadata:
  author: gl-pulse
  version: "0.1"
  based_on: pulse-module 1.2 (planning, writing rules, provenance) and scene-animator (player, voice, verify)
---

# Pulse module builder, animated

Turn the research briefs in one release folder into a planned, built and checked module of animated videos. The research and planning are pulse-module's, unchanged: reconciliation, segment plan, gate 1. The build differs: each planned slide becomes one animated scene on the Great Learning template, its narration split into subtitle lines with a visual beat each, and each segment ships as one `Segment{N}_video.html` that plays with a live voice, takes edits, and exports a narrated MP4 plus an SRT. The human audits; this skill executes.

Invocation: `/scene-animator release14` (the release folder is `$ARGUMENTS`). Everything below runs from the repository root. `{SKILL}` is `scene-animator`.

## Before you start

- `{release}/research/` must hold at least one markdown brief. Read every `.md` file in it in full, as free text; `references/segment-planning.md` says how to read and cite a brief.
- Read `references/writing.md`. It governs every word you and the workers write, including the plan and your replies.
- Research and content creation are separate processes. Do not look for or depend on the research prompt.
- If `{release}/plan/segment-plan.md` already exists from a pulse-module run, offer at gate 1 to reuse it (the plan is the same for both pipelines); add the "On screen, phase by phase" column if it is missing.

## Workflow

Steps 1 to 6 are pulse-module's. Do not create any segment folder before gate 1 closes.

1. **Load.** Read the briefs, `references/writing.md`, `references/segment-planning.md`, `references/narrative-arc.md` and `references/scene-design.md`.
2. **Reconcile.** Write `{release}/plan/reconciliation.md` with the seven sections in segment-planning.md. No merged prose brief.
3. **Shape and spine.** Derive the shape sheet, segment count, jobs and titles from the briefs (segment-planning.md steps 2 and 3). Anything hands-on goes under "Deferred to the hands-on" and gets no scene.
4. **Arc.** Read `references/slide-elements.md`. Order each segment's scenes by the four beats, pick every layout by its content trigger, name the brief passage each scene draws on by its first words, and sketch its phases (`scene-design.md`). Write the module-close block for the final segment.
5. **Write the plan** to `{release}/plan/segment-plan.md` from `assets/segment-plan-template.md`. Run the validity checks at its end.
6. **Gate 1.** AskUserQuestion: approve the plan, or revise with notes. Loop until approved.
7. **Dispatch.** For every segment, fill `assets/worker-brief-template.md` with absolute paths and the segment's plan table, keeping its "Rules most often broken" block intact, then launch one general-purpose subagent per segment, all in one message so they run in parallel. Workers cannot ask questions and must not be told to. Each worker writes the spec with `cues` and beats, runs `build_scenes.py`, writes `scenes/scenes.js`, and loops build, check, verify, look until clean.
8. **Collect and cross-check.** When every worker has reported, for each segment run `scripts/check_animate.py` and `scripts/verify.py check`, then `verify.py sheets` into `{segment}/_build/sheets/` and Read every sheet. Across segments: titles differ, total runtime, each segment's last sentence hands off to the next, the module's final scene is a `landing`, the same running example and labels where segments share them, and no narration names a document, a source in generic terms, a beat or a segment number. Run the two reading passes in `references/visual-qa.md`. Write `{release}/plan/review-sheet.md`: per segment, the spec, HTML, video script, provenance and sheets paths, scenes, subtitle lines, words, runtime, checker and verify results, and a two-line defect note.
9. **Gate 2, module level.** One AskUserQuestion after the review sheet exists: the user opens each `Segment{N}_video.html` (download or open directly in Chrome or Edge, see "Hand-over"), watches it, and either confirms the module or returns amendments per segment. On amendments, send each segment's notes to its worker with SendMessage; if the worker is unreachable, launch a fresh worker with the original brief, the notes, the existing spec and scenes.js paths, and the instruction to edit the spec and scenes.js. Re-run step 8 for the amended segments and present gate 2 again. A change to segment count or order returns to gate 1.
   - Wording changes come back as notes, never as page edits: the page's subtitles are read-only because the voice is built in. Carry each change into the yaml (narration and matching cue together) and rebuild.
10. **Hand off.** Only when gate 2 closes with no amendments, print for each segment:

    ```
    python scene-animator/pipelines/generate_scene_video.py {release}/segment{M}
    ```

    (headless: the free Edge voice, one call per scene, lines timed from Edge's own word boundaries, 1080p60 MP4 and SRT next to the spec; about 4 s of wall time per second of video; `--voice` picks another Edge voice, `--engine openai` the paid one), and the alternative of exporting from the page itself (Hand-over). Remind the user to watch every MP4 before anything goes to the content team. Do not run the video build unless asked.

## Intro and outro for every video

Each video also gets a 30-second intro (speaker full screen, text file only) and a 30-second outro (one "Key principles"
slide with voice-over, speaker PIP bottom-right, that corner kept empty). Both are made separately and never change the
main video. Intro structure: Hello, Why it matters, The easy way through. Outro structure: Principles written down,
Known to unknown, Output. Neither points to another video, so videos stay reusable in any order. Read
`references/intro-outro.md` before writing either; write and approve the text first, then build with
`scripts/intro_outro.py` (`check-intro <file>`, `outro <folder> --build`) from `assets/intro-template.txt` and
`assets/outro-example.yaml`.

## Converting a segment already built by pulse-module

A release built as slides already has an approved plan and a spec per segment with approved narration. To make the animated version, skip steps 1 to 6: copy the release's `research/` and `plan/` and each `segment{M}/segment{M}.yaml` (plus any artifact image) into the target folder (the same release folder works too; no file names collide), then dispatch workers as in step 7 with one change to the brief's "Write" section: *the narration is approved; keep every word of it; add `tagline`, `cues` with beats, `pronounce` and `motif`, and write `scenes.js`.* Gates and steps 8 to 10 are the same.

## What a worker produces

```
{release}/segment{M}/segment{M}.yaml              the spec, the only text file anyone edits (narration, cues, beats, sources)
{release}/segment{M}/scenes/scenes.js             the animation, the only code file anyone edits
{release}/segment{M}/scenes/script.json           generated by build_scenes.py
{release}/segment{M}/Segment{M}_video.html        generated: the player (preview, live voice, edit, export)
{release}/segment{M}/Segment{M}_video_script.md   generated: the narration, scene by scene, with the voice notes
{release}/segment{M}/Segment{M}_video_provenance.md   generated: read this first when auditing
{release}/segment{M}/_build/sheets/               contact sheets from verify.py
```

The names never collide with pulse-module's files, so both pipelines can run on the same release for comparison.

## Scenes (`scenes.js` API)

Fixed design: canvas 1920 x 1080; content area `GL.AREA` x 84 to 1836, y 190 to 1020 (no avatar block); the title block (scene title, Montserrat bold 60 px navy, and the grey tagline) is drawn by the player and never animated; colours from `GL.C` only, red, green and yellow only for meaning; Montserrat embedded; flat, rounded, soft-shadow infotainment style; calm pace; subtitles one line, 70 characters or fewer, never burned into the video.

```js
SCENES.s01 = {
  build(h)  { /* create elements at their FINAL position; return state */ },
  update(h, state) { /* pure function of time: set every animated property each call */ }
};
```

`h` (see `player/lib.js`): `h.C`, `h.AREA`, `h.seg(lineIndex, offset, duration, ease)` (progress 0..1 anchored to a subtitle line, scaled by that line's speed), `h.cue(i)`, `h.breathe`, `h.set(el, {x, y, s, r, o})` (relative to the built position), `h.el`, `h.group`, `h.along(path, p)`, `h.draw(path, p)`, and the kit `label card circle dotted line arrow doc person bot server badge`. The template's helpers (`tile pill docCard icon* dbIcon ap drawIn`) live in `assets/project_template/scenes.js`: copy the ones you use into the segment's file.

Rules: every animated element is `h.set` on every `update` call; no state between calls; no `Date.now`, `requestAnimationFrame`, CSS animation or `setTimeout`; fade the old text fully out before the new one fades in; scene ids match `script.json`. `references/animation-patterns.md` holds the layout limits and motion rules; `references/scene-design.md` holds the Pulse-specific ones (phases, layout to scene).

## Timing

0.8 s before the first line and 1.5 s after the last line of every scene (the finished picture holds), 0.3 s between lines on a page without a voice. A line lasts its `dur` (floor: words / 2.4 + 0.3 s) until a voice exists; with a voice, every line lasts as long as its own voice, so picture and voice cannot drift. Animation holds its final state until the scene ends.

## Subtitle review loop (every segment, before building the animation)

`check_animate.py --review` runs the subtitle checker (`check_script.py`) over `scenes/script.json` and prints its flow sheet. One round: fix every ERROR; fix or justify every WARN; read the flow sheet pair by pair (does each line read on its own; does every question get one answer; is anything used before it is introduced; does a line split a name, a number and its unit, or an article from its noun). Fixes go into the yaml (narration and cue together), then rebuild and run again. Stop when a round is clean; give up after five rounds and record what is left.

Pulse narration opens scenes by its own rules (`writing.md`, "Narration: openers"), so the subtitle checker's connector-variety warnings ("first line of a scene should open with a connector") are advisory: clear them where a connector reads naturally, otherwise justify them in the report. Its logic-flow errors (an answer with no question before it) are errors.

## Voice

The voice is made at build time and travels inside the page. `build_scenes.py` calls `scripts/edge_voice.py`: one Microsoft Edge TTS call per scene (free `edge-tts` package, no key, no account), so the scene is read as one continuous thought; Edge's word timestamps give each subtitle line its start; the audio is levelled to -16 LUFS, encoded as MP3 and written with the line starts to `scenes/voice.json`, which the page embeds (`window.__VOICE__`, about 0.5 MB per minute). The page has no voice settings: it plays the voice in step with the animation, and *Download MP4 with voice-over* puts the same audio into the MP4.

- Default voice `en-US-AndrewMultilingualNeural`; set `edge_voice` at the top of each spec to change it (`python scene-animator/pipelines/generate_scene_video.py --list-voices en-` lists them). Keep one voice across a module.
- A scene whose words did not change is not voiced again (cache in `_build/scenes/voice-edge/`), so rebuilding after a `scenes.js` change is quick. The first build needs internet access to Microsoft's speech service; each scene's text is sent there. `--no-voice` builds a silent page while iterating on the animation offline.
- Pace: the voice reads at `edge_rate` (default `-10%`, about 155 words a minute; set it at the top of the spec, e.g. `-5%`). Lines are cut from one continuous reading per scene, and a pause follows each line: 0.55 s after a sentence end, 0.25 s after a comma, semicolon, colon or dash, 0.08 s where the line runs on (`pause_after` in scene-animator/pipelines/generate_scene_video.py, written into voice.json as `gaps`). Animation timed with `h.seg` offsets stays on its line; the pauses only add breathing room between lines.
- Size: the voice is embedded as 32 kbit/s mono MP3, about 0.25 MB per minute; a 6-minute segment page is about 2.5 MB.
- Pronunciation: Edge takes no instructions. Every name the voice notes respell must be in the spec's `pronounce` map (applied to the spoken text, never the subtitle). Listen to the first scene of each segment and add any word Edge gets wrong.
- Subtitle text in the page is read-only: a changed line would no longer match its voice. Words change in the yaml, then rebuild.
- Edge sometimes drops a call ("No audio was received"); the builder retries up to four times.
- `scene-animator/pipelines/generate_scene_video.py` renders the same video headless (same Edge voice and cache, Chromium render, ffmpeg mux); `--engine openai` there is the paid alternative.

## Hand-over (say this when presenting gate 2 and at the end)

1. Open `Segment{N}_video.html` directly in Chrome or Edge (double-click; the address bar starts with `file:///`). Press Play: the voice is built in. No helper, no key, no settings.
2. *Download MP4 with voice-over* renders 1080p, 60 fps with the voice embedded (roughly 2 s per second of video; keep the tab in the foreground); *Download SRT* gives the subtitles. Subtitles are never burned in.
3. Or headless, no browser: `python scene-animator/pipelines/generate_scene_video.py {release}/segment{M}`.
4. To change words: edit the yaml (narration and cue together), rebuild, reopen the page.

## Gotchas

- Workers have no AskUserQuestion. Both gates run here.
- The yaml is the source of truth for words; `scenes.js` for motion. Never edit `script.json`, the HTML, the video script or the provenance file by hand; rebuild.
- `cues` joined must equal the narration exactly; change both together. The builder shows the first difference.
- Quote any YAML value that contains `: ` or ends with a colon; quote cue texts that start with a quote mark.
- Straight quotes become curly ones in the subtitles automatically; dashes do not, and fail.
- With `--engine openai` only, a scene over about 4,000 spoken characters exceeds one speech call; split the slide. Edge has no such limit.
- Windows: the file system ignores case, so never keep two files whose names differ only in case (`writing.md` and `subtitle-writing.md` are distinct on purpose).
- `scripts/test_*.py` are scene-animator's regression tests for the player and voice code; run `test_voiceover_panel.py <html>` (on a `--no-voice` build: a voiced page hides the panel it tests) and `test_check_script.py` after touching `player/` or `check_script.py`.

## Files in this skill

- `references/writing.md`: every word in every deliverable (pulse-module's guide; header note on what differs). `references/script-design-principles.md`: the subtitle rules; `references/subtitle-writing.md`: scene-animator's general style guide, which the subtitle checker enforces.
- `references/segment-planning.md`, `references/narrative-arc.md`, `references/slide-elements.md`, `references/provenance.md`: planning, unchanged from pulse-module.
- `references/scene-design.md`: slide to scene, phases, layouts as animations, cues, tagline, motif, pronounce. `references/animation-patterns.md`: layout limits and motion rules. `references/visual-qa.md`: the eyes-only checklist for sheets and the two reading passes.
- `assets/segment-spec.md`, `assets/example-segment.yaml`: the spec. `assets/segment-plan-template.md`, `assets/worker-brief-template.md`: filled at steps 5 and 7. `assets/project_template/`: the helper kit. `assets/examples/agentic-rag/`: a complete worked animation. `assets/backgrounds/bg.png`, `assets/fonts/`: the GL template and Montserrat.
- `player/`: the page (scene-animator's player). Pulse changes: with `window.__VOICE__` it plays and exports the built-in Edge voice, hides every other voice option and makes the words read-only; without it (a `--no-voice` build) it behaves as scene-animator's page, with Edge as the default free engine.
- `scripts/build_scenes.py` (yaml to script, voice, video script, provenance, HTML), `scripts/edge_voice.py` (the built-in voice), `scripts/check_animate.py` (narration, subtitle and build checks), `scripts/check_script.py` (subtitle checker), `scripts/build_preview.py` (bundler), `scripts/verify.py` (overlap, bounds, sheets, frames), `scripts/render_mp4.py` (headless silent render), `scripts/edge_tts_helper.py`, `scripts/narrationrules.py` and `scripts/textrules.py` (shared with pulse-module; keep in step).
- `scene-animator/pipelines/generate_scene_video.py` (repository): headless narrated MP4 + SRT.
