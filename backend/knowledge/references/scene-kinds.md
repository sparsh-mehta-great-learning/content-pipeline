# Scene kinds: one visual idea per scene

> **Shared by every program.** This replaces the slide layouts of the slide pipeline. A scene is not a slide with its parts animated in; it is one picture of one idea, built while the voice speaks, and then held. Audience, the module-close readers, the deferred work and the runtime limits come from the profile (`profiles/<name>/profile.yaml`). How a kind becomes an animation is in `scene-design.md`.

## The rule

Each scene teaches **one idea** and shows it as **one picture that builds**: objects that act (a person, a document, a bot, a server), a dotted path they travel along, two cards that face each other, one large number. The viewer should be able to say what the scene showed in a sentence, with the sound off, from its title, its tagline, its few labels and its subtitles. A scene that needs a table, a column of sentences or four cards to be understood has two ideas in it: split it, or move one into the narration.

A content scene is as long as its idea needs to be taught fully (introduce it, explain it with its reason, show it on an example, follow up): about 60 to 70 seconds (about 170 to 190 words), never padded; over 90 seconds, split it.

## The frame (fixed positions)

| Kind | Position | Shows | Narration |
|---|---|---|---|
| `cover` | scene 1 | the situation the learner recognises, as a small sequence of objects; the question it raises | up to about 190 words |
| `agenda` | scene 2 | three to five numbered chips, one appearing as each is spoken; the definitions item lists its terms as small pills | up to about 110 words, at most 60 s |
| `list` | segment 1, scene 3 (does not count toward the profile's `content_scenes_max`) | the module's outcomes as up to six short lines, one per voice line | up to about 100 words |
| `summary` | last | the points built one per line, in the order taught, then all lit for the hand-off; reuse the segment's running object as a small anchor | up to about 140 words |
| `close` | final segment, after the summary | three columns, one takeaway per reader the profile names | up to about 150 words |
| `landing` | the module's last scene | one small observation or tip, built clause by clause, then held | under 60 words |

## The teaching kinds

Pick by what the idea *is*, never by position. Within a segment, vary the kind when the ideas differ.

| Kind | Use it when the idea is | The picture | Guard |
|---|---|---|---|
| `definition` | a term the segment is about to use | the term as a label, a short definition label, and one example object that shows it working; the term appears on the line that names it, after the example is visible | one term per scene; a framing term may be drawn as a ring with up to three small terms inside it, each with its own example; four separate terms are two scenes |
| `comparison` | a contrast between two things, or a before and after | two cards facing each other, the left built through its lines and then the right; on the comparing line both light; up to five short rows when the contrast has dimensions | more than two sides, or more than five rows, is two scenes |
| `process` | steps in order, a loop, or a mechanism one link at a time | objects moving along a dotted path, one step per line; a loop closes and a marker circles once | five steps at most per picture; a longer process is two scenes |
| `number` | one figure carries the idea | the figure large with its label under it, counting up on the line that says it; a bar or ring when it is a share | two competing figures make a `comparison` |
| `excerpt` | a short piece of real text or code the learner should read | five to fifteen lines in a panel, with one callout per line group appearing as the voice reaches it | never a full file; the narration says what the lines do |

An `excerpt` of code is allowed only when the profile allows it (a profile's `writing.md` and its `dev_format` rule pack decide).

## On-screen text

- **Labels are one to four words** and reuse the narration's own key words, so the picture and the voice name a thing the same way. A label sits under or beside the object it names. List them in the scene's `labels` field; the checker warns on a label over four words.
- **The list kinds (`agenda`, `list`, `summary`, `close`) hold short phrases of up to eight words,** one per line, because each line names its object (the agenda's definitions item names every term it defines). They still hold at most five lines (six for `list`).
- **A table or list on screen holds at most five rows** (six for the module objectives list).
- **At most one sentence besides the subtitle**: a takeaway tile, a short quote, or a caption. Never a paragraph. A quotation carries its speaker in the same sentence.
- **The subtitle carries the sentences.** The scene does not repeat the narration in captions.
- **No icons or emoji.** The kit's flat objects (`person bot server doc badge`) are diagram elements, used the way a diagram uses a box, each labelled with its name.
- **Colours** come from `GL.C`; red, green and yellow appear only where they mean stop, success or warning.
- **A MONITOR flag** is a small grey caption at the bottom of the content area for the whole scene, starting with the word MONITOR.

## Fields of a scene in the spec

| Field | Meaning |
|---|---|
| `layout` | one of the kinds above (the key is still called `layout`) |
| `title` | the on-screen heading, about 40 characters |
| `tagline` | one grey line, 65 characters or fewer, in the narration's words |
| `idea` | one line: the one visual idea (what moves, what the learner sees); audit only, never drawn |
| `labels` | the on-screen labels, one to four words each |
| `narration`, `cues`, `sources` | as in `knowledge/templates/segment-spec.md` |

The slide layouts of the slide pipeline (`bullets`, `two_card`, `three_column`, `grid_2x2`, `numbered_list`, `table`, `stat_hero`, `two_number`, `pivotal_moment`, `timeline`, `flow`, `artifact`) are still accepted so a segment converted from slides builds unchanged. Never plan a new module with them.
