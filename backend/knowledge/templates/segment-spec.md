# The segment spec (animated)

A worker writes one YAML file per segment, `segment{N}/segment{N}.yaml`, and never touches the generated files by hand. `backend/engine/build_scenes.py` turns the spec into `scenes/script.json` (one scene per slide, one subtitle line per cue), `Segment{N}_video_script.md`, `Segment{N}_video_provenance.md` and the player, `Segment{N}_video.html`, which bundles `scenes/scenes.js` (the animation, written by the worker). `knowledge/templates/example-segment.yaml` shows every scene kind once (a gallery, so it breaks the frame's caps on purpose); a real segment follows the frame in `references/segment-planning.md`. `references/scene-design.md` says how each kind becomes a scene.

## Fields for the animation and the voice

| Where | Field | Meaning |
|---|---|---|
| top level | `motif` | optional; one word the segment is built around, required in the first scene and the last scene's lines when set |
| top level | `edge_rate` | optional; Edge speaking rate (default: the profile's `voice.edge_rate`, `+0%`, Edge's natural pace); a negative rate stretches the audio and sounds slowed down, so use it only for one hard passage |
| top level | `edge_voice` | optional; the Edge voice for this segment (default: the profile's `voice.edge_voice`); keep it the same across a module |
| top level | `pronounce` | optional map, written form to spoken form (`SpaceXSI: "Space X S I"`); every voice reads the spoken form, the subtitle shows the written one |
| slide | `tagline` | grey line under the scene title, 65 characters or fewer |
| slide | `idea` | optional; one line saying the one visual idea (what moves, what the learner sees); audit only, never drawn |
| slide | `labels` | optional; the scene's on-screen labels, one to four words each; the checker warns on a longer one |
| slide | `cues` | list of `{text, beat, dur?}`: the narration split into subtitle lines of 70 characters or fewer, each with the visual beat it triggers. Joined with spaces, the texts must equal the narration. `build_scenes.py <folder> --suggest` writes a first split |
| slide | `scene_id` | optional JavaScript identifier for `SCENES.<id>`; default `s01`, `s02`, ... |

On screen, the scene decides sizes (`references/animation-patterns.md`). The rules on what slide text says apply to every on-screen label and sentence.

## Top level

```yaml
profile: ainp_sample                         # required: profiles/<name>/profile.yaml (limits, rule packs, voice defaults)
module: Building Custom Agents        # module title (the unit name), appears on the cover label
segment: 2                            # integer, drives every filename
title: Flare Versus Sunburst          # two to four words
topic: "Skill design: the specification, the examples, the implementation"   # the conceptual topic, inputs' wording
learning_outcomes:                    # the outcomes this segment serves, with status from reconciliation section 7
  - "Turn a piece of recurring work into a skill a colleague can run (supported by both briefs)"
description: One line on the segment's scope, written into the narration header.
voice_notes:                          # two lines or more; see references/writing.md, "Voice notes block"
  - Conversational pace, a host thinking aloud. Plain sentences, no rush.
  - '"GPT-Image-2.5" is read "G P T Image two point five". "Flare" and "Sunburst" are plain English words.'
  - Dates in spoken form, "the eighth of September, twenty twenty-six". Percentages in words.
slides:
  - ...
```

## Every slide

```yaml
  - layout: comparison                # one of the scene kinds below
    title: What changed between versions
    tagline: The tool now edits the picture we approved   # grey line under the title
    idea: Two pictures face each other; the old one is replaced whole, the new one is edited in place
    labels: [Old version, New version, New picture, Same picture]
    narration: >
      One paragraph. No line breaks inside it. The first eight words are distinctive
      and contain no digits. Numbers and dates are spelled out as spoken.
    sources:                          # required whenever the slide or narration carries a number, date, name or quote
      - claim: Up to 50 percent lower latency than the prior release
        refs: [research-brief-chatgpt, research-brief-claude, research-brief-gemini]
        url: https://openai.com/index/...        # as cited in the brief
        date: 2026-09-08
      - claim: Two to four times faster in one customer test
        refs: [research-brief-gemini]
        contradiction: One brief reports the vendor figure as "up to 50 percent", a different measurement.
        side_taken: kept both figures and explained that they measure different things
        monitor: true                 # forces a MONITOR caption onto the slide
```

`narration` and `layout` (the scene kind) are required on every scene. `title` is required on every kind except `landing` (where it defaults to "One thing to keep") and `cover` (where it is the segment title). `sources` is required on any scene that carries digits anywhere (on-screen text or narration); the build fails without it. A scene has no fixed content fields: the objects and labels are drawn in `scenes.js`, and the spec records them in `labels`.

## On-screen text stands alone

The rules for on-screen text are in `references/writing.md`, "On-screen text". The checker warns when a label in `labels` is longer than four words, and the on-screen text of every scene is scanned for the profile's rule packs (for example developer file formats).

## Scene kinds

| `layout` | The scene shows | `labels` |
|---|---|---|
| `cover` | the segment title and a short sequence of objects that tells the opening situation; `subtitle` and `label` optional | the objects' names |
| `agenda` | three to five numbered chips, one per item; `bullets` holds the items (sentences that name their objects) | the chips' short names |
| `list` | up to six short lines (the module objectives); `bullets` holds them | the lines |
| `definition` | one example object working, then the term and its short definition | the term and the definition label |
| `comparison` | two cards facing each other, up to five short rows | each card's head and its rows |
| `process` | objects along a dotted path, one step per line (five steps at most); `loop_back` optional | the steps' names |
| `number` | one figure large with its label | the label |
| `excerpt` | five to fifteen lines of text or code in a panel, one callout per line group | the callouts |
| `summary` | the points built one per line | one short label per point |
| `close` | three columns, one takeaway per reader the profile names | the readers and takeaways |
| `landing` | the closing sentence built clause by clause; `text` | none |

`references/scene-kinds.md` says when to use each. The slide pipeline's layouts (`bullets`, `two_card`, `three_column`, ...) are still accepted so a converted segment builds, and are not used in new modules.

## YAML pitfalls

- Quote any value that contains `: ` or ends with `:`, and any value that starts with a quote, bracket, asterisk or ampersand.
- Use `>` for narration so a long paragraph can wrap in the file; the builder collapses the whitespace to one line.
- Dates like `2026-09-08` parse as dates. That is fine in `sources`; put them in quotes when they appear in slide text so the exact form survives.
- Keep the file in UTF-8. Curly quotes and apostrophes are fine; em and en dashes fail the check (`references/writing.md`, "Every deliverable").

## Build and check

```
python backend/engine/build_scenes.py  segment2 --suggest
python backend/engine/build_scenes.py  segment2
python backend/engine/check_animate.py segment2 --review
python backend/engine/verify.py check  segment2/Segment2_video.html segment2/scenes/script.json
python backend/engine/verify.py sheets segment2/Segment2_video.html segment2/scenes/script.json segment2/_build/sheets
```

`<skill>` is the skill folder (for example `.claude/skills/module-animator`) from the repository root. `check_animate.py` prints JSON and exits 1 on any error. Look at every sheet after every build.
