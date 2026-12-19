# Narrative arc guide

> **Shared by every program.** In this skill each planned slide becomes one animated scene (`scene-design.md`); read "slide" as the scene. Audience, the module-close readers, the deferred work and the runtime limits come from the profile (`profiles/<name>/profile.yaml`).

A segment teaches one conceptual topic to the profile's audience, who meet this topic for the first time and have already completed its prerequisites (see "What the learner already knows"). It moves through the same beats every time: start from something the learner has experienced, say what the segment will do, define the terms, build the idea one link at a time with an example told in full, deliver a click when the evidence has one, then gather what was established and end smaller than you started.

The arc orders the slides inside a segment and fixes the first and last minute of the module. It does not decide how many segments a module has or what each one teaches; the unit's topics do that (see `segment-planning.md`).

## The storyline

Every video tells one story, from the first sentence of the cover to the last sentence of the summary. The story follows someone the audience recognises (a person, a team, a document they work on) who is trying to get something done; the topic is what they need to get it done. The plan names the story once, and the spec carries it as `storyline` (`follows`, `situation`, `anchors`: the names the narration keeps using).

- The cover opens the story: the situation, and the problem it runs into. That problem is the gap.
- Each teaching scene moves the story one step: the story reaches a point where it needs the next idea, the scene teaches the idea, and the same sentence or the next one applies it back to the story. A definition is drawn from what the story's people are doing; a mechanism step is a step the story takes.
- The click, when there is one, is a turn in the story: what the people believed turns out not to be what happens.
- The summary resolves the story: what the people now do differently, in the order the video taught it.
- Other cases (a named study, a vendor's figure) are welcome when they serve the story, and each one is tied back to it before the scene ends ("for the claims team, that means ..."). A video never switches to a second story halfway.
- The same names, numbers and situation hold from scene to scene: if the team saves four hundred hours on the cover, it is four hundred hours in the summary.
- Across a module, keep the same people and situation from one video to the next where the topics allow, so each video picks up where the last left off. Each video still names its people and situation in its first scene, so it can be watched alone.

Tests. Every story scene (the cover, every teaching scene and the summary) names someone or something from the storyline's anchors (`check_animate.py` warns when one does not). Read only the first and last sentence of each scene in order: they tell one continuous story.

## What the learner already knows

The learner has done the prerequisites: the profile's `prerequisites`, the module inputs' Prerequisites section when it has one, and every earlier unit of the programme. The video builds on that and spends its time on the topic.

- At the start of the module, segment 1's cover says once, in one sentence, what the learner already knows, and moves straight on to the topic: "We already know how an agent plans its steps and calls its tools, so we can go straight to judging whether it did the job well." ("As you already know how agents work, ..." is also fine.) No other scene and no later segment recaps the prerequisites.
- Terms from the prerequisites are used as known, never defined again. A term the topic gives a new meaning is defined, with the new meaning.
- No background or history scene for what the learner already has ("what is an agent", "a short history of AI"). That time goes to the topic's own mechanism and examples.

Tests. Segment 1's cover has one sentence with "already" that names the prerequisite knowledge (`check_animate.py` warns when the spec or profile names prerequisites and it is missing). No scene's job is a prerequisite. The definition scene defines only terms that are new to the learner.

## The beats

### 1. Experience, then a gap (the cover)

Never start with the concept or the definition. Start with something the learner has seen, done, or felt, described concretely enough to picture: the policy question that came back with invented detail; the weak list that said "accurate, well-cited and professionally formatted"; the one chat thread used all week. Then open the gap: the question the experience raises that the learner cannot yet answer.

Tests. The first sentence of narration names a situation, not a product or a term, and opens the storyline. A manager could nod at it. In segment 1, a sentence soon after says what the learner already knows ("What the learner already knows"). The gap is a question the segment will answer, stated or implied, before the first definition appears. The words experience and gap are never spoken.

### 2. Agenda

Three to five things the segment will do, each a short sentence with a verb: define, build, compare, decide, check. Each item names its object, so the slide stands alone with the sound off: the item that promises definitions lists every term the teaching slide defines ("Define project, memory and security boundary"), never a count ("Define four terms"). The agenda promises the teaching; it does not preview conclusions. Its narration runs at most 60 seconds, continues the gap the cover opened, and says why the order makes sense.

Tests. Every agenda item is delivered by a later slide, in the same order. The definitions item names the same terms, in the same order, as the slide that defines them. The narration opens with a full sentence that continues the cover, never "Here is the agenda".

### 3. Teaching: define before use

The first content slide after the agenda defines the terms the segment will use that are new to the learner (prerequisite terms are used, not defined), in plain words, with what each one does for the learner's work and for the storyline's people. A topic named "Introduction to X" gets a formal definition, and if the field has a standard distinction (a workflow against an agent, sorting against producing), the definition is drawn against it.

Tests. No term appears in narration before the slide that defines it. Each definition is one or two sentences a learner could repeat to a colleague.

### 4. Mechanism, one link at a time

Most of the segment lives here. Cause and effect, in the order a careful person would need to follow it, one causal link per slide. The learner should feel they are working it out alongside the narrator. Keep the briefs' concrete framings: the named study, the exact figure, the practitioner's own phrase, and what it cost. Tell it in terms of the learner's work, as decisions, costs, stakes and risks (`narration-style.md`, "The voice").

An **example** slide carries the full account: who did what, what happened, what it cost, with the real number when the briefs have one. The storyline is the first example; another case comes in only to serve it and is tied back to it in the same scene. The program's own examples come first, told as plain cases with no label saying where they came from. An illustrative scenario from a brief is introduced as a case to picture. An example is told in the documents and situations the audience works with (the profile's `writing.md` says which).

A **framework** slide (a grid, a table, a list, a flow) is narrated as its construction: each part is introduced with the failure, decision or reason that produced it, in order, so the listener is building it with us rather than being shown it finished. "Five lines make up the context block" describes; "tone follows from who reads it, so the first line names the audience" builds.

Tests. Each mechanism slide adds exactly one link the previous slide did not have, and moves the storyline one step. Removing any one slide breaks the chain. An example names a cost or a number. A listener could rebuild a framework from the narration alone, with the reason for each part.

### 5. The click, when the evidence has one

The moment when what the learner thought was happening turns out not to be what is happening. Reasoning models were meant to check facts, and the vendor's own card shows the newer one inventing more facts about people. A long thread feels like context, and it costs more and performs worse.

The click is earned by the mechanism and sourced from the briefs; reconciliation lists the candidates under "genuine reversals". When a topic has no real reversal, there is no click and the mechanism runs into the summary. A manufactured click is worse than none.

Tests. The click restates something from earlier in the segment with the meaning changed. It cites a passage in a brief. The narration never says click, reversal, or turn; it states the changed meaning and moves on.

### 6. Summary, then land smaller than you started

The summary slide gathers what the segment established in three to five sentences, each one a claim the learner could now explain, in the order the segment taught them, and resolves the storyline: what its people now do differently. Its narration runs at most 60 seconds: it restates the points as connected thought, never as a list read aloud, and its last sentences carry the landing beat, one small practical tip or dry observation, and the one-clause hand-off to the next segment by content or title.

Tests. Every summary point was taught on an earlier slide; nothing new appears. The closing narration contains one concrete action or observation and no "transform", "future", "journey", or "power". The words summary, landing, takeaway and module close are never spoken.

## Runtime budget per segment

| Beat | Slides | Share of the segment |
|---|---|---|
| Experience and gap | the cover | 12 to 15% |
| Agenda | one, short | about 8% |
| Teaching and mechanism | at most `content_scenes_max` minus one, the click included (the cover counts toward the profile's cap; segment 1's objectives list does not) | 55 to 65% |
| Click | one of the teaching scenes, when the briefs support it | 12 to 15%, otherwise folded into the mechanism |
| Summary and landing | one, short | about 10% |

## How the arc sits across a module

- Segment 1 opens on the shared experience. Its cover's subtitle is the experience line. Its agenda follows, then the module objectives slide, then the formal introduction to the module's subject.
- Every segment runs its own arc and ends on its summary, whose last sentence hands off to the next segment by content or title, never by number; live modules show titles only.
- The module's strongest reversal goes wherever its topic sits. Do not move it to the end.
- The final segment ends: summary, module close (the big idea stated once, three one-line takeaways, one for each reader in the profile's `module_close_readers`), then the `landing` slide. The landing is the last thing heard, may run under sixty seconds, and has no forward pointer.
