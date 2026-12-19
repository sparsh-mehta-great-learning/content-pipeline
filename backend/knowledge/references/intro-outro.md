# Intros and outros

Every video gets a 30-second **intro** (the speaker, full screen, on camera) and a 30-second **outro** (one animated
slide with a voice-over, the speaker in a picture-in-picture). **They are part of the segment's own video**: one
`Segment{N}_video.html` / `.mp4` runs

    blank intro slot (white, silent, no subtitles)  ->  the segment  ->  outro ("Key principles", Edge voice, gray PIP box)

The intro slot is as long as the intro text takes to say at the profile's pace, plus two seconds; the editor lays the
speaker's on-camera recording over it. The outro's gray box (bottom right) is where the editor lays the speaker's
avatar PIP. `build_scenes.py` adds both whenever `segment{N}/intro_outro/` holds the two input files below.

| | Intro | Outro |
|---|---|---|
| On screen | The speaker, full screen | One slide, "Key principles", speaker PIP bottom-right |
| We produce | A text file the speaker reads, and a blank slot of that length at the start of the video | The last scene of the video, voiced, with the gray PIP box |
| Length | About 30 s, 65 to 88 words | About 30 s, 65 to 88 words |
| Structure | Hello, Why it matters, The easy way through | Principles written down, Known to unknown, Output |
| Input | `segment{N}/intro_outro/Segment{N}_intro.txt` | `segment{N}/intro_outro/outro.yaml` |

## Design principles

### 1. Shared by both

1. **Reusable in any order.** This applies to the intro and outro text only: neither points to another video: no
   "next", "up next", "in the previous video", no named follow-up, so the intro and outro can sit in front of and
   behind the video wherever it is placed. The segment's own narration still ends on its one-clause hand-off to the
   next segment (`writing.md`, "Hand-offs"), because segments in a module play in order. *(checker: ERROR)*
2. **Thirty seconds.** 65 to 88 spoken words at the pipeline's pace. 170 words a minute (Edge voice at its natural
   pace, with pauses) is the planning and runtime figure; 2.4 words a second is only the subtitle timing floor
   (`writing.md`, "Spoken forms"). *(checker: WARN outside the range)*
3. **`references/writing.md` and `narration-style.md` apply in full.** We-voice, with "you" at most twice and never as
   an instruction; no dashes; no digits (numbers spelled as spoken); no contrastive constructions ("not X but Y"); no
   evaluative filler; active voice; short declarative sentences; stakes told as a cost or a risk. The checker runs the
   same scans on the intro script and the outro voice-over. ERROR: a dash, a digit, a pointer to another video,
   evaluative filler, a contrastive construction, a line that directs the eye, meta-commentary ("we can see", "as
   shown"), production or source vocabulary, a numbered segment, first person singular, a machine word ("leverage",
   "delve") or a generated-sounding phrase ("here's the thing"). WARN: the word count, "you" or "your" more than
   twice, no "we", likely passive voice, sentences averaging over twenty-four or under nine words, a vocal filler, and
   the intro and outro stock phrases below. "You" as an instruction is not machine-checked: read for it.
4. **Sound like a person.** The first drafts were rejected as "very AI-ish". The tells we removed, and that the
   checker warns on where it can:
   - the same opener on every video ("Hi, and welcome."): keep the greeting short and go straight into a situation;
   - lists of three everywhere ("fix it, explain it or trust it");
   - stock set-phrases ("The way through is", "let's dive in", "unlock", "journey"; WARN), and the generated
     phrases in `narration-style.md`, "Banned" ("here's the thing"; ERROR);
   - every outro built on one template and ending on the same line;
   - tidy, writerly closers. Prefer what someone would say aloud: "That somebody is us." "That's annoying, but at least we know."
   Give each video its own shape. Read every script aloud once before it is approved.
5. **One worked example, named once.** Within the intro and outro, the video's storyline (Emma's expense report;
   `narrative-arc.md`, "The storyline") appears in the intro to anchor the topic and in the outro as the "known"
   half of known to unknown, and nowhere else in those two. The segment itself tells it throughout.
6. **Approve the words before building anything.** Draft all intros and outro scripts as text, show them together,
   revise, and build the slides only after approval.

### 2. Intro: Hello, Why it matters, The easy way through

| Part | Job | Length | Example (Version Control with Git) |
|---|---|---|---|
| Hello | A short greeting, nothing more, worded differently in each video; it starts with Hi, Hello or Hey (the checker warns otherwise) | One sentence, six words at most | "Hi there." |
| Why it matters | A concrete situation the learner will meet, and what it costs or risks | 2 to 4 short sentences | "Most of us have a folder like this somewhere: report, report final, report final two, and one called final real. Nobody remembers which one works. Now add a coding agent that can change five files in a few seconds, and it gets messy quickly." |
| The easy way through | The fix is smaller than it sounds: what the video gives, in plain words, and the example it uses | 2 to 3 sentences | "Version control sorts that out. We keep one folder, Git keeps a history of every change, and we can always go back. It's less work than it sounds, and VS Code already has it built in." |

- The intro ends on the solution. Do not hand over to scene 1 with "Let's start": scene 1 already opens that way.
- Format notes in the file: speaker full screen; delivery "relaxed and conversational, like explaining something to a
  colleague"; any pronunciation the speaker needs.
- File: `<video>/intro_outro/Segment{N}_intro.txt`, from `knowledge/templates/intro-template.txt` (STRUCTURE block with the three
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
- Do not repeat the main video's closing line word for word: the outro restates the principles in new sentences.
- No commentary phrases ("we can see", "as shown"): say what happens ("Git shows it"). *(checker: ERROR)*

On-screen rules (`writing.md`, "On-screen text"):
- Title "Key principles"; grey tagline = the video's title.
- **No digits on the cards.** `writing.md` allows digits in on-screen text; the outro cards are the exception: the
  checker fails a digit or a dash in a card head or body, so spell numbers out there too.
- Card **head**: a label of 2 to 5 words, no full stop, 30 characters at most.
- Card **body**: one complete sentence, capital first, full stop last, 75 characters at most. A sentence cannot start
  with a lowercase command, so write "Running git add picks the changes..." rather than "git add picks...".
- Card wording reuses the voice-over's key words, so reader and listener meet the same terms.
- Known / unknown labels: 22 characters at most ("Emma's repo" / "Any project folder").

Layout (1920 x 1080, GL template; coordinates are fixed in the generated `scenes.js`):
- Cards: x 100 to 1290, 140 high, 32 apart, from y 225 (three cards are centred on the same band).
- Known to unknown: centred on x 1585, y 250 to 640.
- **PIP placeholder: a gray box at x 1450 to 1920 and y 820 to 1080 (470 x 260), flush with the bottom-right edges,** black at 20% opacity (#CCCCCC on white), the same box as the slide template's master. It is on screen for the whole outro; the avatar PIP is laid over it later. Keep everything else clear of it.
- Colours from `GL.C` only; green appears once, on the check, because it means "done".

Motion (anchored to subtitle lines with `h.seg`, so the picture follows the voice):
- Each card fades in and rises 24 px over 0.7 s on its line. Two cards on one line: `p1+p2@0.8`.
- Known card rises in; the arrow draws, then the three stacked cards arrive 0.2 s apart.
- Output: the cards' blue outlines fade in and the check fades and drops in. Never scale an SVG group with CSS here: it
  scales from the canvas origin and flies off screen (caught by `verify.py check` as OUT OF AREA).

Voice: same Edge voice and rate as the main video (default `en-US-AndrewMultilingualNeural`, `+0%`). If the speaker
records the outro in their own voice, use the outro script text and mute this track; the cards will then need retiming.

## How to make them

The segment's worker writes both, next to the segment, as part of the segment (the profile's `intro_outro: true` makes
them required: `check_animate.py` fails a segment without them).

1. **Write** `segment{N}/intro_outro/Segment{N}_intro.txt` (from `knowledge/templates/intro-template.txt`) and
   `segment{N}/intro_outro/outro.yaml` (from `knowledge/templates/outro-example.yaml`; `module`, `segment` and `video_title` come
   from the segment spec and can be left out). Check the intro on its own:

   ```
   python backend/engine/intro_outro.py check-intro <segment>/intro_outro/Segment{N}_intro.txt
   ```

2. **Build** the segment as usual. The build checks both files (an error in either stops it), puts the blank intro
   first and the outro last, voices the outro with the segment's Edge voice, and writes the animation of both to
   `scenes/intro_outro.js` (generated; never edit it):

   ```
   python backend/engine/build_scenes.py   <segment>
   python backend/engine/check_animate.py  <segment> --review
   python backend/engine/verify.py check   <segment>/Segment{N}_video.html <segment>/scenes/script.json
   python backend/engine/generate_scene_video.py <segment>          # narrated MP4 + SRT, intro and outro included
   ```

3. **Look** at the intro and the outro's last frame:
   `python backend/engine/verify.py at <html> <segment>/scenes/script.json shots.png intro:0:5 outro:<last line>:3`.
   The intro is plain white (no logo, title or footer); the outro shows every card, the check mark on the stack, and the
   gray PIP box in the bottom-right corner with nothing over it.
4. **Approve** at gate 2 with the segment: the user reads the intro text and watches the outro inside the video.
5. **Hand over** with the segment: `Segment{N}_video.html`, `.mp4`, `.srt`, and `intro_outro/Segment{N}_intro.txt` for
   the speaker. The subtitles start after the intro slot, because the intro is spoken on camera.

A stand-alone outro video is still possible (`python backend/engine/intro_outro.py outro <folder> --build`, with a
full `outro.yaml` in that folder), but the usual output is the one combined video.

Accepted warning on an outro: "no top-level motif". Anything else gets fixed.

## Folder layout

```
segment{N}/
  segment{N}.yaml, scenes/scenes.js      the segment (worker's files)
  intro_outro/
    Segment{N}_intro.txt                 the speaker reads this on camera; sets the blank slot's length
    outro.yaml                           the outro: cards, known/unknown labels, voice-over cues
  scenes/intro_outro.js                  generated by build_scenes.py: the blank intro and the outro animation
  Segment{N}_video.html / .mp4 / .srt    ONE video: blank intro, the segment, the outro
```
