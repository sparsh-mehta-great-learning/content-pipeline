# Intros and outros

Every video gets a 30-second **intro** (the speaker, full screen, on camera) and a 30-second **outro** (one animated
slide with a voice-over, the speaker in a picture-in-picture). They are made separately from the main video and never
change it. First shipped for MAIA PreWork videos 03, 04, 06 and 07 (December 2026); those files are the worked examples.

| | Intro | Outro |
|---|---|---|
| On screen | The speaker, full screen | One slide, "Key principles", speaker PIP bottom-right |
| We produce | A text file the speaker reads | Slide + voice: player HTML, MP4, SRT, and the script as text |
| Length | About 30 s, 65 to 88 words | About 30 s, 65 to 88 words |
| Structure | Hello, Why it matters, The easy way through | Principles written down, Known to unknown, Output |
| Tool | `scripts/intro_outro.py check-intro` | `scripts/intro_outro.py outro --build` |

## Design principles

### 1. Shared by both

1. **Reusable in any order.** No pointer to another video: no "next", "up next", "in the previous video", no named
   follow-up. Each video can sit anywhere in any course. *(checker: ERROR)*
2. **Thirty seconds.** 65 to 88 spoken words at the pipeline's pace (Edge voice at -10%, about 150 words a minute).
   *(checker: WARN outside the range)*
3. **`references/writing.md` applies in full.** We-voice, with "you" at most twice and never as an instruction; no dashes;
   no digits (numbers spelled as spoken); no contrastive constructions ("not X but Y"); no evaluative filler; active
   voice; short declarative sentences; stakes told as a cost or a risk. *(checker: ERROR or WARN for each)*
4. **Sound like a person.** The first drafts were rejected as "very AI-ish". The tells we removed, and that the
   checker warns on where it can:
   - the same opener on every video ("Hi, and welcome."): keep the greeting short and go straight into a situation;
   - lists of three everywhere ("fix it, explain it or trust it");
   - stock set-phrases ("The way through is", "let's dive in", "here's the thing", "unlock", "journey");
   - every outro built on one template and ending on the same line;
   - tidy, writerly closers. Prefer what someone would say aloud: "That somebody is us." "Annoying, but at least we know."
   Give each video its own shape. Read every script aloud once before it is approved.
5. **One worked example, named once.** The video's running example (Emma's expense report) appears in the intro to
   anchor the topic and in the outro as the "known" half of known to unknown. Nowhere else.
6. **Approve the words before building anything.** Draft all intros and outro scripts as text, show them together,
   revise, and build the slides only after approval.

### 2. Intro: Hello, Why it matters, The easy way through

| Part | Job | Length | Example (Version Control with Git) |
|---|---|---|---|
| Hello | A short greeting, nothing more | One sentence | "Hi everyone." |
| Why it matters | A concrete situation the learner will meet, and what it costs or risks | 2 to 4 short sentences | "Most of us have a folder like this somewhere: report, report final, report final two, and one called final real. Nobody remembers which one works. Now add a coding agent that can change five files in a few seconds, and it gets messy quickly." |
| The easy way through | The fix is smaller than it sounds: what the video gives, in plain words, and the example it uses | 2 to 3 sentences | "Version control sorts that out. We keep one folder, Git keeps a history of every change, and we can always go back. It's less work than it sounds, and VS Code already has it built in." |

- The intro ends on the solution. Do not hand over to scene 1 with "Let's start": scene 1 already opens that way.
- Format notes in the file: speaker full screen; delivery "relaxed and conversational, like explaining something to a
  colleague"; any pronunciation the speaker needs.
- File: `<video>/intro_outro/Segment{N}_intro.txt`, from `assets/intro-template.txt` (STRUCTURE block with the three
  parts, then SCRIPT as spoken).

### 3. Outro: Principles written down, Known to unknown, Output

| Part | Job | On screen | Example (Version Control with Git) |
|---|---|---|---|
| Principles written down | Restate the video's key rules, each as the voice reaches it | 3 or 4 numbered cards, each a label and one sentence | "Our project lives in a repo, and every commit is a snapshot we chose to save. We pick changes with git add..." |
| Known to unknown | The rules came from the worked example and hold everywhere else | Top right: the example's card, a dotted arrow, a stack of new cards | "We did all of this on Emma's expense report, and it works the same on any project folder." |
| Output | What we can now do, said plainly | Green check on the stack; all cards outlined in blue | "Whatever changes now, Git shows it, and we can undo it." |

Voice-over rules:
- The first sentence names the subject: eight words or more, no colon, no opening connector or pronoun ("So", "That's",
  "Now", "It"). The video's previous line is not there to refer back to. *(checker: ERROR or WARN)*
- Do not repeat the main video's closing line ("If you remember one thing...") word for word.
- Avoid phrases the subtitle checker reads as commentary ("we can see"): say what happens ("Git shows it").

On-screen rules (`writing.md`, "Slide text"):
- Title "Key principles"; grey tagline = the video's title.
- Card **head**: a label of 2 to 5 words, no full stop, 30 characters at most.
- Card **body**: one complete sentence, capital first, full stop last, 75 characters at most. A sentence cannot start
  with a lowercase command, so write "Running git add picks the changes..." rather than "git add picks...".
- Card wording reuses the voice-over's key words, so reader and listener meet the same terms.
- Known / unknown labels: 22 characters at most ("Emma's repo" / "Any project folder").

Layout (1920 x 1080, GL template; coordinates are fixed in the generated `scenes.js`):
- Cards: x 100 to 1290, 140 high, 32 apart, from y 225 (three cards are centred on the same band).
- Known to unknown: centred on x 1585, y 250 to 640.
- **PIP corner, x 1340 to 1836 and y 740 to 1020 (about 480 x 270), stays empty.** The editor places the speaker there.
- Colours from `GL.C` only; green appears once, on the check, because it means "done".

Motion (anchored to subtitle lines with `h.seg`, so the picture follows the voice):
- Each card fades in and rises 24 px over 0.7 s on its line. Two cards on one line: `p1+p2@0.8`.
- Known card rises in; the arrow draws, then the three stacked cards arrive 0.2 s apart.
- Output: the cards' blue outlines fade in and the check fades and drops in. Never scale an SVG group with CSS here: it
  scales from the canvas origin and flies off screen (caught by `verify.py check` as OUT OF AREA).

Voice: same Edge voice and rate as the main video (default `en-US-AndrewMultilingualNeural`, `-10%`). If the speaker
records the outro in their own voice, use the outro script text and mute this track; the cards will then need retiming.

## How to make them

1. **Write** all the intros and outro scripts as text first: `Segment{N}_intro.txt` (from `assets/intro-template.txt`)
   and `outro_slide/outro.yaml` (from `assets/outro-example.yaml`). Check each:

   ```
   python <skill>/scripts/intro_outro.py check-intro <video>/intro_outro/Segment{N}_intro.txt
   python <skill>/scripts/intro_outro.py outro       <video>/intro_outro/outro_slide        # rules only, writes spec
   ```

2. **Approve.** Show the user every intro and outro (script, card text, known and unknown labels) in one message. Revise
   until approved. Read them aloud for the "AI-ish" tells.
3. **Build** each outro (ffmpeg on PATH and internet for the Edge voice; on this machine ffmpeg is in
   `C:\Users\<user>\miniconda3\Library\bin`):

   ```
   python <skill>/scripts/intro_outro.py outro <video>/intro_outro/outro_slide --build
   python scene-animator/pipelines/generate_scene_video.py <video>/intro_outro/outro_slide          # narrated MP4 + SRT
   ```

   `--build` runs `build_scenes.py`, `check_animate.py` and `verify.py check`, and copies the player to
   `intro_outro/Segment{N}_outro_video.html`. Copy the MP4 and SRT next to it as `Segment{N}_outro_video.mp4/.srt`.
4. **Look** at the frames: `python <skill>/scripts/verify.py sheets <html> <folder>/scenes/script.json <folder>/_build/sheets`.
   Check the last frame: every card visible, check mark on the stack, the PIP corner empty.
5. **Hand over** per video, in `intro_outro/`: `Segment{N}_intro.txt`, `Segment{N}_outro_script.txt` (on-screen text
   and voice-over, for a speaker who records it), `Segment{N}_outro_video.mp4`, `.srt`, `.html`. The `outro_slide/`
   source folder stays with the sources and is not uploaded.

Accepted warnings from `check_animate.py` on an outro: "under the 60s floor" (outros are 30 s by design) and "no
top-level motif" (one slide has no motif). Anything else gets fixed.

## Folder layout

```
<video>/intro_outro/
  Segment{N}_intro.txt              speaker reads this, on camera
  Segment{N}_outro_script.txt       on-screen text + voice-over, as text
  Segment{N}_outro_video.html       player: plays with voice, exports MP4 + SRT
  Segment{N}_outro_video.mp4/.srt   rendered outro
  outro_slide/
    outro.yaml                      the only file to edit for the outro
    segment{N}.yaml                 generated spec
    scenes/scenes.js                generated animation
    scenes/script.json, voice.json  generated by build_scenes.py
```
