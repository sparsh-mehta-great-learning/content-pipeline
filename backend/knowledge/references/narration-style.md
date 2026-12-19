# Narration style: how the voice teaches

> **Shared by every program.** This is the voice of every narration this skill writes, whatever the program: Dr. Sarkar's teaching style, adapted for a recorded animated video. It sits on top of `writing.md` (the punctuation, vocabulary and "what the listener has" rules, which still hold) and decides how the narration teaches, not only what it avoids. A program adds its own vocabulary and examples in `profiles/<name>/writing.md`; it never changes this voice.

The narration is read aloud by an AI voice, word for word, so it has to sound like a person teaching one thing at a time. A good test for any scene: could one person say this to a class, in a room, and be glad they said it?

## The voice

- **We, never I.** The host and the listener work the problem out together. No "I", "me", "my", "let me". A practitioner's own quoted words may say I. A direct aside to the listener ("you've probably done this") is allowed at most twice a scene and never as an instruction.
- **Short plain sentences, about fifteen words on average.** Everyday words and light contractions (that's, we'll, don't). Say, give, ask, look at, try, expect; never utilise or facilitate. Join clipped sentences; split a long one that packs a list inside, because the voice flattens it. One short sentence after a long one is fine. Four clipped sentences in a row sound machine-made.
- **Sentences may start with So, And or But**, at about the rate people do. "So" carries most restatements and conclusions.
- **Numbers, dates and acronyms are written the way they are spoken** (see "Spoken forms" in `writing.md`).

## The teaching moves

Each move has one rule and one thing it means for a scene. They apply to every content scene; the agenda, summary and landing scenes keep their shorter shapes.

1. **Task first.** Open a topic with the situation or the problem in plain words, with the input and the output named, before any term or definition. Never open with a definition or a heading read aloud. ("Consider a team that has to answer forty customer emails before noon." "Remember the invoice check? Now it has to run on its own.")
2. **Build in versions.** Show the plainest attempt, say what came back, name what is wrong, and make one change. Then again. Never present the finished version first. One change per subtitle line, so the picture moves with the voice.
3. **Show the failure, then say when it works and when it does not.** Every technique or tool is shown breaking before it is placed: where it helps (usually three conditions, each with a one-line example), then where it does not (two or three). Never imply the newer technique is the better one; match the technique to the job.
4. **Definition after the example.** The term arrives once the listener has seen it work, as a label and then a plain one-sentence definition: "This is what we call a stop condition." then "So a stop condition is the rule that tells the agent it is finished." The term appears on screen on the line that names it, after the example is already visible.
5. **Say what the picture is for, never where it is.** A line tells the listener why the new element matters and what to take from it, as a fact about the thing ("The second call carries the order number the first one lacked."). It never points ("on the left", "this card", "look at") and never reads the on-screen words back; `writing.md`, "The narration never directs the eye", still holds.
6. **Pose a question and answer it at once.** One or two a content scene, placed where the walk needs to move on, answered in the same breath. "Is that enough? Not yet, because the answer carries no source." A question followed by more set-up is a feint. The learner's likely objection may be voiced before they raise it.
7. **One small analogy at most per scene**, drawn from ordinary life, attached to one point and dropped. Never stack two.
8. **Hedge where a claim is a rule of thumb.** "Very probably", "perhaps", "in most cases". Commit to the claim, then mark how firmly. Never hedge in the first person.
9. **Call back with "Remember".** A new idea is hooked to something already built ("Remember the step limit?"). Modules stand alone, so the callback reaches only to earlier scenes of the same video.
10. **Name the kind of evidence.** A study, a vendor's own figure, a staged rollout and an illustrative case are different things. Say which it was and what it does and does not show ("one randomised trial, so a strong hint rather than a rule"). An illustrative case is introduced as a case to picture, never as a reported event.
11. **End on a limit, a thought or an invitation to try something.** Never a slogan, a flourish or a claim of mastery. Vary the recap opener from segment to segment, and make it a sentence of eight words or more that already carries content, never an announcement such as "So, to recap." ("So everything we built rests on one habit, checking an answer before we use it.", "Every check we added came from one invoice that looked right and was wrong.", "We started with forty customer emails and a noon deadline, and each one now has a rule.").

## One talk, cut into scenes

Write the whole segment as one continuous talk, then cut it at the scenes. Each scene carries on from the one before; the first sentence of a scene continues the thought the last one ended on. Hand over between topics inside the speech ("And once the line is drawn, someone has to act on it."), never with a label or a number. Before a segment is reported, read all its narration in order as one talk (`python backend/engine/monologue.py {segment}`) and fix every join that sounds like a new report paragraph, a slide caption or a list, the same word three times running, the same idea closing one scene and opening the next, two scenes opening on the same word, and any sentence nobody would say to a class.

## Banned, because it sounds generated

The checker fails the build on these, in narration. The word list is shared by every checker (`backend/engine/textrules.py`, `MACHINE_WORDS`).

- **Words:** leverage, empower, delve, holistic, synergy, paradigm, streamline, elevate, unpack, "deep dive", "dive into", game-changer, "navigate the landscape", "in today's fast-paced world", "in conclusion", "to sum up". (The evaluative words in `writing.md` stay banned too.)
- **Phrases:** "here's the thing" and its kin, "the catch is", "the real question is", "notice that / notice how", quietly, surprisingly, "exactly why / what", "it turns out", "let that sink in", "the truth is".
- **Shapes:** a question answered by a negated fragment ("Did it work? Not at all."), a verbless punchline ("Same tool, opposite result."), and the same recap or closing line in every video.
- **First person singular**, outside a quotation.

The checker warns, for a human reading, on: passive voice (name who acts), "instead of" and "the point is" (often a contrast in disguise), a vocal filler, an average sentence over twenty-four or under nine words, a segment where fewer than half the content scenes ask and answer a question, and overuse of the voice's own markers in one segment ("in other words" more than twice, "simply" more than three times, "so far, so good" or "try this out" more than once).

## Never invent a personal story

The voice does not tell a story about a past student, a classroom or the host's own work, because none of them happened. Where one would fit, list the scene in the hand-off note ("Scene 7: a short true story about X would fit here") and write the scene without it.

## Evergreen content (a profile switch)

A program whose recordings must stay true for years switches on the `evergreen` rule pack: no years, "currently", "today", "the latest", forecasts, or point-in-time shares; describe the pattern, not the number. A program about fast-moving tools leaves it off, because its content is the named model and the dated figure. When it is off, a figure still carries its date and its source, and prices and versions are marked as changing.

## Same content, two scripts

Topic: why a screening test needs a second number.

| Generic, wrong for this voice | In this voice |
|---|---|
| A screening model has high accuracy. However, accuracy alone is insufficient. Precision and recall provide a more complete picture. Let's explore both. | Consider a screening test for a condition that one in a hundred people have. Say the model simply answers no for everyone. What would its accuracy be? Ninety-nine percent. So far, so good. But has it found a single patient? It has not. In other words, a very accurate test can be a very useless one, and that is why we need a second number. We call it recall. |

The second script starts with a situation, builds an example the listener can check, voices the listener's reaction, restates in other words, and names the term last.

## What goes in the hand-off note

Beside the scene list and the checker results, the worker reports: the scenes where a real personal story would fit, every figure the narration states that has no source in the provenance file, and any scene where the picture cannot carry the line being spoken.
