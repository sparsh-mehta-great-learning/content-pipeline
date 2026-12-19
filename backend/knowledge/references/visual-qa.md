# Visual QA checklist (animated)

`backend/engine/check_animate.py` catches narration, subtitle and build defects; `backend/engine/verify.py check` catches overlaps, anything outside `GL.AREA` and scene errors by sampling the whole video every 0.1 s. This list covers what only eyes catch. Run it on every contact sheet (`verify.py sheets`, one sheet per scene, the middle and end of every line) after every build, and fix at the source (the yaml or `scenes.js`), never in the HTML.

For each scene sheet:

- Title on one line (about 40 characters at 60 px), tagline on one line (about 65 characters), neither touching the logo top right.
- Something changes on every line. Two consecutive frames that look the same mean a line with no visible beat.
- Each phase reads as one picture: no element from the previous phase still visible behind it, no half-faded text under new text.
- The main row sits around y 400 to 450 with a second row or stack below; no empty lower third, nothing packed at the top.
- Labels one to four words, 26 to 40 px, captions never under 22 px. No label wraps out of its tile; no tile with its text in the top third and white below.
- The scene is one idea: say what it showed in one sentence. If you need "and", it is two scenes.
- Objects act (move, reach, light up); text that merely appears is the exception. No table or list over five rows (six for the module objectives list).
- Labels use the narration's own words and never contradict it (a number on screen equals the number spoken).
- No stale text (`scene-design.md`, "No stale text"): at the end of every line, everything on screen belongs to what was just said or to the picture being built; text the voice has finished with is dimmed or gone; no template or placeholder text anywhere.
- The storyline's people or object are on screen, or named in the narration, in every story scene.
- Arrows meet their boxes without piercing them; arrow heads sit clear of the pill at the end of a path.
- Red, green and yellow only as stop, success, warning. No orange, no decorative colour, no emoji.
- MONITOR caption, when the slide carries one, visible for the whole scene at the bottom of the area.
- Fonts render as the brand font (backend/brand/brand.yaml, embedded). A serif or fallback sans means a font name slipped into `scenes.js`; use `h.FONT` or leave the font to `h.label`.

For anything that slides, swaps, counts up or cross-fades, check that no two texts overlap at any moment of the move: inside a run, `verify_check` samples every 0.1 s and the sheets show the middle and end of each line; for manual use outside the pipeline, `verify.py at ... scene:line:offset` grabs any mid-motion frame.

Then two reading passes.

**Sound off.** Watch the sheets with the subtitles in view and the voice off. Each scene's title, tagline and on-screen labels must make sense to someone who never hears the voice; a sentence on screen, besides the subtitle, is a complete sentence and there is at most one (`writing.md`, "On-screen text").

**Picture off.** Read `Segment{N}_video_script.md` scene by scene without the sheets, and ask of each paragraph:

- Does it open with a full spoken sentence that continues the previous one, never a label or a topic announcement? ("Narration: openers")
- Does it carry the substance without pointing at anything on screen? ("Narration: substance")
- Does it speak as we, in business terms, with no self-correction, restart or filler? (`narration-style.md`, "The voice")
- Does it tell each example in full, with its cost and number, and build each framework part by part?
- Does every person it names come with an affiliation in the same sentence?
- Does its last sentence hand off to the next scene? ("Hand-offs")
- Does any sentence only make sense to the person auditing the video, a source, a flag, a check? Delete it.

Then read the subtitle flow sheet (`check_animate.py --review`) line by line: every line reads on its own as a subtitle, no line splits a name, a number and its unit, or an article from its noun.

Record anything you could not fix in the worker report under "plan deviations".

## Density

- [ ] No frame has more than about six labelled objects, or more than one sentence besides the subtitle (scene-design.md, "Keep the screen light").
- [ ] No card body over four lines; no text under 22 px except the MONITOR caption.
- [ ] No frame shows text the narration has not said yet, or text from a point the narration has finished with and the picture does not need.
- [ ] Nothing enters faster than 0.5 s (exits and swap-outs may be faster, 0.25 to 0.4 s); a phase change shows an empty moment between the old and the new.
