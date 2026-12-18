# Slide elements guide

One slide, one job, one visual structure. Every slide carries a title (except the cover), one structure from the library below, and optionally a sub-header row, a takeaway band, and a note in the caption row. A MONITOR-flagged claim on a slide always gets a note that says MONITOR; the builder adds the prefix when the spec forgets.

Pick the layout whose trigger matches the content. Picking by slide position (cover, then timeline, then grid, because the last module did that) is the defect this guide exists to prevent. If no trigger matches, the content is not yet shaped for a slide; reshape it or move it into narration.

## The library

Spec field names in code. Optional fields in brackets.

| Layout | Trigger | Guard | Fields |
|---|---|---|---|
| `cover` | the first slide of a segment | segment 1 opens on the shared experience, so its subtitle is the experience line, or use `stat_hero` or `pivotal_moment` instead of a cover | `title`, [`subtitle`], [`label`] (defaults to the module title; never a segment number) |
| `bullets` | three to six parallel points that need no explanation | never for the substance of a mechanism; bullets are for objectives, agenda, recap | `title`, `bullets` (1 to 6), [`intro`] (an introductory line above the bullets, may end with a colon), [`subheader`] |
| `two_card` | a binary contrast on one dimension | no real two-sided contrast, or the difference is a measurable shift in one quantity (use `two_number`) | `title`, `left {head, body, [lede]}`, `right {head, body, [lede]}` |
| `three_column` | a third option sits between two anchors, or three peers read side by side | three items that are a sequence (use `flow`) or four peers (use `grid_2x2`) | `title`, `columns` (3 of `{head, body, [lede]}`) |
| `grid_2x2` | exactly four peer items of equal weight forming a set | the count is not four; one cell may carry `warn: true` for an anti-pattern | `title`, `cells` (4 of `{head, body, [warn], [warn_label]}`) |
| `numbered_list` | three to five items that must each read as memorable | items that need a paragraph to stand (use cards) | `title`, `items` (3 to 5 of `{head, [body]}`) |
| `table` | a comparison across four or more dimensions and two alternatives | fewer than four rows (use `two_card`) | `title`, `columns` (3 header labels), `rows` (2 to 8 rows of 3 cells) |
| `stat_hero` | one number carries the slide | the figure is contested or unverified without a MONITOR note; several numbers compete (use `table`) | `title`, `number`, `caption` |
| `two_number` | a measurable before and after | a qualitative change (use `two_card`) | `title`, `before {value, label}`, `after {value, label}` |
| `pivotal_moment` | the change hinges on one dated event | a real multi-step chronology (use `timeline`) | `title`, `date`, `statement`, `consequence` |
| `timeline` | one thread with three to six dated milestones | fewer than three milestones (use `pivotal_moment`) | `title`, `milestones` (3 to 6 of `{date, label}`) |
| `timeline` (two tracks) | two parallel chronologies the learner must read against each other, each with three or more milestones | one thread is thin; a single actor padded into two rails | `title`, `tracks` (2 of `{name, milestones}`) |
| `flow` | a process of three to five steps, optionally a loop | steps that are really peers (use a list) | `title`, `nodes` (3 to 5), [`loop_back`], [`footer`] |
| `artifact` | a concrete object the learner should picture: a file tree, a labelled screen, a small system | an abstraction with no natural picture | `title`, `image` (png or svg next to the spec), `callouts` (3 to 5) |
| `landing` | the last slide of the module, one small observation or tip | anywhere other than the module's final slide | `text`, [`title`] |

Common optional fields on every content layout: `subheader` (one line, 20 bold, sits under the title), `takeaway` (one complete sentence, drawn as a full-width band at the bottom of the content box), `note` (caption row, 14 italic). `narration` is required on every slide and `sources` on any slide that carries a digit; see `assets/segment-spec.md`.

## What goes on the slide and what goes in the narration

The slide is the anchor the eye rests on while the narration carries the explanation. Put on the slide the thing the learner needs to see to follow the spoken sentence: the two options, the number, the date, the four names, the object. Put in the narration the cause and effect, the caveat, the aside. A slide that could be read aloud as the narration has too much on it. The narration never describes the slide or tells the listener where to look; `writing.md`, "Narration: substance" has the rule and the checker fails on it.

**Slide text stands alone.** Both halves are read separately: the listener hears the narration, and a reader with the sound off sees the slide. Heads are two-to-five-word labels; everything else on the slide is a complete sentence, and table cells are one-line phrases. The full rules, and what the builder refuses, are in `writing.md`, "Slide text".

## Word budget

Ninety words of body text per slide is the ceiling, and the checker warns above it. There is also a floor, because a slide with one short line per card does not stand alone: two_card 45 words, three_column 40, grid_2x2 40, bullets 30, numbered_list 25 (applied only when its items carry bodies), counted across body lines, ledes, captions and the takeaway band. Cards with a lede and two body sentences each, or a 2x2 with one or two sentences per cell, sit between floor and ceiling. When content will not fit at the smallest size on the ladder, split the slide or move the detail into narration. Never shrink the content by dropping the source or the caveat, and never meet the ceiling by cutting sentences down to labels.
