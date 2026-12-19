# Scene design: from a planned slide to an animated scene

The segment plan and the spec are the same as the PPT pipeline: one entry per slide, a layout picked by its content trigger (`slide-elements.md`), narration, sources. In the animated pipeline every slide becomes one **scene** in `scenes/script.json` and one `SCENES.<id>` in `scenes/scenes.js`. The layout's fields are the scene's on-screen content; the narration, split into subtitle lines (`cues`), is the voice and the subtitles. Read this after `slide-elements.md` and before `animation-patterns.md`.

## What carries over, what changes

| Pulse rule | In the animated video |
|---|---|
| Slide text stands alone (writing.md, "Slide text") | On-screen labels are short and reuse the narration's own words; a sentence on screen is a complete sentence. A reader with the sound off still follows the scene from its title, tagline, labels and subtitles. |
| Narration never directs the eye | Unchanged. The animation follows the voice; the voice never says "on the left", "this card", "watch the arrow". |
| No icons or emoji | No emoji and no icon fonts. The kit's flat schematic shapes (`h.bot`, `h.person`, `h.server`, `h.doc`, the `icon*` helpers in the template) are diagram elements and are allowed, used the way a diagram uses a box: to stand for one actor, labelled with its name. |
| Template and palette | `GL.C` is the GL palette; the background is the GL template (`assets/backgrounds/bg.png`). Red, green and yellow only where they mean stop, success or warning (`h.badge`). |
| Avatar block | Not reserved: the animated videos have no avatar. The full `GL.AREA` (x 84 to 1836, y 190 to 1020) is available. |
| Previews | `scripts/verify.py sheets` replaces the slide PNGs. Look at every sheet. |
| Whisper alignment, "no digit in the first eight words" | Not needed. Every subtitle line is anchored to its own voice. |
| Takeaway band | The scene's last phase: the takeaway sentence appears as a tile on the line that speaks it. |
| `note` / MONITOR caption | A small grey caption (22 to 24 px) at the bottom of `GL.AREA` for the whole scene, so the flag stays visible in the video. |

## What the worker draws

The player draws only the title, the tagline, the background and the subtitles. Everything else from the slide is drawn in `scenes.js` by the worker: the layout's content, the `takeaway` (as a tile on the line that speaks it), and the `note` or MONITOR caption (grey, 22 to 24 px, at the bottom of `GL.AREA`, visible for the whole scene). `check_animate.py` cannot see either; the sheets can. The MONITOR caption starts with the word `MONITOR:`, the one place a label and a colon are allowed on screen.

A later phase must be invisible before its first line, not only faded out after its last: gate its opacity with `h.seg(firstLine, ...)` so nothing shows early. In `verify.py sheets` and `at`, line numbers in frame names are 1-based; `h.seg` line indexes are 0-based.

## A scene is long: build it in phases

A Pulse slide carries 60 to 150 seconds of narration, so a scene has 10 to 30 subtitle lines. One static picture for two minutes fails the scene-animator's "one visual beat per line" rule. Split each scene into **two to four phases** (a guide, not a cap: a long click or landing scene may need five or six; an `artifact` scene may instead build one diagram across all its lines, with its callouts cross-fading in a caption strip), one per idea in the narration, and let each phase own a block of lines:

1. Write the `cues` first. Each line gets a `beat`: what appears, moves, lights up or changes on that line. A line that adds nothing new still gets a beat ("the Vault card stays lit; the password field fills with dots").
2. Group consecutive lines into phases by the narration's ideas (the setup, each link of the mechanism, the consequence, the takeaway).
3. Between phases, fade the whole previous phase out (`1 - h.seg(firstLineOfNextPhase, 0, 0.5)`) before the next fades in (`h.seg(firstLine, 0.55, 0.7)`). Elements within a phase enter over 0.5 to 0.7 s, not 0.3: quick pops read as rushed. Never two phases on screen at once; never a ghost behind new text (animation-patterns.md, rule 7).
4. Within a phase, one new element or one state change per line, anchored with `h.seg(lineIndex, offset, duration)`. Offsets are seconds after the line starts: a label that names a thing appears when the word is spoken (roughly words before it / 2.4 s).
5. Keep a persistent anchor across phases where the narration keeps one (the "one computer" in a Grok Bot segment): it shrinks or moves to a corner when a phase needs the room, and comes back.

## Keep the screen light

A frame is read in the time a subtitle line is spoken, so it must not carry more than a viewer takes in at a glance:
- At most about six labelled elements on screen at once (a card with its title counts as one; a chip inside it counts). When a phase needs more, split it into two phases.
- At most one sentence on screen besides the subtitle (a takeaway tile, a quote, a caption), and never a paragraph: two lines of 30 px at most. Body text in cards is 26 px or larger, four lines at most.
- One element enters per line, never several at once; give the eye a line with no new element after a busy one (a highlight or a state change on what is there).
- Prefer one large diagram that builds over many small cards; leave at least a fifth of `GL.AREA` empty.
- No decorative rows of tiny icons or dots (31 dots for "31 actions"): a counter or one bar says it.

## Layout to animation

These are starting shapes; the `beat`s decide the details. Positions are the scene-animator's tested ones (animation-patterns.md, section 2).

| Layout | Scene shape |
|---|---|
| `cover` | The module label as a small pill, the segment title as a large navy label, the `subtitle` as the first phase's caption. Then the cold-open story told as a small sequence: the person or the routine, the objects in it, the question the segment answers, each on its line. |
| `bullets`, `numbered_list` | One item per phase or per line: numbered chips down the left (x about 370), the item's head as a pill, a one-line caption or a mini diagram on the right. Items already spoken stay, dimmed only if the new one would overlap. |
| `two_card` | Two panels, left and right (centres about 520 and 1400). Build the left one through its lines, then the right one; on the comparing line both are lit. |
| `three_column` | Three columns at centres 340 / 960 / 1580, cards 500 wide, one per phase or line. |
| `grid_2x2` | Four cards in a 2 by 2 grid, each popping on its own line; a `warn` cell gets `h.badge(..., 'warn')`. |
| `table` | Build the table row by row on the lines that speak each row; header first. Cells 26 to 30 px. Never a full table on its first line. |
| `stat_hero` | The number counts up (`Math.round(value * p)`) on the line that says it, then the caption fades in under it. A bar or ring that shows the share when the number is a share. |
| `two_number` | Two bars or two big numbers on one scale; the second is drawn after the first, on its own line (animation-patterns.md, section 4: compute bar lengths, one scale). |
| `pivotal_moment` | A date chip, then the statement as a tile, then the consequence: an arrow drawn into a second tile. |
| `timeline` | A rail drawn left to right (`h.draw`); each milestone's dot and label appear on the line that speaks it. Two tracks: two rails. |
| `flow` | Node pills in a row or a loop, each connector drawn on its line, a dot travelling along the path when the narration follows one item through; `loop_back` closes the loop and the dot circles once. |
| `artifact` | Rebuild the artifact as a schematic in SVG (a screen, a panel, a form) rather than an image; reveal the parts the callouts name, one per line. If the spec's image must appear as is, ask for it in the report; the player has no image helper. |
| `landing` | The landing sentence builds clause by clause across its lines, then holds; for the final segment, the module-close line is the last thing on screen. |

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

- `python <skill>/scripts/build_scenes.py segment{M} --suggest` prints a `cues` block per slide, split automatically at sentence ends, then semicolons, commas and conjunctions, every line 70 characters or fewer. Paste it under each slide's narration and write the beats. Move a break when a line splits a name or a number from its noun.
- The cue texts joined with single spaces must equal the narration. To change the words, change the narration and the cue together; the builder refuses a mismatch and shows the first difference.
- `dur` on a cue is optional: the floor (words / 2.4 + 0.3 s) is computed. Set it only when a visual needs longer than the line takes to say. With a voice, the voice sets every line's length anyway.
- A line ending in a comma is fine: the free voices speak it as part of the sentence. Keep the split where a speaker would breathe.

## Title and tagline

- Scene title: the slide title, unchanged.
- `tagline` (new, optional per slide): one grey line under the title, 65 characters or fewer, reusing the narration's key words. Without it the builder takes the slide's `subheader`, the cover's `subtitle` or the `takeaway` when one of them fits in 90 characters; otherwise the check fails with "no tagline". Every scene needs one.

## Motif and pronunciation

- `motif` (top level, optional): the one word the segment is built around. When set, the subtitle checker requires it in the first scene and in the last scene's lines.
- `pronounce` (top level, optional): a map from the written form to the spoken form, for every name the voice notes say is read differently: `{SpaceXSI: "Space X S I", 1Password: "one password", GitHub: "git hub"}`. The page applies it to every voice (Edge, the default; Kokoro; OpenAI) and `scene-animator/pipelines/generate_scene_video.py` applies it too; the subtitle keeps the written form. Edge reads no instructions, so the map is the only way to fix a name: every respelling in `voice_notes` belongs in it. Spell the spoken form the way Edge reads plain English (`toe mah so ner ven ya`), and listen to it once.
