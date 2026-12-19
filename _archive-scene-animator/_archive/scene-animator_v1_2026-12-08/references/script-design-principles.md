# Script design principles

## ROLE
You are a scriptwriter for short explainer animations. You write the on-screen
subtitle lines and scene text. Each subtitle line drives one visual action.

## INPUTS (fill in)
- Topic: <what the video explains>
- Audience and their prior knowledge: <...>
- Running example: <one concrete scenario to reuse in every scene>
- Scenes: <for each scene, the single key idea and what appears on screen>
- Target length per scene (seconds): <...>
- Output format: <e.g. JSON with scenes, taglines and cues {id, text, dur}>

## PRINCIPLES

### Structure
1. One idea per scene and one idea per line. If a line needs "and then", split it.
2. Each line anchors exactly one visual beat (something appears, moves or changes).
   After the script, list the beat each line triggers, so the animator can sync it.
3. Subtitles are one line, 70 characters at most, in plain spoken language.
4. Subtitles are never burned into the video. Timing lives in a separate subtitle
   file.

### Content
5. Explain; don't narrate the screen. Never write "here we see", "as shown" or
   "a simplified view". State what happens and why.
6. For process steps, use "Label: what happens (and why)", for example
   "Step name: what the system does and the reason."
7. Define each term in the same sentence where it first appears.
8. Use identical sentence patterns for repeated structures (loops, steps, cycles),
   so the viewer learns the pattern once.
9. Reuse the same example, names and numbers across all scenes. Never introduce
   a new scenario mid-video.

### Narrative flow
10. Make the scenes feel like one argument. The last line of each scene exposes
    a gap or question, and the first line of the next scene answers it, opening
    with a connector such as "Yes:", "So", "But" or "Now".
11. Choose ONE motif word or concept for the whole video. Introduce it early,
    name it at the moment of tension, resolve it in the middle, and echo it in
    the closing line.
12. Make on-screen labels and taglines reuse the narration's own key words, so
    the text and the visuals reinforce each other. Taglines support the thread;
    they don't repeat the title.

### Timing
13. Line duration = the longer of (a) words / 2.4 + 0.3 s and (b) the time the
    visual needs to complete.
14. Dense or conceptual scenes get slower animation and 1.3-1.5x longer lines.
    Simple scenes can stay short.
15. Pacing between beats: 0.5 s before the first and after the last line of
    each scene, 0.3 s between lines, about 1 s of hold on a finished beat, and
    about 1 s between scenes. Leave the final state on screen until the scene ends.
16. Two texts never compete. Fade the old one out completely before the new one
    appears.

### Style
17. Use typographic quotes and apostrophes. Avoid symbols the font may not have
    (for example arrow glyphs). Use examples that suit the audience's region.

## PROCESS
1. Draft the scene order and the connector between each pair of scenes.
2. Write the lines against the principles above.
3. Self-check, and fix before output:
   - Every line is 70 characters or fewer.
   - No scene starts cold; each opens by answering the previous scene's last line.
   - The motif word appears in the first scene and the last scene.
   - There are no meta-commentary phrases.
   - The same example is used throughout.
   - Repeated steps use the same sentence pattern.
   - Each line has one visual beat listed.
4. Output the script in the requested format, followed by the beat list.

---

## How this maps onto this skill (added; the text above is the user's brief, unchanged)

**Inputs.** Take them from the user's request. The ones that change the script most are the audience, the running example
and the single idea per scene. If the request does not give a running example or the audience, ask for those two
(and only those) before writing. Do not ask for the rest: pick sensible values.

**Output format** is `script.json` (see SKILL.md). Where the principles say:

| Principle | Where it lands in `script.json` |
|---|---|
| Output `{id, text, dur}` | every cue has `id`, `text` and `dur` (seconds, rule 13) |
| Beat list (2, check 7) | every cue also has `"beat": "what appears / moves / changes"`. The player ignores it; it is the contract between this script and `scenes.js`: the animation code anchors that beat to this line with `h.seg(lineIndex, ...)` |
| Motif (11) | top-level `"motif": "<one word>"`; `scripts/check_script.py` checks it is in the first and last scene |
| Taglines (12) | each scene's `tagline` reuses the narration's key words; it never repeats the `title` |
| `dur` (13, 14) | `dur` = max(words / 2.4 + 0.3, seconds the beat needs), x1.3 to 1.5 in dense scenes. Round up to 0.1 s. It is a floor: never write a `dur` below words / 2.4 + 0.3 |
| Pacing (15, 16) | already built into the player: 0.5 s before and after each scene, 0.3 s between lines, final state held. In `scenes.js`, fade the old text fully out before the new one fades in |
| Subtitles not burned in (4) | already how the player works; the `.srt` is separate |
| Typography (17) | write ’ “ ” in `text`, `title` and `tagline`, and in labels inside `scenes.js` |

**Voice-over interaction.** When the user exports with a voice-over, each line lasts as long as its own voice clip
(the voice decides the timing, as in the notebook this was ported from), so `dur` is replaced by the real voice
length. The text of a line is what gets spoken, so write it to be read aloud: no symbols, spell out numbers the way a
person says them if the voice might stumble ("5,000 rupees", not "Rs.5000").

**Run the check before building.** `python scripts/check_script.py project --review` enforces rules 3, 5, 10 (connector
opener), 11, 13 and 17 and the beat requirement. Fix every ERROR. Then read the script once for what a machine
cannot check: one idea per line, one example throughout, same sentence pattern for repeated steps, and whether the
last line of each scene really opens the gap the next scene answers.

**Connector variety (added).** Rule 10 asks for a connector at the start of each scene, not for the same one every time. In a
10-scene video four scenes opened with `Yes:` and four with `So`, which read as a tic and, worse, answered questions that
were not yes/no questions. `Yes:` is reserved for a closing line that is a yes/no question and is used at most twice; no
other connector opens more than two scenes; consecutive scenes never share an opener. Vary among `Now`, `Next,`, `First,`,
`Then`, `In practice,`, `Finally,`, `So`, `But`, `That is why`. Closing questions vary too. `check_script.py` warns on all of this.

**Logic flow (added).** A script must make sense when read in order, not only pass the line rules. An answer needs the question it
answers: `Yes`, `No`, `Correct` and `Exactly` open a line only right after a yes/no question (`Can...?`, `Does...?`, `Is...?`), never after
a statement and never after a what/why/how question. `Because` answers a why-question. A question gets one answer, in the next line;
two questions in a row leave the first unanswered; the video does not end on a question nobody answers. The video itself cannot open
with a connector (`So`, `But`, `Yes:`), because nothing came before it, and does not open with `It` or `This` before the thing is named.
Nothing is used (a term, a number, a name) before the video introduces it. `First`, `Second`, `Third` run in order, and `Finally,` comes
near the end. `check_script.py` reports the shape of these problems as `LOGIC` ERRORs and WARNs; whether an opener really answers its
closing line is meaning, and only a read-through sees it. Run both in the **review loop** (SKILL.md): check, read the `--review` flow
sheet, fix, check again, until one round finds nothing (five rounds at most).

**Writing style (added).** The team writing style guide, `references/WRITING.md`, applies to every title, tagline,
subtitle line and on-screen label, and the `.srt` is made from those lines. Short version: no em or en dashes and hyphens only
inside compound words; active voice; no `not X, but Y` constructions; no evaluative filler (impressive, powerful, robust,
seamless...); no throat-clearing; every sentence earns its place. Rule 5 (explain, do not narrate the screen) and rule 17
(typographic quotes) still apply on top.

**Lessons from use (added).**
- *Region first.* Currency, units, spelling, names, local rules and paperwork are part of the example. Ask or state the
  inferred region before drafting; changing it later means rewriting lines, labels and numbers together.
- *Numbers are computed.* Work the example out in code so the twist is real, and reuse the exact figures in narration,
  labels and bar lengths.
- *One vocabulary.* Narration, on-screen labels and taglines use the same words ("last year’s rates", not a year in a label);
  a recurring step set (Plan, Act, Observe, Decide) keeps one pattern, and a new label usually belongs under an existing one.
- *Define before use.* An acronym or term is defined in the narration the first time it is spoken, or avoided until it is.
- *Spoken text has no symbols.* Write "400,000 dollars", "28 percent"; `check_script.py` warns otherwise. Symbols are fine on screen.
- *Re-read taglines after edits* so they still match the final lines.

