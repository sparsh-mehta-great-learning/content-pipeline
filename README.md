# Module Animator

Module Animator turns one module of a program into short animated videos. Each video has a voice-over, subtitles and the Great Learning look, and it can be exported as an MP4 with an SRT subtitle file.

It works for any program. The video engine, writing style and story structure are the same for every program. What changes from one program to the next goes in a single settings file, called a **profile**.

---

## What you get

For each module, Module Animator:

1. Reads what the module must teach (its learning outcomes and topics) and the research notes.
2. Plans the module: one video per topic. **You approve the plan (gate 1).**
3. Writes and builds every video in parallel.
4. Checks each video: timing, subtitles, wording and the scene order.
5. Hands the videos to you to watch. **You approve or send back notes (gate 2).**

Each video is one file, `Segment{N}_video.html`. Open it in a browser to watch it, then export it as an MP4 and an SRT file.

---

## How to run it

```
/module-animator <profile> <module folder>
```

For example:

```
/module-animator ainp_sample module5
```

- `ainp_sample` is the profile, the program's settings in `profiles/ainp_sample/`.
- `module5` is the folder for the module.

Videos are saved to `module5/animated-video/`, or to whatever `output_folder` the profile names.

---

## What the module folder needs

```
module5/
  module-inputs.md          what the module teaches (outcomes, topics, tools, ...)
  research/
    research-brief-*.md     the research notes the videos draw on
```

**`module-inputs.md`** can be made in either of two ways:

- **From the program's master sheet (automatic).** If the profile points to a master sheet, the skill writes the file from that module's row. You can also generate it yourself:
  ```
  python scripts/intake.py sheet --profile ainp_sample --unit 5 --out module5/module-inputs.md
  ```
- **By hand.** If the program has no master sheet, copy `assets/module-inputs-template.md` and fill it in.

Whichever way you make it, check it with:

```
python scripts/intake.py check --profile ainp_sample module5/module-inputs.md
```

---

## Same for every program

You don't change these per program:

| Part                                                                            | Where it lives                                                    |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Brand (GL template, colours, fonts)                                             | `player/`, `assets/`                                          |
| Narration style (how the voice-over is written and how it teaches)              | `references/writing.md`, `references/narration-style.md`      |
| Story structure: the six-beat arc                                               | `references/narrative-arc.md`                                   |
| Scene order: cover, agenda, teaching scenes, summary; one visual idea per scene | `references/segment-planning.md`, `references/scene-kinds.md` |
| Two approval gates                                                              | `SKILL.md`                                                      |
| Prompt format: GOAL / CONTEXT / SUCCESS CRITERIA                                | `references/prompt-template.md`                                 |
| Voice, MP4 export and checks                                                    | `scripts/`, `pipelines/`                                      |

---

## Different for each program: the profile

Everything that differs between programs goes in one folder:

```
profiles/<program>/
  profile.yaml           the settings (required)
  writing.md             extra writing rules for this program (optional)
  research-prompt.md     the program's research prompt (optional)
```

### What goes in `profile.yaml`

| Setting                  | What it means                                                                                                                       | Example (AINP)                                           |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `program`              | Program name                                                                                                                        | AI-native Professional v2                                |
| `unit`                 | What one module is called                                                                                                           | Week                                                     |
| `sheet`                | Master-sheet file, tab, header row, and which column fills which section of `module-inputs.md`. Leave it out if there's no sheet. | `AINP v2 proposals September 2026.xlsx`                |
| `inputs.required`      | Sections that must be filled in                                                                                                     | Week, Week name, Learning outcomes, Conceptual topics    |
| `inputs.deferred`      | Sections that get **no** video                                                                                                | Hands-on, Take-home, MLS case studies                    |
| `research_glob`        | Where the research notes are, inside the module folder                                                                              | `research/research-brief-*.md`                         |
| `output_folder`        | Where the videos go                                                                                                                 | `animated-video`                                       |
| `audience`             | Who watches, in one or two sentences                                                                                                | Working professionals in functional roles who don't code |
| `module_close_readers` | Exactly 3 kinds of viewer; the last video gives each one a takeaway                                                                 | individual / team lead / someone new to AI               |
| `limits`               | Speaking speed, video length, scene length                                                                                          | 170 wpm, 3 to 8 minutes per video                        |
| `voice`                | Voice and speaking rate                                                                                                             | `en-US-AndrewMultilingualNeural`, `-10%`             |
| `rule_packs`           | Extra automatic wording checks to switch on                                                                                         | `course_label`, `dev_format`                         |
| `writing_additions`    | The program's own writing file                                                                                                      | `writing.md`                                           |
| `seed_material`        | Extra documents every module should read                                                                                            | The AINP prompt template                                 |
| `intro_outro`          | Add a standard intro and outro video                                                                                                | `false`                                                |

### What goes in `writing.md`

Only the rules that apply to this one program. For example:

- words this audience uses, and words to avoid ("agent", not "assistant")
- what kind of examples suit them (everyday office files, not code)
- anything to keep out of the narration

The shared style in `references/writing.md` still applies on top.

---

## Adding a new program (step by step)

No code changes are needed.

1. **Copy the template.**
   ```
   profiles/_template/  →  profiles/<new-program>/
   ```
2. **Fill in `profile.yaml`.** Replace every `{...}` placeholder. Use `profiles/ainp_sample/profile.yaml` as a worked example.
   - Has a master sheet? Fill in `sheet`, matching each section to its column name exactly as it appears in the sheet.
   - No master sheet? Delete the `sheet` block. Each module then needs a hand-written `module-inputs.md`.
3. **Write the audience and the three viewers.** These shape every word of the voice-over, so be specific.
4. **Fill in `writing.md`**, or delete the `writing_additions` line if the program has no extra rules.
5. **Check the profile loads.**
   ```
   python scripts/profile.py <new-program>
   ```

   It reports any missing or misspelled setting.
6. **Try one module.**
   ```
   python scripts/intake.py sheet --profile <new-program> --unit 1 --out module1/module-inputs.md
   python scripts/intake.py check --profile <new-program> module1/module-inputs.md
   ```

   Open the file and make sure each section holds the right content.
7. **Run it.**
   ```
   /module-animator <new-program> module1
   ```

---

## Changes that need code (rare)

| You want to...                    | Change                                                                                                                                                   |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a new automatic wording check | Add it to `PACKS` in `scripts/narrationrules.py` and to `KNOWN_PACKS` in `scripts/profile.py`, then switch it on in the profile's `rule_packs` |
| Add a new profile setting         | Add it to `DEFAULTS` in `scripts/profile.py` (unknown settings are refused, so typos are caught)                                                     |
| Add a new kind of scene           | `KINDS` in `scripts/build_scenes.py`, `references/scene-kinds.md` and `references/scene-design.md`                                               |
| Change the scene order            | `frame_checks` in `scripts/check_animate.py`. This changes it for **every** program, so agree on it first.                                     |

---

## Already have slides built for a module?

A module built by a slide pipeline (such as `ainp-module`) can be turned into animated videos without re-planning:

1. Add one line, `profile: <program>`, to the top of each segment's `.yaml`.
2. The narration is kept word for word. Only the animation and the subtitle timing are added.

See "Converting a segment already built as slides" in `SKILL.md`.

---

## What you need installed

- Python with `PyYAML`, `openpyxl`, `edge-tts`, `playwright` (then run `python -m playwright install chromium`) and `Pillow`
- `ffmpeg`, for the voice and MP4 export
- Internet access while building, for the voice

---

## Folder map

```
module-animator/
  README.md          this file
  SKILL.md           the full workflow Claude follows
  profiles/          one folder per program (+ _template to copy)
  references/        shared writing, story and design guides
  assets/            templates (inputs, plan, worker brief, example spec)
  scripts/           build, check, intake, profile, voice, export
  player/            the video player (GL template)
  pipelines/         headless MP4 export
```
