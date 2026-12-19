# Segment planning guide

The briefs decide the module's shape: how many segments, what each one does, how many slides each holds, which layout carries each slide. Sameness produced by content is correct. Sameness produced by template is a defect. Read every brief in full, as free text. Deep research tools do not follow strict section rules, so never look for a heading by name; find the material by what it says, and cite a passage by its first few words, never by a heading (`writing.md`, "Plans and provenance notes").

## Step 1: reconcile the briefs

Before planning, write `{release}/plan/reconciliation.md`. It is the provenance source every worker reads.

Sections:

1. **Claims in every brief.** Facts all briefs state. Confirmed by agreement.
2. **Claims in two briefs.** Likely sound; note which brief lacks it.
3. **Claims in one brief.** Keep when the claim has substance and a source. Mark the brief.
4. **Contradictions.** Where briefs disagree on a number, a date, or a reading. Keep both sides verbatim. Do not resolve.
5. **MONITOR flags.** Every time-sensitive claim any brief flagged, with the claim text. Add any pricing, limit, or availability claim the briefs did not flag but should have.
6. **Genuine reversals.** Places where the material overturns an expectation: a contradiction with the vendor's account, a number that undercuts the hook, a practitioner test that changes what the release is for. Candidates for the click.
7. **Hook and value proposition.** Supported or unsupported by the retrieved material, with the evidence.

No merged prose brief is written. Workers read the raw briefs plus this file.

## Step 2: shape sheet

Record these signals in a short table at the top of the plan. Everything downstream reads from it.

| Signal | What to extract | What it decides |
|---|---|---|
| Framework cardinality | how many distinct parts the core idea has (2, 3, 4, 5, 6, none) | slide count for the mechanism; which layouts are in or out (a 2x2 needs exactly four peers) |
| Chronology | dated events, how many, how many threads | whether a timeline is earned, one rail or two, or a single pivotal moment |
| Binaries | genuine either/or contrasts (zero, one, two) | whether a trade-offs segment exists and whether a third option exists |
| Worked example | a concrete case that demonstrates the idea | whether a demonstration segment or slide is possible |
| Tensions and costs | whether the costs need their own act | trade-offs as a segment, a slide, or absent |
| Reversal | the strongest genuine reversal from reconciliation | where the click lands |
| Experience | the situation the learner has lived that the module opens on | the first slide of segment 1 |
| Audience | the three segments (engineer, manager, early-career) and the vocabulary ceiling | layer of abstraction; terms that need a glossary are wrong for this audience |

## Step 3: spine

A module is a sequence of segments. Each segment is a self-contained video with its own deck and narration, under 8 minutes of speech at 150 words per minute, and at least 3 minutes.

Segment count comes from the shape, not from a fixed number. Most modules land between three and five. Fewer than three usually means the content is one segment of a larger module. More than five usually means two modules. Justify the count in one line per segment: "segment job <- the brief content it carries".

A segment job is sound when it carries one idea-cluster with a clear entry and exit, fits the runtime, and can be titled in two to four words. Two unrelated jobs in one segment: split. Under three minutes: fold into a neighbour.

Jobs are named from the content. A non-exhaustive palette: orientation, origin, deep dive, single mechanism, landscape, process walkthrough, trade-offs, decision, objections, risks and safeguards, worked example, synthesis. Reach past the list whenever the briefs call for something not on it. Include a costs segment only when the costs are substantial; otherwise one slide.

Titles: two to four words drawn from the content. Across a release, do not let titles fall into one template.

Hands-on exercises are planned and built by a separate process. When the briefs or the value proposition describe a hands-on (a page to prepare, a tool to run, an outcome to observe), record it in the plan under "Deferred to the hands-on" with the brief passage that describes it, and give it no slide and no narration. The video may say what the learner will be able to do; it does not run, describe or refer to the exercise. A segment whose only job would be the hands-on does not exist in the video.

## Step 4: slides and the arc

Inside each segment, order slides by the four beats in `narrative-arc.md`. For every slide record: beat, content signal, layout (by trigger, see `slide-elements.md`), what goes on the slide, which brief passages the narration draws on (quote the first few words of the passage; do not cite a heading), and the provenance level (3 briefs, 2, 1, contradicted, MONITOR).

Layout is chosen by content signal, never by the job or the position. Within a segment, vary the layout when the parts differ in kind. If three consecutive slides would all be two cards, one of them is really an object or a figure.

The final segment carries the module-close block: the big idea in one sentence, three one-line takeaways (what a working engineer, a non-technical manager, and an early-career learner can now do), and the landing line.

## Step 5: write the plan

Use `assets/segment-plan-template.md`. The plan goes to the user for approval before any segment folder exists. When the module title or the hook are not evident from the briefs, ask for them at the same time.

## Validity checks before presenting the plan

- Every segment traces to a shape-sheet signal.
- Every slide names a brief passage, not a heading.
- Segment 1 slide 1 names an experience, not a product.
- Exactly one `landing` layout, on the module's last slide. Every segment still closes on a landing beat (`narrative-arc.md`, "Land smaller than you started").
- Every MONITOR claim placed on a slide is marked MONITOR in the plan.
- No slide and no narration line carries a hands-on exercise; anything hands-on is under "Deferred to the hands-on".
- Runtime per segment between 3 and 8 minutes at 150 words per minute, estimated from the slide count at 60 to 150 seconds per slide.
