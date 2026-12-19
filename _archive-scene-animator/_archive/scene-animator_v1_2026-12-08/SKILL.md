---
name: scene-animator
description: Turn a description of scenes (objects, how they move, what they do) into an editable animated preview on the Great Learning PPT template, delivered as ONE self-contained preview.html that opens in the browser. The script (titles, taglines, one-line subtitles) is written to the design principles in references/script-design-principles.md and to the team writing style guide in references/WRITING.md, and checked with scripts/check_script.py (length, timing, connector variety, writing style and LOGIC FLOW: an answer such as "Yes:" must follow a question that was asked) inside a review loop that repeats until the script is clean. In the page the user edits titles, subtitles and per-line animation speed, then hears the animation LIVE with the voice (each line is spoken once; editing a line re-speaks only that line; no render until the end), and then either exports the video with a FREE voice-over (no API key, no account: Kokoro-82M speaking inside the page, or Microsoft Edge neural voices through a small local helper), or with an OpenAI voice-over (they paste their API key and base URL into the page; one API call per scene), each giving an MP4 with the voice embedded, or exports the silent MP4, plus a separate .srt (subtitles are never burned into the video). Use for infotainment-style explainer animations on the GL template. Includes verification scripts (frames, overlap/bounds, voice-over panel test) and a troubleshooting table.
---

# Scene Animator (chat version)

Everything runs in the browser from one file. You (Claude) write the script and the scenes; the user edits and exports.

## Workflow

1. **Input**: the user describes the topic and the scenes: which objects, how they move, what they do. You need the
   audience, one running example **and the region** (currency, units, spelling, names, local rules and paperwork).
   Ask only for what is truly missing, in ONE question (tappable options where the tool exists). **Never assume a
   region**: if the user's spelling or examples show it, say what you inferred instead of asking. A video written for
   the wrong region (rupees and lakh for an American audience) has to be redone from the script down.
   See `references/animation-patterns.md` section 1.
2. **Write the script first, to the design principles and the writing style guide.** Read
   `references/script-design-principles.md` **and `references/WRITING.md`** before writing a single line, and follow
   both: one idea per line, one visual beat per line, connectors between scenes (varied, see *Subtitle writing rules*),
   one motif word, the same example throughout, lines of 70 characters or fewer, and the style guide's punctuation and
   voice rules for every title, tagline, subtitle line and on-screen label. Write `project/script.json` (start from
   `assets/project_template/`), with for every cue `id`, `text`, `dur` and `beat`, and a top-level `motif`.
   Compute every number the story relies on in Python first (the twist must really work). Then run
   `python scripts/check_script.py project --review` and fix every ERROR and WARN (it covers length, timing, connector variety and the
   mechanical writing style rules and the logic flow of answers and questions); then run the **script review loop**
   below until a round comes back clean. Show the user the script with its beat list and the one-line review log.
3. **Build the animation**: write `project/scenes.js` (API below). Start from the helper kit in
   `assets/project_template/scenes.js` and read `references/animation-patterns.md` first (layout limits, motion rules). Each `beat` in the script is anchored to its line with
   `h.seg(lineIndex, ...)`. On-screen labels reuse the narration's own key words.
4. **Bundle**: `python scripts/build_preview.py project --out preview.html`. This inlines the player, voice-over code,
   scenes, script and template background.
4b. **Verify** (needs `pip install playwright pillow` and `playwright install chromium`):
   * `python scripts/verify.py check preview.html project/script.json` must print "no overlaps, nothing outside
     GL.AREA, no scene errors" (it samples the whole video every 0.1 s);
   * `python scripts/verify.py sheets preview.html project/script.json frames/` then LOOK at every sheet;
   * `python scripts/verify.py at preview.html project/script.json out.png scene:line:offset ...` for mid-motion frames
     of anything that slides, swaps or cross-fades;
   * `python scripts/test_voiceover_panel.py preview.html` must print ALL PASSED;
   * `python scripts/test_voiceover_export.py project --scene <one scene>` runs the REAL voice-over export with a fake voice
     (no key, ~1.5 min) and must print ALL PASSED: one MP4 with video AND audio, a big download button on the page;
   * `python scripts/test_mux.py` (when `player/mp4.js` or the audio code changed) must print ALL PASSED.
5. **Hand over `preview.html`** with `present_files` (never publish it as an Artifact: a hosted page blocks calls to
   other websites and downloads). Always include the **Hand-over message** below.
6. **User edits in the page**: titles, tagline, subtitle lines (click on the stage or use the side panel), per-line /
   per-scene animation speed, optional per-line length in seconds. Edits autosave in that browser. With the **live voice preview**
   (see below) the user hears the animation with the voice before any render, and an edited line is spoken again on its own.
7. **User exports**, from the side panel:
   - **Download video with free voiceover** (no key, no account; see *Free voice-over* below): choose Kokoro (default, speaks in
     the tab) or Edge (Microsoft voices through a small local helper), pick a voice and speed, optionally **Try this voice**, then
     one click speaks every line, renders 1080p / 60 fps and shows the same blue download button, File check and `.srt` as below.
   - **Download video with voiceover** (OpenAI): the user pastes their OpenAI API key (base URL is prefilled with
     `https://api.openai.com/v1`), the button enables, and one click makes the voice, renders 1080p / 60 fps and
     downloads an MP4 with the voice embedded (see *Voice-over* below). When it finishes the page shows a **big blue
     "Download video with voice-over" button first**, a one-line *File check* ("video track H.264 ... + audio track AAC ... in the
     same file"), a preview player, and then the `.srt` and the voice-only `.wav` as secondary links. The MP4 is also saved
     automatically, but never rely on that alone.
   - **Export MP4 (no voice)**: the silent video, as before. **Download SRT**: subtitles at the estimated timings.
   - **Save script.json** saves their edits: ask them to send it back if you must change the animation, then copy it
     over `project/script.json` and rebuild.

## Subtitle writing rules

The subtitle lines are also the spoken text and the `.srt`, so they follow two rule sets. `scripts/check_script.py` enforces
what a machine can check; the rest is a read-through.

**1. Connectors between scenes: vary them.** Each scene after the first opens by answering the previous scene's last line
(principles, rule 10). Repeating one opener reads as a tic.
- `Yes:` answers a **yes/no question** and nothing else. Use it only when the previous scene ends on one (`Can...?`,
  `Does...?`, `Is...?`), and at most twice in a video. After anything else (a statement, a what/why/how question) it is
  an ERROR, in any line, because the answer has no question to answer.
- No other connector opens more than two scenes, and no two consecutive scenes open the same way.
- Rotate through: `Now`, `Next,`, `First,`, `Then`, `In practice,`, `Finally,`, `So`, `But`, `That is why`. Pick the one that
  fits the logic: `But` for a complication, `Then` for a consequence, `Next,` for a sequence, `In practice,` when moving
  from idea to use.
- Branch labels inside a scene (`Yes:` / `No:` on the two arms of a decision diamond) are part of the content, not
  connectors, and are exempt.
- The same variety applies to the closing questions: do not end every scene with `So ...?` or `But ...?`.

**2. Writing style (`references/WRITING.md`, read it in full).** The rules that apply to a script, with the check that
catches them:
- No em dashes; no en dashes; a hyphen only inside a compound word (`pick-one`), never as a dash. *(ERROR)*
- No contrastive constructions: `not X, but Y`, `isn't X, it's Y`, `not just X`. State what the thing is. *(ERROR; `, not Y`
  is a WARN)*
- No evaluative filler: impressive, powerful, robust, seamless, cutting-edge, transformative, exciting, innovative. Use
  concrete, factual wording. *(ERROR; similar words are a WARN)*
- Active voice. *(WARN on likely passives; the check cannot tell an adjective such as `is known` from a passive, so read each
  hit.)*
- No throat-clearing or rhetorical set-ups, no framing of the reader's input, short declarative sentences, no repetition in
  different words. *(partly WARN; the rest is your read-through)*
- Use the writing guide for on-screen labels, titles and taglines too; `check_script.py` scans `scenes.js` strings for
  dashes and evaluative filler.

## Script review loop (run it every time, before building)

A script can pass every mechanical rule and still make no sense: a scene that opens `Yes:` when the scene before it asked
nothing, an answer to a what-question that says `No`, a number used before it is introduced. The checker catches the
patterns it can see; **you** catch the rest. Do both, and repeat until a whole round finds nothing.

**One round**
1. `python scripts/check_script.py project --review`. It prints every ERROR and WARN, then the **flow sheet**: each scene
   boundary as a closing line / opening line pair, and every question with the line that follows it.
2. Fix every ERROR and every WARN you cannot justify (write the justification down).
3. Read the flow sheet pair by pair and answer the eight read-through questions it prints (does each opener answer or
   follow from the closing line; is every Yes / No an answer to a real yes/no question; does every question get one
   answer; is anything used before it is introduced; do So / That is why / Then / But fit; do the numbers add up; do lists
   keep their count and order; do titles and taglines still match). A finding is `scene X, line Y: problem, fix`.
4. Apply the fixes to `script.json` (and `make_script.py` if there is one). A fix changes **meaning**, not only the connector:
   either make the closing line a yes/no question and keep `Yes:`, or rewrite the opener as a statement (`Now`, `So`,
   `Then`, `But`...) that really does answer or follow the closing line. After a fix, recheck the `beat`, the on-screen
   labels in `scenes.js`, the tagline and any number that the changed line carried.
5. Run step 1 again. A fix can create a new problem (a new opener repeats another; a rewritten question is now a what-question).

**Stop** when one round has zero ERRORs, zero unjustified WARNs and no read-through findings. **Give up after 5 rounds**:
show the user what is left and ask. Never stop by deleting the connector or the question just to silence the check.

**Show the user a review log** (three lines is enough), for example: `Round 1: scene 4 opened "Yes:" after a what-question;
rewrote the closing line as a yes/no question. Round 2: clean.` The user sees that the loop ran and what it changed.

What the checker enforces (`LOGIC` in its output):
- ERROR: a line that answers `Yes`, `No`, `Correct`, `Exactly`... when the line before it is not a question, or is a
  what/why/how question. This applies to **every line**, not only scene openers. (`No loop means no check.` is a sentence, not an
  answer, and is not flagged.) The video opening with a connector or an answer.
- WARN: `Yes`/`No` after a question that offers alternatives; `Because` after anything but a why-question; two questions in a
  row; the video ending on a question; a bare pronoun opening the video; `Finally,` far from the end; `Second` without `First`.
- It cannot judge meaning. That is the read-through, and that is why the loop has a human-style step in it.

## Fixed design system

- **Background**: GL template (`assets/backgrounds/bg.png`, title text removed; source `assets/Template.pptx`).
- **Canvas** 1920x1080. **Content area** (all objects stay inside): x 84-1836, y 190-1020 (`GL.AREA`): below the title block, above the copyright line.
- **Title block**: static per scene (`title`, `tagline` in script.json). Title Montserrat bold 60px navy `#0E39A9`; tagline smaller grey `#7A8499`. Never animated.
- **Colours** (`GL.C`): navy `#0E39A9`, blue `#1974D2`, black, tints, `#222222` text. **Red/green/yellow only where they carry meaning** (stop / success / warning, via `h.badge`). No orange or decorative colour.
- **Fonts**: Montserrat for everything on screen; subtitles are Nunito (preview + SRT only). Montserrat 500/600/700 is **embedded** in `preview.html` (`assets/fonts/`, SIL Open Font License), so preview and MP4 export work offline and behind firewalls. Do not remove `assets/fonts/`.
- **Style**: infotainment: flat, rounded, soft shadow, one idea per scene, short labels under objects, dotted paths for travel.
- **Pace**: calm. Moves 1-2 s; each idea gets a beat to land. Users can tune per line.
- **Subtitles**: ONE line, max ~70 characters, never in the video.

## Timing model

- 0.5 s pause before the first line and after the last line of every scene; 0.3 s between lines. Length of a line = `dur` if set, else estimated from word count.
- Scene length = last line end + 0.5 s. **Animation holds its final state until the scene ends** (`h.seg` clamps).
- `dur` follows the principles (rule 13): the longer of words / 2.4 + 0.3 s and the time the visual needs. **With a voice-over, the voice decides**: every line lasts exactly as long as its own voice clip (the page overrides `dur` for that export only, never in the saved script), so picture and voice cannot drift.
- Anchor every action to a subtitle line: `h.seg(lineIndex, offsetSeconds, durationSeconds, ease)` returns progress 0..1. Offsets/durations are nominal; the line's speed setting scales them (animation only).

## scenes.js API

```js
SCENES.<sceneId> = {
  build(h)  { /* create elements at their FINAL position; return state */ },
  update(h, state) { /* pure function of time: set every animated property each call */ }
};
```
`h` (see `player/lib.js`): `h.C`, `h.AREA`, `h.seg`, `h.cue(i)`, `h.breathe`, `h.set(el,{x,y,s,r,o})` (offset from built position), `h.el`, `h.group`, `h.along(path,p)`, `h.draw(path,p)`, and the kit `label card circle dotted line arrow doc person bot server badge`.
Rules: never overlap two texts or objects at the same position while they cross-fade: fade the old one fully out, then fade the new one in (sequential, e.g. out over 0.25 s, in starting right after). Every animated element must be `h.set` on every `update` call (anything not set stays visible from the start).
Rules: no state between `update` calls; no `Date.now`/`requestAnimationFrame`/CSS animations/`setTimeout`; scene ids in script.json must match `SCENES.<id>`. Use `h.seg(-1, ...)` only for ambient motion that should not wait for a subtitle.

## script.json

```json
{ "title": "...", "motif": "loop", "scenes": [ { "id": "sceneId", "title": "...", "tagline": "...", "bg": "bg.png", "speed": 1,
   "cues": [ { "id": "c1", "text": "One line", "dur": 3.2, "beat": "what appears or moves on this line", "speed": 1 } ] } ] }
```
`motif` and `beat` are for the script checker and for you (the player ignores them). `speed` is optional; `dur` is
required by the principles (it is the floor for the silent video; a voice-over replaces it with the real voice length).

## Voice-over (in the page, `player/voiceover.js`)

This is the Colab notebook "HTML to narrated video" ported to run inside `preview.html`. A double-clicked HTML file
cannot run Python, so the same steps run in JavaScript, in the user's browser tab:

1. **One TTS call per scene.** `POST {base URL}/audio/speech` with model `gpt-4o-mini-tts`, voice `marin`, `wav` output;
   the scene's lines are sent as paragraphs, and the instructions (the notebook's narrator prompt) tell the voice to
   pause between them. Retries (up to 3 attempts, as in the notebook) only for network errors, 429 and 5xx, so a
   failed call is the only way a scene costs more than one call. A scene already voiced in the same tab is reused.
   Model, voice and instructions are editable under *Voice settings*; the Base URL is everything before `/audio/speech`
   (`https://api.openai.com/v1`; the page also accepts the full endpoint) and works with any OpenAI-compatible
   endpoint that allows browser requests (CORS).
2. **Split the scene into its lines.** One audio file has no line boundaries, so they are found from the pauses: the
   N-1 pauses that are longest and closest to where the text length says a boundary should be. Each line is then
   trimmed to its speech. Tested on 64 scenes of real (espeak) speech with known boundaries, not yet with OpenAI's
   own voices: exact on all 40 scenes with ordinary pauses (0.2-1.2 s on top of the voice's own padding) and on 8
   scenes with a 0.35 s pause inside every line; wrong when the pause between lines is about 0.15 s or less, which is
   then flagged. When the pauses between lines are not clearly longer than pauses inside lines, the page prints a
   warning for that scene (15 of 15 bad splits were flagged; 1 of 49 good ones was flagged by mistake). Remedy:
   shorten or merge the lines of that scene, or edit the voice instructions, and run again.
3. **Loudness**: each scene to -16 LUFS (BS.1770 measurement, checked against ffmpeg) with a lookahead limiter holding
   peaks at -2 dBFS, the in-browser equivalent of the notebook's `loudnorm I=-16 TP=-1.5`. Nothing is stretched or compressed in time.
4. **Voice decides the timing**: each line's length = its clip length; the timeline is laid out again with those
   lengths, the clips are copied sample-exact to their start times, and the picture is rendered at those timings.
5. **Audio encode and mux**: AAC 192 kbps / 44.1 kHz where the browser can (Chrome and Edge on Windows and macOS),
   otherwise Opus in the MP4 (plays in Chrome, Edge, Firefox, VLC; e.g. Chrome on Linux), otherwise a silent MP4 plus
   `_voiceover.wav` (with the ffmpeg command that joins them printed in the log). Whatever the outcome, the page then shows the
   blue download button, the File check line and a preview. The MP4 muxer in `player/mp4.js` writes H.264 + AAC/Opus, interleaved in 1-second chunks.

The API key lives only in the password box: it is never written into `preview.html`, never saved (not even in
localStorage), and sent only to the base URL the user typed. Tell the user this if they ask, and tell them to keep the
tab open and in the foreground while it renders (browsers slow background tabs).

## Free voice-over (no API key), in the page: `player/voiceover.js`, `scripts/edge_tts_helper.py`

The panel's first block. No API key, no account, no paid service. Two engines, chosen in the page:

| Engine | What it is | Where it runs | Needs |
|---|---|---|---|
| `kokoro` (default) | open-source Kokoro-82M (Apache 2.0), 28 English voices (US and UK), through `kokoro-js` | **inside the browser tab** (WebAssembly, CPU) | internet access to `cdn.jsdelivr.net` and `huggingface.co` the first time (about 90 MB, 8-bit model; the browser keeps it); nothing is sent to a speech service |
| `edge` | Microsoft Edge neural voices through the free `edge-tts` package, many voices and languages | **a helper on the user's computer**: `python edge_tts_helper.py` (listens on `127.0.0.1:8765`) | `pip install edge-tts`; internet access to Microsoft's speech service; each line's text is sent there |

Why Edge needs a helper: Microsoft's service refuses connections from a web page (it wants a WebSocket header a page may not set;
the `edge-tts-universal` browser build documents that it works only inside the Microsoft Edge browser). So the page asks the helper
and the helper asks Microsoft through `edge-tts`. The helper script is embedded in `preview.html` (a download link in the panel), so
the single file is still all the user needs. Chrome, Edge and Firefox can all use it.

How it differs from the OpenAI voice:
- **One request per LINE**, not per scene, so every line boundary is exact and the pause-detection splitter (`splitLines`) is not used.
  The rest is identical: 44.1 kHz, each scene to -16 LUFS (one gain for the whole scene), the voice decides the timing, one track, mux.
- Speed (0.85x to 1.15x) goes to Kokoro as `speed` and to Edge as `rate` (`+10%`). A voice already spoken in this tab is reused.
- Failures say where to look and are not retried when retrying cannot help: a helper that is not running, a preview/sandbox.
- **Try this voice** speaks the first line of the current scene so the voice can be judged before a long render.
- **Pick the voice for the region** (Edge lists `en-IN`, `en-GB`, `en-AU`, `en-CA` voices; Kokoro has US and UK). Use **Check helper and list
  all voices** to see every Edge voice, grouped by language.

**Not verified in the build environment (no access to huggingface.co or Microsoft):** the real Kokoro model download and speech, and the real
Microsoft service. `test_free_voice.py` replaces both with stand-ins and tests everything around them for real (including the real helper
and MP3 decoding). If a user reports a problem with either engine, ask for the log text and the browser name and version first.

## Live preview with voice (no render until the end)

The animation is plain SVG driven by `scenes.js` as a function of time, so the page plays it live. The free-voice block has a
**Speak all lines** button; it speaks every line once (Edge through the helper, or Kokoro), keeps one clip per line, and **Play** then
runs the animation with those voices, line by line. The user never needs the slow render (and the mux) to judge pacing or wording.

- **The voice sets the timeline**, as in the export: a spoken line lasts as long as its clip, 0.3 s between lines. The written `dur`
  is only used for lines that have no voice yet. Edited lines that are re-spoken shift the later lines by exactly the change in length.
- **Editing one line**: the line is flagged `needs voice` at once; about 1.2 s after typing stops (when *Re-speak a line automatically*
  is ticked) only that line is spoken again. Every other line keeps its clip. Typing the old text back needs no engine call at all.
- **Per-line `voice` button** on each line: speaks it if needed, then plays just that line. With auto off, edits only flag the line.
- **Another voice, speed or engine** invalidates every clip (the timeline falls back to estimated lengths) until *Speak all lines* is pressed again.
- **Stop speaking** ends a run after the current line. Voices stay while the tab is open; after a reload they are spoken again.
- **Export afterwards speaks nothing new**: *Download video with free voiceover* reuses the lines already spoken (`VO` cache) and its line
  lengths equal the preview's. (Preview clips are levelled to -16 LUFS per line, the export per scene, so a scene's lines can differ by a
  decibel or two between the two.)
- Playback uses Web Audio (`syncLive` in `player.js`): the clip of the line the timeline is in starts at the right offset, restarts after a
  seek, stops on pause or mute. The speed menu also speeds the voice (pitch follows). OpenAI voices are not part of the live preview
  (they speak a whole scene per call); they stay an export option.
- With **Edge** the helper must keep running while the user edits.

## Before handing over

- The **script review loop** has run until a round was clean, and you have the review log to show. `python scripts/check_script.py project --review` reports no ERROR (and no WARN you cannot justify), which includes the logic-flow check (no answer without its question), the connector
  variety check (at most two `Yes:` openers, each after a yes/no question; no connector opening more than two scenes) and the
  writing style check.
- You have read every subtitle against `references/WRITING.md` once: active voice, no contrast constructions, no filler.
- Every scene: title + tagline + 1+ one-line cues; nothing important outside `GL.AREA`; every motion anchored with `h.seg`; colours only from `GL.C`.
- Tell the user: needs Chrome or Edge; export takes a few minutes for 60 fps (the font is embedded; only the voice-over needs internet, for the API call). For a voice-over they have two routes: the free one (Kokoro needs nothing; Edge needs the helper) or an OpenAI API key with access to the speech model. Chrome or Edge on Windows or macOS gives the standard AAC audio.
- Steps 4b all pass (including `python scripts/test_check_script.py`, `python scripts/test_live_voice.py project --no-export` when the player changed, and `python scripts/test_free_voice.py project --no-export` when the voice code changed), and you have looked at the sheets (the machine check cannot judge whether it looks good).
- The example's numbers, names and spelling match the audience's region.

## Hand-over message (always include these points)

1. **Download the file and open it on its own**: use the download option on the file card, then double-click it so it
   opens in Chrome or Edge, with an address bar that starts with `file:///`. **Do not use the preview inside the chat**:
   a preview is a sandbox that blocks calls to other websites, so the voice-over call to OpenAI cannot work there
   ("could not reach ... this page is running inside a preview or sandbox"). The page shows a yellow warning when it
   detects this.
2. **Free voice-over (no key)**: under *Voiceover (free, no API key)* pick Kokoro (default; the first run downloads about 90 MB, then it
   is kept) or Edge. Edge needs a helper: `pip install edge-tts`, download `edge_tts_helper.py` from the link in that block, run
   `python edge_tts_helper.py`, leave it open, then press *Check helper and list all voices*. Use *Try this voice* before rendering.
   Say that Edge sends each line's text to Microsoft, and that Kokoro keeps it on the computer.
   **Tell them the working loop**: *Speak all lines*, press Play and watch with the voice, edit any line (only that line is spoken again),
   and only when it is right press *Download video with free voiceover* (it speaks nothing new).
2b. OpenAI voice-over: paste the OpenAI API key; Base URL stays `https://api.openai.com/v1` (the page also accepts the full
   `.../audio/speech` endpoint; a company gateway goes here). One API call per scene.
3. No key and no helper, or the calls are blocked: **Export MP4 (no voice)** and **Download SRT** need no network; a voice can be added later.
4. Needs Chrome or Edge; a 60 fps export takes roughly 2 s of wall time per second of video; keep the tab in the foreground.
5. **What they get**: ONE `.mp4` with picture and voice inside (the `.wav` is only the voice track, the `.srt` only subtitles).
   It is saved automatically and is always offered as the blue button on the page; if nothing appeared in Downloads, check the
   browser's download list (Ctrl+J) and the "downloads blocked" icon in the address bar, then use the blue button.
6. Audio codec: Chrome/Edge on Windows or macOS write AAC (plays everywhere). A browser without an AAC encoder (e.g. Chrome on
   Linux) writes Opus, which plays in Chrome, Edge, Firefox and VLC but not in QuickTime, Windows Movies & TV or PowerPoint.

## Troubleshooting (symptom, cause, fix)

| Symptom (as the user reports it) | Cause | Fix |
|---|---|---|
| `could not reach .../audio/speech: this page is running inside a preview or sandbox ...` (browser says `Failed to fetch`, sometimes as a plain `Error`) | the file was opened from the chat preview / an iframe; outside network calls are blocked there | download it and open it directly (hand-over message, point 1). The yellow banner at the top of the voice-over panel appears before any attempt; the call is not retried |
| `could not reach ...: no answer came back, so something between this computer and the server is blocking it` (`TypeError: Failed to fetch`) on a file opened directly | company network, VPN, firewall or SSL inspection, an ad/privacy extension, or a wrong Base URL | private window with extensions off; another network (phone hotspot); company gateway address in Base URL; meanwhile export silent MP4 + SRT |
| the log shows `/audio/speech/audio/speech` | the user pasted the full endpoint as Base URL; older players appended the path again | fixed: `speechUrl()` accepts `.../v1`, `.../v1/`, the full endpoint and the bare host. Set Base URL back to `https://api.openai.com/v1` |
| "Download video with voiceover" is greyed out | key or Base URL failed validation (older players gave no reason; a key copied with a trailing line break, zero-width character or a `Bearer ` prefix looks fine but is not) | fixed: the key is cleaned automatically and the reason is written under the button (`#voMsg`) and in its tooltip; an illegal character is named with its code |
| `HTTP 401` | key wrong, revoked or from another organization | create/copy a new key |
| `HTTP 403` | the key or organization has no access to the speech model, or the region is not supported | check model access (Voice settings > Model) or use a gateway |
| `HTTP 404` | wrong path for a gateway | the Base URL must end where `/audio/speech` can be appended |
| `HTTP 429` | rate or billing limit (retried up to 3 times) | wait, check billing, run again (voiced scenes in the same tab are reused) |
| "it gives only audio, not the video" | on older players the MP4 reached the user only through an automatic download; the page showed just the `.srt` and `.wav` links, so a blocked or unnoticed download looked like "audio only" (the file itself was fine: H.264 + audio in one MP4) | fixed: blue **Download video** button first, File check line, preview player, `.wav` labelled "not the video". If still reported: ask for the log (it contains the File check line and the codec) |
| the video plays but has no sound (or only sound) in QuickTime / Windows Movies & TV / PowerPoint | the audio is Opus (browser had no AAC encoder); those players do not decode Opus in MP4 | export from Chrome/Edge on Windows or macOS (AAC), or re-encode: `ffmpeg -i in.mp4 -c:v copy -c:a aac out.mp4` |
| "This browser cannot encode audio ... Join them with ffmpeg" | neither AAC nor Opus encoder available | run the ffmpeg command printed in the log (picture + `.wav`), or use Chrome/Edge |
| warning that a scene's lines could not be split | pauses between lines are not clearly longer than pauses inside lines | shorten or merge that scene's lines, or edit the voice instructions |
| `could not load the Kokoro voice (...)` | no access to `cdn.jsdelivr.net` or `huggingface.co` (company network, VPN, firewall, privacy extension), or a preview/sandbox | open the downloaded file directly; private window; another network; or use the Edge engine or an API key |
| `could not reach the Edge voice helper at http://127.0.0.1:8765` | the helper is not running, another port is used, a preview blocks calls to the computer, or the browser is asking permission to connect to local devices | run `python edge_tts_helper.py` and keep it open; match the *Helper address*; allow the browser's local-network prompt |
| `the Edge voice helper answered HTTP 502 ... did not answer` | the helper cannot reach Microsoft's speech service (no internet, proxy) or the service rejected the request | check internet access; try again later; use Kokoro |
| `the Edge voice helper answered HTTP 400` | a voice name or speed the helper refuses | pick a voice from the list; speed between 0.85x and 1.15x |
| a line stays `needs voice` after editing | *Re-speak a line automatically* is off, or the last run stopped with an error (see the red line in the panel) | press the line's `voice` button or *Speak all lines* |
| the preview is silent | Sound is off, or no line has a voice yet (flags say `needs voice`), or the browser has not been given a click yet | press *Speak all lines*, turn *Sound on*, press Play |
| Kokoro is slow | it runs on the CPU in one thread (a file opened directly cannot use more) | keep the tab in the foreground; the second run reuses every line already spoken in the tab |
| `frame N render failed ...` | the exporter could not rasterise a frame | see the next section |
| text overlaps, or something leaves the content area | a scene bug | `verify.py check` names the scene and the time; see `references/animation-patterns.md` section 3 |
| the finished video feels foreign to the audience | region was assumed | redo names, money, rules, paperwork and numbers together (patterns, section 1) |

## If the user's MP4 export fails

The page now reports `frame N render failed (reason; svg size)`. Ask for that line plus browser name and version. Meanwhile render the video yourself: `python scripts/render_mp4.py preview.html --out out/` (needs `pip install playwright` and its Chromium; it runs the same in-page exporter, takes ~8 min for ~110 s of video, so run it detached, e.g. `setsid nohup python scripts/render_mp4.py preview.html --out out > render.log 2>&1 &`, and poll `render.log`). It writes the `.mp4` and the `.srt` into `out/`. This fallback is **silent** (no voice-over: that needs the user's API key in their own page). Remember such a render does not include edits the user made in their browser; for those, ask for their `script.json`.

## Hardening already in the player (do not undo)

- `lib.js` `h.el` skips `null`/`undefined` attributes (a `null` used to be written as the text "null", e.g. `filter="null"`).
- `player.js` export: uses the embedded font (`window.__FONT_CSS__`), strips XML-illegal characters from each frame, loads each frame as a blob image and falls back to a data URL, and reports the frame number and reason on failure.
- `build_preview.py` embeds `assets/fonts/montserrat-{500,600,700}.woff2`.
- `player.js` voice-over: `durOverride` (a Map set only inside `exportWithVoiceover`, cleared right after its try/catch, so a failure also resets it) is how the voice lengths reach `layout()`; never write voice lengths into the saved `script.json`. `encodeVideo` is shared by both exports.
- `voiceover.js` `splitLines` margin warning and `mp4.js` interleaved muxing are tested; keep the 1-call-per-scene rule (`sceneVoice` is the only network call).
- `player.js` `cleanKey()` strips whitespace, zero-width characters, a `Bearer ` prefix and wrapping quotes from the pasted key
  (also rewritten in the field itself); `voProblem()` names an illegal character and its code; `voCheck()` always writes the
  reason (or "Key looks valid (N characters)") to `#voMsg` and the button's tooltip, so the button is never silently grey.
- `player.js` `voInit()` shows `#voEmb` (yellow warning) when the page runs inside an iframe/sandbox, before any call.
- `voiceover.js` `speechUrl()` normalises the Base URL (exported as `window.__speechUrl` for the tests); errors from a blocked
  call say where the block most likely is and carry `fatal` when sandboxed (not retried). `sceneVoice` remains the only network call.
- When you touch the voice-over panel, `scripts/test_voiceover_panel.py` must stay green (it fails 15 checks on the original player).
- `player.js` `exportWithVoiceover(mode)` serves both voices (`'openai'`, `'free'`); only step 1 (making the clips) differs. Do not fork it.
  Free clips come from `VO.freeSceneVoice` (one request per line; `freeEngines.kokoro.synth` / `.edge.synth` are the only network or model calls, which
  is what the tests replace). Kokoro is pinned to `kokoro-js@1.2.1` and the `onnx-community/Kokoro-82M-v1.0-ONNX` q8 model on purpose.
- `edge_tts_helper.py` binds to 127.0.0.1 only, validates voice, rate and text length before anything reaches Microsoft, and is embedded in the
  page by `build_preview.py` (`window.__EDGE_HELPER__`).

- `player.js` `showResult()` renders the export result on the page (big download button first, File check, preview, secondary links);
  only the main video is saved automatically (a second automatic download is often blocked by the browser). `MP4.inspect()`
  (in `mp4.js`) reads the finished file back and reports its tracks, so "video + audio in one file" is verified, not assumed.
- The AAC mux path cannot run in Chromium on Linux; `scripts/test_mux.py` covers it with real ffmpeg-made AAC and H.264.

## Tools in `scripts/`

| Script | Use |
|---|---|
| `check_script.py` | (`--review` prints the flow sheet) the script against the design principles and `references/WRITING.md`: length, timing, logic flow (answers need questions), connector variety, dashes, contrastive constructions, evaluative filler, likely passives, symbols in spoken lines; also scans `scenes.js` on-screen strings |
| `build_preview.py` | bundles a project into one `preview.html` |
| `verify.py check / sheets / at` | whole-video overlap and bounds check; contact sheets to look at; single moments |
| `test_check_script.py` | regression test of the logic-flow checks (answer without a question, determiner "No", openers, ordinals); no browser |
| `test_live_voice.py` | the live preview: speak line by line, Web Audio start offsets (recorded), edit one line and only that line is re-spoken, undo, auto off, another voice, Stop, helper down, and an export that speaks nothing new with line lengths equal to the preview's |
| `test_free_voice.py` | the free voice-over end to end: panel, failures, Edge through the real helper (stand-in for Microsoft), cache, and the real export with a fake Kokoro; `--no-export` skips the 1.5-minute render |
| `edge_tts_helper.py` | the local helper for the Edge voices (`pip install edge-tts`); embedded in `preview.html` |
| `test_edge_helper.py` | the helper's HTTP behaviour (CORS, validation, errors) with a stand-in for Microsoft; no network |
| `test_voiceover_panel.py` | regression test of key cleaning, Base URL handling and the preview warning (no network) |
| `test_voiceover_export.py` | end-to-end voice-over export with a fake voice: one MP4 with video + audio, big download button, ffprobe checks (fails 4 checks on the original player) |
| `test_mux.py` | the MP4 muxer with real H.264 + AAC (the codec path Chrome/Edge on Windows and macOS use), decoded end to end |
| `render_mp4.py` | silent MP4 + SRT without the user's browser (fallback, and a real-exporter test on a one-scene copy) |
