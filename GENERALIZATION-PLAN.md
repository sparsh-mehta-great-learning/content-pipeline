# Scene animator: plan to make the AINP approach reusable across programs

Status: agreed 9 December 2026. Steps 2 to 5 and 7 built on 9 December 2026 in `module-animator/`; step 1 skipped by decision; step 6 (the Week 5 pilot) not run.

## Decisions

| Topic | Decision |
|---|---|
| Base | The AINP approach (`skills/ainp-module`) is what gets generalized: inputs file, topic-based spine, six-beat arc, reconciliation, planning. The scene animator's engine (player, voice, build, verify, render) builds the videos. |
| Pulse | Out of scope. The current `scene-animator/` stays as Pulse's skill, unchanged. |
| Brand | One GL brand for every program (template, palette, Montserrat, content area). Built into the engine. |
| Gates | Two everywhere: plan approval, then module review. |
| Narration style | One shared writing guide (AINP's `writing.md` as the base) plus `references/narration-style.md`, Dr. Sarkar's teaching style from the `natural-narration-script` skill, as the voice for every program (decided 15 December 2026; it is not a profile or a persona). Profiles add only their examples and wording. |
| Arc | AINP's six beats for every program (below). |
| Audience | Set per program in its profile. |
| Input | One master-sheet row mapped by the profile, or a hand-written `module-inputs.md`. Plus the relevant documents (research briefs, seed material). |
| Prompts | Every prompt the skill writes uses GOAL or TASK / CONTEXT / SUCCESS CRITERIA (5 to 7 yes/no lines, delivery last), from `AINP v2 Prompt Template.md`. |

## The shared arc

Every segment runs these beats, from `skills/ainp-module/references/narrative-arc.md`:

| Beat | Scene | Share |
|---|---|---|
| 1. Experience, then a gap | `cover` | 12 to 15% |
| 2. Agenda: three to five things the segment will do, each naming its object | `agenda` | about 8% |
| 3. Define before use: no term before the scene that defines it | first content scene | part of teaching |
| 4. Mechanism, one link at a time; examples told in full; frameworks built part by part | content scenes | 55 to 65% with 3 |
| 5. The click, only when the research holds a real reversal | content scene | 12 to 15%, else folded in |
| 6. Summary, then end small, then the hand-off | `summary` | about 10% |

Segment frame: cover, agenda, up to six content scenes, summary. The final segment adds the module close (three one-line takeaways, one per reader the profile names) and the module's one `landing` scene.

## What is shared and what is per program

**Shared core (from AINP):** `module-inputs.md` format, reconciliation, coverage tables and shape sheet, one segment per conceptual topic in the inputs' order, the arc and segment frame, narration style, subtitle rules, the layout library (plus `agenda` and `summary`), scene design, animation patterns, visual QA, core checker rules, the G/T-C-S prompt templates, the engine.

**Profile, per program:**

| Setting | AINP (first profile) | Next program |
|---|---|---|
| Sheet and column mapping | `AINP v2 proposals September 2026.xlsx`: Week #, Week Name, AI Learning Progression, Learning Outcomes, Conceptual Topics, Tools, Guided Hands-on, MLS, Take-home | its own sheet, or a hand-written `module-inputs.md` |
| Audience and vocabulary ceiling | functional professionals in large organisations who do not write code | its own |
| Module-close readers | individual professional, team lead or manager, someone new to AI tools | its own |
| Deferred, no scene | guided hands-on, MLS, take-home | its own |
| Research prompt template | `ai-native-professional-v2/RESEARCH-PROMPT-TEMPLATE.md` | its own |
| Seed material | `AINP v2 Prompt Template.md` for the weeks that teach it | its own |
| Narration examples and wording | AINP ("the learner's work") | its own |
| Limits | 3 to 8 min, 150 wpm, 70-character lines | default unless changed |

## Standard input: `module-inputs.md`

AINP's `module-inputs-template.md` is the format: week (or unit), name, learning outcomes, conceptual topics with subtopics, tools, hands-on, MLS, take-home. The intake writes it from the sheet row, or the user writes it by hand. Planning reads only this file and the documents.

## Folder layout (as built)

The skill keeps the engine's flat layout so its scripts keep working; the profile folder is the new part.

```
module-animator/
  SKILL.md     the orchestrator: profile, inputs, two gates, G/T-C-S worker briefs
  player/, pipelines/, scripts/      engine (from scene-animator) + profile.py, intake.py, rule packs, frame check
  references/  writing.md, narrative-arc.md, segment-planning.md, slide-elements.md, provenance.md (from ainp-module,
               made programme-neutral), scene-design.md (+ agenda, summary), prompt-template.md, engine references
  assets/      module-inputs, segment-plan and worker-brief templates, spec doc, example spec, helper kit, brand
  profiles/
    ainp/      profile.yaml, writing.md (AINP-only rules), research-prompt.md
    _template/ profile.yaml, writing.md
```

## Order of work

1. Baseline: `git init`; copy `scene-animator/` aside as Pulse's frozen skill; record the AINP Week 5 inputs and research as the pilot fixture.
2. Create the new skill: engine from scene-animator; planning, arc, writing guide and inputs template from `ainp-module`.
3. Strip Pulse-only rules from the engine and checkers (hook, value proposition, briefs-only vocabulary, Pulse audience); move program values into `profiles/ainp`.
4. Add the `agenda` and `summary` layouts to scene design and the build.
5. Build the sheet reader for `module-inputs.md`. Rewrite the worker brief and stage prompts in G/T-C-S.
6. Pilot AINP Week 5 end to end through both gates.
7. Write the `_template` profile and a checklist for adding a program.

## Scope

The new skill builds animated videos only. `skills/ainp-module`, `ainp-handson` and `ainp-mls` are reference material for the AINP approach; they are not changed or moved onto the core.

## Changes of 15 December 2026

- Voice: `edge_rate` now `+0%` (Edge's natural pace; the earlier `-10%` stretched the audio and sounded slowed down), pauses shortened (0.5 s before and 1.0 s after a scene, 0.35 s after a sentence), planning pace `wpm` 170, measured at about 204 words a minute spoken at +0% and 182 at -10% on a sample.
- Narration: `references/narration-style.md`, the craft rules in `scripts/narrationrules.py` (`scan_craft`, `segment_craft`), the `evergreen` rule pack (off unless a profile switches it on), `scripts/monologue.py`, and the hand-off items in the worker brief.
- Visual style: each scene is one visual idea in the style of `ainp-video` (`references/scene-kinds.md` replaces the slide layouts of `slide-elements.md`). Scene kinds: cover, agenda, list, definition, comparison, process, number, excerpt, summary, close, landing. Labels of one to four words, at most five rows, at most one sentence besides the subtitle, content scenes about a minute (`content_scene_seconds` [45, 90]). The slide layouts are still accepted so a converted segment builds, and are never planned. `scene-design.md`, `segment-planning.md`, `segment-spec.md`, the plan template, the worker brief and `writing.md` ("On-screen text") were rewritten to match.
- Plans: `plan/segment-plan.md` is the module-level plan only. Each segment has its own complete plan in `plan/segment_plans/segment{M}.md` (templates `assets/module-plan-template.md` and `assets/segment-plan-template.md`), and a segment's worker reads only that file, so no segment carries the others' context.
