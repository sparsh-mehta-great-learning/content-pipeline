# Scene design: from a planned scene to an animation

The segment plan holds one entry per scene: its kind (`scene-kinds.md`), the one visual idea it shows, the labels on screen, and the passages the narration draws on. In the animated pipeline every scene is one entry in `scenes/script.json` and one `SCENES.<id>` in `scenes/scenes.js`. The narration, split into subtitle lines (`cues`), is the voice and the subtitles. Read this after `scene-kinds.md` and before `animation-patterns.md`.

## What the player draws and what the worker draws

The player draws only the background, the title, the tagline and the subtitles. Everything else is drawn in `scenes.js`: the objects, the labels, a takeaway tile or quote when the scene has one, and the MONITOR caption (required whenever a source on the scene has `monitor: true`; grey, 22 to 24 px, at the bottom of `GL.AREA`, visible for the whole scene, starting with the word `MONITOR:`). `check_animate.py` cannot see any of it; the contact sheets can.

The full `GL.AREA` (x 84 to 1836, y 190 to 1020) is available: the animated videos have no avatar. A reader with the sound off follows a scene from its title, tagline, labels and subtitles.

## One idea, built across about a minute

A content scene carries about 60 to 70 seconds of narration (about 170 to 190 words, never padded; over 90 seconds, split it), 8 to 14 subtitle lines, and one idea. Build it in **one to three phases**, one per step of the idea (the setup, the mechanism, the consequence), and let each phase own a block of lines:

1. Write the `cues` first. Each line gets a `beat`: what appears, moves, lights up or changes on that line. A line that adds nothing new still gets a beat ("the bot stays lit; the dotted path glows").
2. Group consecutive lines into phases by the narration's own steps.
3. Between phases, fade the whole previous phase out (`1 - h.seg(firstLineOfNextPhase, 0, 0.5)`) before the next fades in (`h.seg(firstLine, 0.55, 0.7)`). Elements enter over 0.5 to 0.7 s, not 0.3: quick pops read as rushed. Exits and swap-outs may be faster (0.25 to 0.4 s). Never two phases on screen at once; never a ghost behind new text (`animation-patterns.md`, rule 7).
4. Within a phase, one new element or one state change per line, anchored with `h.seg(lineIndex, offset, duration)`. A label that names a thing appears when the word is spoken (roughly the words before it / 2.4 s).
5. Keep one persistent anchor where the narration keeps one (the running example's object): it moves to a corner when a phase needs the room and comes back.

A later phase is invisible before its first line, not only faded out after its last: gate its opacity with `h.seg(firstLine, ...)`. In the contact sheets (`verify.py sheets`, the agent's `make_sheets` action) and in `verify.py at` (manual use outside the pipeline), line numbers in frame names are 1-based; `h.seg` line indexes are 0-based.

## Keep the screen light

A frame is read in the time a subtitle line is spoken.
- At most about six labelled objects at once. When a phase needs more, it is two phases or two scenes.
- Labels of one to four words. At most one sentence besides the subtitle, never a paragraph.
- One element enters per line; give the eye a line with no new element after a busy one (a highlight or a state change on what is there).
- Prefer one large picture that builds to many small cards; leave at least a fifth of `GL.AREA` empty.
- Objects act: a document moves, a bot reaches for a server, a marker travels the path. Text appearing is the last resort, not the default.
- No decorative rows of tiny icons or dots (thirty-one dots for "31 actions"): a counter or one bar says it.

## No stale text

Every piece of text on screen is current: it belongs to what the voice is saying now, or to the picture the scene is building, and it says it in the narration's words.

- Text appears on the line that says it, never earlier, and nothing appears that the narration never says (`check_animate.py` warns on a label none of whose words the scene's narration speaks).
- When the narration moves on, the text it has finished with either stays as part of the picture being built (the framework's earlier parts, dimmed) or leaves. Dim what the voice has finished with; fade out what no longer belongs to the picture. Nothing sits on screen unexplained while the voice talks about something else.
- A phase change clears the screen (above); nothing from the previous phase stays behind except the storyline's anchor object.
- No template or placeholder text ever reaches a video: no `{braces}`, "TODO", "TBD", "lorem ipsum", "Placeholder label" (the helper kit's example label) or a stub scene showing only its title. `check_animate.py` fails on them.
- A label names the thing the same way the voice does. If the voice says "regional edit", the label says "Regional edit", not "Masked inpainting".
- Clear before clever: a learner should know what every object on screen is within the line that shows it. If a picture needs explaining, the narration explains it on that line, or the picture is simpler.

## Kind to animation

Starting shapes; the `beat`s decide the details. Positions are the engine's tested ones (`animation-patterns.md`, section 2).

| Kind | Scene shape |
|---|---|
| `cover` | The module label as a small pill and the segment title as a large navy label. The cold-open told as a short sequence of objects: the person or the routine, the things in it, the question the segment answers, one per line. |
| `agenda` | Three to five numbered chips down the left, each item's few words beside its chip, one per line or pair of lines. Items already spoken stay. The definitions item shows its terms as pills that appear one by one. No conclusions: the agenda promises, it does not preview. |
| `list` | Up to six short lines, one per voice line, numbered chips down the left; spoken ones stay. |
| `definition` | The example object first, working. Then the term as a large label on the line that names it, and a short definition label under it. One term per scene, or a framing term drawn as a ring with up to three small terms inside it, each with its own example object (`scene-kinds.md`). |
| `comparison` | Two cards at centres about 520 and 1400. Build the left through its lines, then the right; on the comparing line both light and a thin line joins them. Up to five short rows inside the cards when the contrast has dimensions, one row per line. |
| `process` | Objects in a row or a loop, the dotted path drawn on the line that reaches it, a marker travelling when the narration follows one thing through; `loop_back` is a path that returns and a marker that circles once. A step counter when the steps are numbered. |
| `number` | The figure counts up (`Math.round(value * p)`) on the line that says it, the label fades in beneath it; a bar or ring when it is a share; a second figure on the same scale only when the narration compares. |
| `excerpt` | A panel with five to fifteen lines; one callout per line group fades in as the voice reaches it, the earlier ones dimming. Nothing outside the panel but the callout. |
| `summary` | The points build one per line or pair of lines as the narration restates them, each as a short label on a tile, in the order taught; then all stay lit for the closing tip and the hand-off. Reuse the segment's persistent anchor as a small element beside the list. Nothing new on screen. |
| `close` | Three columns at centres 340 / 960 / 1580, one per reader, each built on the line that addresses that reader. |
| `landing` | The landing sentence builds clause by clause across its lines, then holds; in the final segment it is the last thing on screen. |

## Lines and beats in the spec

The narration stays one paragraph per slide and stays the source of truth: provenance is checked against it. The `cues` block says where it breaks into subtitle lines and what moves on each:

```yaml
    narration: >
      Signing in is where most of us expect an agent to go wrong, so the order it tries things in matters. ...
    cues:
      - text: "Signing in is where most of us expect an agent to go wrong,"
        beat: "A Bot faces a closed padlock card labelled Sign in"
      - text: "so the order it tries things in matters."
        beat: "Four empty rungs of a ladder fade in to the right of the padlock"
```

- `python backend/engine/build_scenes.py segment{M} --suggest` (the agent's `suggest_cues` action) prints a `cues` block per slide, split automatically at sentence ends, then semicolons, commas and conjunctions, every line 70 characters or fewer. Paste it under each slide's narration and write the beats. Move a break when a line splits a name or a number from its noun.
- The cue texts joined with single spaces must equal the narration. To change the words, change the narration and the cue together; the builder refuses a mismatch and shows the first difference.
- `dur` on a cue is optional: the floor (words / 2.4 + 0.3 s) is computed. Set it only when a visual needs longer than the line takes to say. With a voice, the voice sets every line's length anyway.
- A line ending in a comma is fine: the free voices speak it as part of the sentence. Keep the split where a speaker would breathe.

## Title and tagline

- Scene title: the heading, about 40 characters.
- `tagline`: one grey line under the title, 65 characters or fewer, reusing the narration's key words. Every scene needs one, the `landing` included; `check_script.py` fails a scene without one.

## Motif and pronunciation

- `motif` (top level, optional): the one word the segment is built around. When set, the subtitle checker requires it in the first scene and in the last scene's lines. Without one, the checker warns, and the worker justifies the missing motif in its report.
- `pronounce` (top level, optional): a map from the written form to the spoken form, for every name the voice notes say is read differently: `{SpaceXSI: "Space X S I", 1Password: "one password", GitHub: "git hub"}`. The page applies it to every voice (Edge, the default; Kokoro; OpenAI) and `backend/engine/generate_scene_video.py` applies it too; the subtitle keeps the written form. Edge reads no instructions, so the map is the only way to fix a name: every respelling in `voice_notes` belongs in it. Spell the spoken form the way Edge reads plain English (`toe mah so ner ven ya`), and listen to it once.
