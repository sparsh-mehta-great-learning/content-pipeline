# The segment spec (animated)

A worker writes one YAML file per segment, `segment{N}/segment{N}.yaml`, and never touches the generated files by hand. `scripts/build_scenes.py` turns the spec into `scenes/script.json` (one scene per slide, one subtitle line per cue), `Segment{N}_video_script.md`, `Segment{N}_video_provenance.md` and the player, `Segment{N}_video.html`, which bundles `scenes/scenes.js` (the animation, written by the worker). The spec is the PPT pipeline's spec plus the fields below; `assets/example-segment.yaml` shows every layout. `references/scene-design.md` says how each layout becomes a scene.

## Fields the animated pipeline adds

| Where | Field | Meaning |
|---|---|---|
| top level | `motif` | optional; one word the segment is built around, required in the first scene and the last scene's lines when set |
| top level | `edge_rate` | optional; Edge speaking rate, default `-10%` (about 155 words a minute); `-5%` is brisker, `-15%` slower |
| top level | `edge_voice` | optional; the Edge voice for this segment (default `en-US-AndrewMultilingualNeural`); keep it the same across a module |
| top level | `pronounce` | optional map, written form to spoken form (`SpaceXSI: "Space X S I"`); every voice reads the spoken form, the subtitle shows the written one |
| slide | `tagline` | grey line under the scene title, 65 characters or fewer; falls back to `subheader`, the cover `subtitle` or `takeaway` when one of them is 90 characters or fewer |
| slide | `cues` | list of `{text, beat, dur?}`: the narration split into subtitle lines of 70 characters or fewer, each with the visual beat it triggers. Joined with spaces, the texts must equal the narration. `build_scenes.py <folder> --suggest` writes a first split |
| slide | `scene_id` | optional JavaScript identifier for `SCENES.<id>`; default `s01`, `s02`, ... |

The PPT fit rules (box capacities, type ladders) do not apply: on screen, the scene decides sizes (`references/animation-patterns.md`). The rules on what slide text says still apply to on-screen labels.

## Top level

```yaml
module: GPT-Image 2.5                 # module title, appears on the cover label
segment: 2                            # integer, drives every filename
title: Flare Versus Sunburst          # two to four words
description: One line on the segment's scope, written into the narration header.
voice_notes:                          # two lines or more; see references/writing.md, "Voice notes block"
  - Conversational pace, a host thinking aloud. Plain sentences, no rush.
  - '"GPT-Image-2.5" is read "G P T Image two point five". "Flare" and "Sunburst" are plain English words.'
  - Dates in spoken form, "the eighth of September, twenty twenty-six". Percentages in words.
hook_status: supported by all three briefs        # optional, from plan/reconciliation.md
value_status: unsupported, see segment 1 slide 6  # optional
slides:
  - ...
```

## Every slide

```yaml
  - layout: two_card                  # one of the layouts below
    title: What changed between versions
    subheader: Optional one-line sub-header under the title
    takeaway: The tool now edits the picture we approved instead of replacing it.   # optional band; one complete sentence
    note: Optional caption in the caption row. Source notes go here.
    narration: >
      One paragraph. No line breaks inside it. The first eight words are distinctive
      and contain no digits. Numbers and dates are spelled out as spoken.
    sources:                          # required whenever the slide or narration carries a number, date, name or quote
      - claim: Up to 50 percent lower latency than the prior release
        briefs: [research-brief-chatgpt, research-brief-claude, research-brief-gemini]
        url: https://openai.com/index/...        # as cited in the brief
        date: 2026-09-08
      - claim: Two to four times faster in one customer test
        briefs: [research-brief-gemini]
        contradiction: One brief reports the vendor figure as "up to 50 percent", a different measurement.
        side_taken: kept both figures and explained that they measure different things
        monitor: true                 # forces a MONITOR caption onto the slide
```

`narration` and `layout` are required on every slide. A slide may carry only the fields listed for its layout plus `note`, `narration` and `sources`, and every content layout may add `subheader` and `takeaway` (the cover cannot); the builder refuses any other field by name, so a misspelling is never dropped silently. `sources` is required on any slide that carries digits anywhere (slide text or narration); the build fails without it. `title` is required on every layout except `landing` (where it defaults to "One thing to keep") and `cover` (where it is the segment title).

## Slide text stands alone

The rules for slide text are in `references/writing.md`, "Slide text". The builder applies the mechanical ones before any deck exists and refuses the spec, naming the slide and the field, when:

- `takeaway` is not one complete sentence of six words or more, written as a plain string;
- a body line (card `body`, cell `body`, list item `body`, a bullet, a callout, a two-number `label`, the pivotal `statement` and `consequence`, the flow `footer`, the landing `text`) does not read as a standalone sentence: no terminal stop, no capital, a label and a colon, or a bare quote;
- a milestone `label` or the stat `caption` lacks a terminal stop.

The checker then warns on a bare word in a table cell outside the first column, fails a cell written as "Label: value", and warns when a card-style slide falls under its body-word floor (`references/slide-elements.md`, "Word budget").

## Layout fields

| `layout` | Fields |
|---|---|
| `cover` | `title`, `subtitle` (optional, the experience line for segment 1), `label` (optional, defaults to the module title; never a segment number) |
| `bullets` | `bullets` (list, 1 to 6), `intro` (optional introductory line above the bullets, without a bullet; it may end with a colon) |
| `two_card` | `left: {head, body, lede?}`, `right: {head, body, lede?}`. `body` is a string or a list of sentences. |
| `three_column` | `columns`: list of exactly 3 `{head, body, lede?}` |
| `grid_2x2` | `cells`: list of exactly 4 `{head, body, warn?, warn_label?}` |
| `numbered_list` | `items`: list of 3 to 5 `{head, body?}` |
| `table` | `columns`: 3 header labels; `rows`: 2 to 8 lists of 3 cells |
| `stat_hero` | `number`, `caption` |
| `two_number` | `before: {value, label}`, `after: {value, label}` |
| `pivotal_moment` | `date`, `statement`, `consequence` |
| `timeline` | either `milestones`: 3 to 6 `{date, label}`, or `tracks`: exactly 2 `{name, milestones}` (3 or more each) |
| `flow` | `nodes`: 3 to 5 strings; `loop_back` (bool); `footer` (optional) |
| `artifact` | `image`: png or svg path relative to the spec; `callouts`: 3 to 5 strings |
| `landing` | `text`; `title` optional |

The optional `takeaway` on any content layout is one sentence, a plain string; see `references/writing.md`, "Slide text".

Triggers and guards for choosing a layout are in `references/slide-elements.md`. The `briefs` naming convention is in `references/provenance.md`.

## YAML pitfalls

- Quote any value that contains `: ` or ends with `:`, and any value that starts with a quote, bracket, asterisk or ampersand.
- Use `>` for narration so a long paragraph can wrap in the file; the builder collapses the whitespace to one line.
- Dates like `2026-09-08` parse as dates. That is fine in `sources`; put them in quotes when they appear in slide text so the exact form survives.
- Keep the file in UTF-8. Curly quotes and apostrophes are fine; em and en dashes fail the check (`references/writing.md`, "Every deliverable").

## Build and check

```
python <skill>/scripts/build_scenes.py  segment2 --suggest
python <skill>/scripts/build_scenes.py  segment2
python <skill>/scripts/check_animate.py segment2 --review
python <skill>/scripts/verify.py check  segment2/Segment2_video.html segment2/scenes/script.json
python <skill>/scripts/verify.py sheets segment2/Segment2_video.html segment2/scenes/script.json segment2/_build/sheets
```

`<skill>` is `scene-animator` from the repository root. `check_animate.py` prints JSON and exits 1 on any error. Look at every sheet after every build.
