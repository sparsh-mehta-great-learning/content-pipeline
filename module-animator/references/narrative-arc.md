# Narrative arc guide

> **Shared by every program.** In this skill each planned slide becomes one animated scene (`scene-design.md`); read "slide" as the scene. Audience, the module-close readers, the deferred work and the runtime limits come from the profile (`profiles/<name>/profile.yaml`).

A segment teaches one conceptual topic to the profile's audience, who meet it for the first time. It moves through the same beats every time: start from something the learner has experienced, say what the segment will do, define the terms, build the idea one link at a time with an example told in full, deliver a click when the evidence has one, then gather what was established and end smaller than you started.

The arc orders the slides inside a segment and fixes the first and last minute of the module. It does not decide how many segments a module has or what each one teaches; the unit's topics do that (see `segment-planning.md`).

## The beats

### 1. Experience, then a gap (the cover)

Never start with the concept or the definition. Start with something the learner has seen, done, or felt, described concretely enough to picture: the policy question that came back with invented detail; the weak list that said "accurate, well-cited and professionally formatted"; the one chat thread used all week. Then open the gap: the question the experience raises that the learner cannot yet answer.

Tests. The first sentence of narration names a situation, not a product or a term. A manager could nod at it. The gap is a question the segment will answer, stated or implied, before the first definition appears. The words experience and gap are never spoken.

### 2. Agenda

Three to five things the segment will do, each a short sentence with a verb: define, build, compare, decide, check. Each item names its object, so the slide stands alone with the sound off: the item that promises definitions lists every term the teaching slide defines ("Define project, memory and security boundary"), never a count ("Define four terms"). The agenda promises the teaching; it does not preview conclusions. Its narration runs 20 to 60 seconds, continues the gap the cover opened, and says why the order makes sense.

Tests. Every agenda item is delivered by a later slide, in the same order. The definitions item names the same terms, in the same order, as the slide that defines them. The narration opens with a full sentence that continues the cover, never "Here is the agenda".

### 3. Teaching: define before use

The first content slide after the agenda defines the terms the segment will use, in plain words, with what each one does for the learner's work. A topic named "Introduction to X" gets a formal definition, and if the field has a standard distinction (a workflow against an agent, sorting against producing), the definition is drawn against it.

Tests. No term appears in narration before the slide that defines it. Each definition is one or two sentences a learner could repeat to a colleague.

### 4. Mechanism, one link at a time

Most of the segment lives here. Cause and effect, in the order a careful person would need to follow it, one causal link per slide. The learner should feel they are working it out alongside the narrator. Keep the briefs' concrete framings: the named study, the exact figure, the practitioner's own phrase, and what it cost. Tell it in terms of the learner's work, as decisions, costs, stakes and risks (`writing.md`, "Narration: voice").

An **example** slide carries the full account: who did what, what happened, what it cost, with the real number when the briefs have one. The program's own examples come first, told as plain cases with no label saying where they came from. An illustrative scenario from a brief is introduced as a case to picture. An example is told in the documents and situations the audience works with (the profile's `writing.md` says which).

A **framework** slide (a grid, a table, a list, a flow) is narrated as its construction: each part is introduced with the failure, decision or reason that produced it, in order, so the listener is building it with us rather than being shown it finished. "Five lines make up the context block" describes; "tone follows from who reads it, so the first line names the audience" builds.

Tests. Each mechanism slide adds exactly one link the previous slide did not have. Removing any one slide breaks the chain. An example names a cost or a number. A listener could rebuild a framework from the narration alone, with the reason for each part.

### 5. The click, when the evidence has one

The moment when what the learner thought was happening turns out not to be what is happening. Reasoning models were meant to check facts, and the vendor's own card shows the newer one inventing more facts about people. A long thread feels like context, and it costs more and performs worse.

The click is earned by the mechanism and sourced from the briefs; reconciliation lists the candidates under "genuine reversals". When a topic has no real reversal, there is no click and the mechanism runs into the summary. A manufactured click is worse than none.

Tests. The click restates something from earlier in the segment with the meaning changed. It cites a passage in a brief. The narration never says click, reversal, or turn; it states the changed meaning and moves on.

### 6. Summary, then land smaller than you started

The summary slide gathers what the segment established in three to five sentences, each one a claim the learner could now explain, in the order the segment taught them. Its narration runs 20 to 60 seconds: it restates the points as connected thought, never as a list read aloud, and its last sentences carry the landing beat, one small practical tip or dry observation, and the one-clause hand-off to the next segment by content or title.

Tests. Every summary point was taught on an earlier slide; nothing new appears. The closing narration contains one concrete action or observation and no "transform", "future", "journey", or "power". The words summary, landing, takeaway and module close are never spoken.

## Runtime budget per segment

| Beat | Slides | Share of the segment |
|---|---|---|
| Experience and gap | the cover | 12 to 15% |
| Agenda | one, short | about 8% |
| Teaching and mechanism | three to five | 55 to 65% |
| Click | one, when the briefs support it | 12 to 15%, otherwise folded into the mechanism |
| Summary and landing | one, short | about 10% |

## How the arc sits across a module

- Segment 1 opens on the shared experience. Its cover's subtitle is the experience line. Its agenda follows, then the module objectives slide, then the formal introduction to the module's subject.
- Every segment runs its own arc and ends on its summary, whose last sentence hands off to the next segment by content or title, never by number; live modules show titles only.
- The module's strongest reversal goes wherever its topic sits. Do not move it to the end.
- The final segment ends: summary, module close (the big idea stated once, three one-line takeaways, one for each reader in the profile's `module_close_readers`), then the `landing` slide. The landing is the last thing heard, may run under sixty seconds, and has no forward pointer.
