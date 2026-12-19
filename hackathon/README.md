# Agent Evals: hands-on tracks

Interactive companion to the 18-video Agent Evaluations course. Open `index.html` in any browser. It is one self-contained file (fonts, background, trace pack and code inlined) on the GL look used by `module-animator/`: 1920x1080 stage, `bg.png`, Montserrat, the `GL.C` palette.

## The three tracks

| Track | What the learner does | State |
|---|---|---|
| 1. Exercises | One no-code exercise per video, each with a starter file (`track1/starters/`) | All 18 playable; 18 is a brief that opens the simulator |
| 2. Launch meeting (Video 7) | Talks a clinic operations lead through a launch decision in open-ended chat, with hint chips | Playable: 5 questions, path debrief, replay |
| 3. Clinic simulator | Configures the booking agent with 9 buttons, runs a mission, evaluates, fixes, re-runs, writes a release memo | Mission 1 playable end to end on engine B; missions 2 to 5 previewed |

A fourth tab shows the shared trace pack: 40 recorded runs of Mira, the made-up Maple Grove clinic's booking agent, with a mock booking database and expert labels.

## Track 2: open-ended chat over a state machine

The learner types free text. Behind it, each question has five tracks (1 best, 2 partial, 2 tempting misconceptions) and the meeting has three hidden states (strong, mixed, weak), giving 13 nodes. A reader maps each reply to one track:

- Default: an offline cue matcher (`classifyOffline` in `tracks/track2.js`). Each track lists cue groups; the track matching the most groups wins. A tie makes Jordan ask "which do you mean?"; two unclear replies in a row surface the five readings as suggestions.
- Every reply shows "Read as: ..." with a "Not what I meant" control, so a misread costs nothing.
- Live option (OpenAI): run the page from `server.py` with a key in `hackathon/.env` (see below). The model picks the track and writes Jordan's reaction, keeping the scripted facts. Any error falls back to the cue matcher, and the reader line under the chat says which one is active.

Scoring: best 20, partial 10, misconception 0 per question, plus 5 for a best reply while the meeting is in the weak state.

## Engine B (simulated behaviour engine)

`engine/engine-b.js`. Five task families (simple booking, reschedule, edge case, attack, cancel), each with failure modes whose probability each button raises or lowers. Seeded: the same seed gives the same patient and the same dice under any configuration, so versions compare on identical tasks. The trace pack is engine B's output at fixed seeds with every button off.

Traps the engine produces on its own: a lucky first run, right outcome with wrong process, an all-green dashboard (Mira claims success on every run), a fix that breaks something (ignoring note instructions drops step-free access), and cost blow-ups (larger model, cost cap).

## Files

| Path | Role |
|---|---|
| `kit/kit.js`, `kit/chat.js`, `kit/kit.css` | New interactive constructs: card, button panel (help and cost per button), transcript, metric tiles, run strip, dialogue node, chat, sort, quiz, score ring, event log |
| `engine/engine-b.js` | Engine B and the trace pack builder |
| `tracks/track1.js`, `track2.js`, `track3.js` | The three tracks |
| `data/trace-pack.json` | 40 runs, mock database, tag list, expert labels |
| `track1/starters/*.md` | Starter file per exercise (also downloadable in the page) |
| `server.py` | Local server: serves the page and runs the OpenAI reader for Track 2 |
| `build.py` | Assembles `index.html` from `index.src.html` and the files above |
| `tools/gen_trace_pack.py`, `tools/qa.py` | Regenerate the pack; headless check with screenshots to `qa/` |

## Running with the LLM reader

```
copy hackathon\.env.example hackathon\.env     # then put your key in OPENAI_API_KEY
python hackathon/server.py                       # open http://127.0.0.1:8765
```

The key stays in `.env` (git-ignored) and in the server process. The page calls `/api/track2` on the local server; the server calls OpenAI. The server listens on 127.0.0.1 only and refuses to serve `.env` or `.py` files. Opening `index.html` directly still works, with the offline reader. Optional settings: `OPENAI_MODEL` (default `gpt-6-luna`), `OPENAI_BASE_URL`, `PORT`.

## Build and check

```
python hackathon/build.py --pack --starters   # needs playwright for --pack and --starters
python hackathon/tools/qa.py home t1 t2 t3 pack    # screenshots in hackathon/qa/, prints JS errors
```

The page opens on **Start here**: the story (clinic, Mira, Jordan, the learner as eval lead), the dashboard-versus-experts gap, and a four-step path that follows the videos: Exercises 1 to 7, the launch meeting (after Video 7), Exercises 8 to 17, the clinic simulator (after Video 18). Each exercise ends with a Next button along the same path. Progress is kept in the browser (`localStorage`).

Deep links: `index.html?ex=12` opens exercise 12. `?tab=` takes a tab id (`home`, `ex`, `meeting`, `sim`, `pack`) or its index, 0 to 4.

## Writing

Learner-facing text follows the house writing style and the Dr. Sarkar voice: we speak to you, task first, questions answered at once, no contrastive constructions, no dashes. The build fails if an em or en dash reaches `index.html`.

## Open items

- Learners in the platform or on a standalone link? The file works in both; logging today is a JSON download (`K.events`).
- Missions 2 to 5 and the live or hybrid run modes (options A and C) are build phase 2 and 3.
- Video lengths for the canonical doc are still missing.
