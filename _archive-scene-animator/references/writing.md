# Writing guide

> **Animated pipeline.** This is pulse-module's writing guide, copied unchanged; a change to a shared rule is made in both. Read "slide text" as the on-screen text of a scene, and "the slide" as the scene. Where it names `check_segment.py` or `build_segment.py`, the animated pipeline runs `scripts/check_animate.py` and `scripts/build_scenes.py`, which apply the same narration rules. Two rules do not apply here: the avatar block (there is no avatar) and the digit ban in a slide's first eight words (it existed for Whisper slide alignment). Subtitle lines also follow `subtitle-writing.md`.

Every word this skill produces follows this guide: the reconciliation file, the segment plan, the review sheet, slide text, narration, provenance notes, and prose replies to the user. The first section applies to all of them. The later sections apply to slide text and to narration, which are read by two different people: a reader who sees the slide with the sound off, and a listener who hears the narration and looks wherever they like. Each half must work for its reader alone.

## Every deliverable

**Dashes.** Em dashes are banned everywhere, for any reason. En dashes are banned in normal writing; the one permitted use is a spaced last resort when a structural break cannot be resolved by commas, semicolons, colons or parentheses, and then it has exactly one space on each side. Hyphens are for compound words only (well-being, tool-agnostic), never to separate clauses, add emphasis or mark a break in thought. Prefer restructuring the sentence to any dash. Commas, semicolons, colons and parentheses do the jobs dashes used to do.

**Active voice**, unless it is grammatically impossible.

**Wry, subtle wit.** Dry understatement where it fits. No flowery speech, loud humour or performative cleverness.

**No contrastive constructions.** Not "this isn't X, it's Y", not "not X but Y", not "not just X". No rhetorical negation to build up to a point. State what the thing is and move on.

| Weak | Strong |
|---|---|
| This isn't a tool problem, it's a process problem. | This is a process problem. |
| Module 4 is not a walkthrough; it's a build. | Module 4 is a build. |

**No rhetorical feints.** No set-ups, throat-clearing or phrases that dress a statement before delivering it.

**No evaluative filler.** No subjective qualifiers or value judgments unless directly quoting someone. The checker fails on: impressive, powerful, robust, seamless, seamlessly, transformative, exciting, cutting-edge, game-changing, game changer, revolutionary, remarkable, incredible, stunning, groundbreaking, unprecedented, breathtaking, amazing. Replace the adjective with the fact that earned it.

**No framing of the reader's input.** Never open a reply with a phrase that frames the user's idea as significant, thought-provoking or novel. Engage with the content.

**Direct statements.** Short, declarative sentences. Do not build to a point through conditional clauses when one statement will do.

**Brevity and signal density.** Every sentence earns its place. Prefer the shorter version. Do not repeat content in different forms for emphasis.

**Continuity with the user's register.** When the user has established a format, cadence or register in their own writing or in prior outputs, preserve it. Do not drift into generic AI register.

**Formatting.** Tables and structured headers are used wherever the document is defined around them: plans, reference guides, the review sheet, slides. Do not strip structure from a deliverable that calls for it, and do not add it elsewhere. Icons, emoji and marketing flourishes (badges, banners, callouts that add no information) are not used anywhere; visuals are diagrams, schematics, plots and tables. Visual chunking (boxes, highlighted blocks) appears only where a guide in this skill specifies it.

## Plans and provenance notes

The reconciliation file, the segment plan and the review sheet follow the rules above and are written for the person who approves the module. They may use design vocabulary (experience, gap, mechanism, click, landing, hook, beat) freely; that vocabulary never reaches narration (see "Narration: what the listener has").

A brief passage is always cited by its first few words, never by a section heading. Deep research tools do not follow strict section rules, so headings vary by tool and by run; the opening words of a passage do not.

## Slide text

A reader with the sound off must understand every part of the slide without the narration. The builder refuses a spec that breaks these rules and names the slide and the field; the checker fails a deck that carries them.

- **Heads are labels.** Head bands on cards, cells and columns, and the heads of list items, carry a label of two to five words with no full stop. They are the only labels on a slide.
- **Everything else is a complete sentence with a full stop.** Card bodies, cell bodies, list item bodies, bullets, artifact callouts, two-number labels, the pivotal statement and its consequence, the flow footer, the landing text, every milestone label, the stat caption and the takeaway band. Each starts with a capital and ends with `.`, `!` or `?`.
- **Never "Label: value".** Not "OpenAI: yes." and not "What the model receives: every word on the page." Write the sentence.
- **Never a bare quote.** A quotation on a slide carries, in the same sentence, who said it and what follows from it: "Brave's answer is to treat every page as untrusted, because the browser's own rule never failed." A quotation alone, however good, says nothing to a reader who does not know why it is there.
- **The takeaway band** is one complete sentence of six words or more, about 100 characters at most, that a reader understands alone. Not a fragment ("none, none, everything"), not a label with a colon ("What changes: ..."), not a bare quote. In the spec it is a plain string.
- **Table cells** are phrases of one line ("No, none of our logins"), never a bare word repeated down a column ("none / none / everything"). The checker warns on a one-word cell outside the first column and fails a cell written as "Label: value".
- **Slides are not terse.** Within the 90-word body ceiling, a card-style slide carries at least the floor for its layout (the floor table is in `slide-elements.md`, "Word budget"). Cards with a lede and two body sentences each, or a 2x2 with one or two sentences per cell, sit between floor and ceiling. A one-line card that leaves the reader guessing is the defect this rule exists for. Never meet the ceiling by cutting sentences down to labels, and never by dropping the source or the caveat; split the slide or move detail into narration instead.
- **Numbers on slides** may use digits ("3 billion", "8 September 2026"). Any slide that carries a digit in its text or narration needs a `sources` list (see `provenance.md`).
- **Dates on slides** are "March 2025" or "8 September 2026", with no ordinal suffixes. Timeline rails carry month and year; a pivotal moment carries day, month and year.
- **Model and product names** appear exactly as the vendor writes them.
- **MONITOR captions** start with the word MONITOR. The builder adds the prefix when the spec forgets, and the checker fails a caption that lacks it.

## Narration: voice

The narration is read by a text-to-speech voice, one call per segment, under this instruction from `scene-animator/pipelines/generate_video.py`:

> Speak like a podcast host thinking out loud with a colleague. Warm, conversational, unhurried. Use natural micro-pauses between phrases. Let sentences breathe. Avoid announcer cadence or formal narration. Emphasize the idea, not the word. Open every narration as if continuing a conversation already in progress, not announcing the start of one. Keep your voice consistent across the entire narration. Treat the whole narration as one continuous thought, delivered at a steady, even, relaxed pace.

Write for that voice. Sentences that read well on a page and sound wrong when spoken are the most common defect. Read every paragraph aloud once before you commit it.

**The narration speaks as we.** First-person plural throughout: we, our, us, let's. The host and the listener are working the problem out together, and the pronoun says so. Two exceptions, and only these:

- A personal anecdote shifts to **I**, with real feeling, for as long as the anecdote lasts ("I have done this myself, and I will admit the part I never checked").
- A direct aside to the listener may use **you**, at most twice in a slide, and never as an instruction. "You've probably done this" is an aside. "You should check" is an instruction; write "we check".

The checker warns when half the slides of a segment have no first-person plural, and when one slide uses you or your three or more times outside quotation marks.

**Business framing is constant.** Every mechanism is told as a decision, a cost, a stake or a risk: what someone chose, what it cost them, what was exposed, what a mistake would have reached. Developer and implementation framing (how the request is serialised, which API the extension calls, what the mount does) is out, even on technical topics; the engineer in the audience gets the specifics through the exact figure and the named mechanism, told in terms of consequence.

| Implementation framing | Business framing |
|---|---|
| The extension uses Chrome's debugger interface, so it gets the DOM, network requests and click events. | The extension works inside the browser we already have open, so a wrong click costs us whatever that browser is signed into. |
| Cowork's local mode runs in a Linux VM with a writable VirtioFS mount to the host. | We connected one folder for the agent to work on. That folder was the door to the whole Mac. |
| The classifier reviews the tool call before execution. | The gate catches the action at the moment before it runs, and never the reading that produced it. |

**Register.** The narration is one person talking to another, and people do not speak in finished prose. Allow one or two of these per paragraph, never more:

- Contractions: it's, that's, doesn't, we've.
- A sentence that starts with And, So, or But.
- A one- or two-word sentence after a long one. "It never needs to."
- A word restated for weight: "the same session, the same cookie".
- A direct aside to the listener: "you've probably done this" (within the limit above).

Not allowed: self-corrections and restarts ("the browser keeps, sorry, the browser holds", "or rather", "let me be exact", "well, the cost is", a trailing ellipsis), fillers, stage laughter, or anything the TTS instruction already supplies (pauses, emphasis). A spoken slip written on purpose reads as a slip; write the sentence right the first time. The checker warns on the marker phrases. No SSML, no stage directions; pacing comes from punctuation, where a full stop is a breath and a comma a shorter one.

**No mannered prose.** Mannered prose substitutes metaphor and flourish for direct statement: "a dial worth turning" for "a parameter worth varying", "this point earns its keep" for "this point still matters", "whose keys are in it" for "which accounts it is signed into". The phrase exists to display the writer, and a metaphor drags in connotations you did not choose. When a literal phrase is available, use it. This is different from the concrete experience a segment opens on ("the approved image that had to be redone because one word changed"), which is literal description and stays.

**Shape.** One paragraph per slide, no line breaks inside it. 150 words per minute. Sixty to one hundred and fifty seconds per slide, so 150 to 375 words; a `landing` slide may run shorter. Under eight minutes per segment, at least three. Short sentences are deliberate; a long sentence signals continuous flow. Vary them.

## Narration: openers

The video pipeline locates each slide in the audio by matching the slide's opening words against the transcript. Two hard rules follow, and the checker fails the build on either: no digit in the first eight words of a slide's narration, and no two slides in a segment open with the same five words.

Those rules have produced a defect of their own: workers write a label to be distinctive ("Four rows of vendor results.", "Now the word separate.") and the result sounds like a machine reading captions. Distinctiveness is satisfied by any ordinary sentence about the slide's substance, because the content words differ from slide to slide. So:

- The first sentence of every slide is a complete spoken sentence of at least eight words, with a subject and a verb. It continues the thought the previous slide ended on. If it could serve as the slide's title, rewrite it.
- Never a label ("Four rows of vendor results") and never a topic announcement ("Now the word separate", "Next, the numbers"). Never an opener that directs the eye ("Put the two messages side by side", "Here is the walk itself").
- No rhetorical question as the first sentence of the module.
- Never open a slide on a product, company or person name. The pipeline anchors its match on the first word, and speech recognition mishears or drops unusual names ("Wireflow, a software company, ran" was heard as "the software company ran", and the build failed). Open on ordinary words and bring the name in a few words later: "The run we follow comes from a software company called Wireflow".

The checker warns on an opener under eight words, ending with a colon, announcing a topic, or directing the eye. Before and after:

| Written as a label | Spoken as a sentence |
|---|---|
| Four rows of vendor test results. Anthropic's pilot ran... | The vendors have measured this themselves, and each row cost someone an admission. Anthropic's pilot ran... |
| Now the word separate, which this module has leaned on since its first segment. | We've been leaning on the word separate since the start, so it's worth asking what it actually promises. |
| Three shapes, and the middle one only makes sense once you have the two ends. | Let's build the three shapes up as a decision about where our accounts sit, starting from the two ends. |

## Narration: substance

The narration carries the explanation; the slide is the picture the listener looks at while hearing it. Put on the slide the thing the learner needs to see to follow the spoken sentence: the two options, the number, the date, the four names, the object. Put in the narration the cause and effect, the caveat, the aside. A slide that could be read aloud as the narration has too much on it. A sentence that describes the slide instead of the substance has nothing to say; cut it and write what the slide is pointing at.

**The narration never directs the eye.** It does not say where on the slide to look, name a part of the slide, or arrange things "side by side". No rail, card, column, cell, band, row, node, panel, grid; no left, right, top, bottom, middle; no "on the slide", "the next slide", "here is the walk"; no slide furniture as the subject of a sentence ("the table holds", "the band captures"); no element at a position ("the line at the bottom"). The listener hears what is true and looks where they like. The checker fails the build on this vocabulary.

| Directs the eye | States the substance |
|---|---|
| Read the top rail first. Anthropic released Fable five on the ninth of June. | The products came first. Anthropic released Fable five on the ninth of June. |
| Start with the left card. When a separate browser opens, nothing comes across. | When a separate browser opens, cloud or local, nothing comes across from our device. |
| On the left is what we asked for. On the right is what the stranger wrote. | We asked for a summary, four words. The stranger's comment asked for something else. |
| No vendor publishes this list; the third column is where it came from. | No vendor publishes this list. It came out of the failures we have just watched. |
| Put the two messages side by side and the trouble is easier to see. | The reason the model listened comes down to who was talking, and it could not tell. |
| The fourth cell is the one to watch. | The fourth claim is a caution, and it is the one that costs us if we miss it. |

**Examples get the full account.** When a slide carries an example, the narration tells who did what, what happened, and what it cost, with the real number when the briefs have one. "A product manager handed an agent a task and came back later" is a passing mention. "A product manager at Rimo handed Claude in Chrome an advertising campaign, came back two hours later to a setup sixty to seventy percent done, and never checked which accounts that browser had been signed into for those two hours" is the account. If the source has a figure, it is spoken.

**Frameworks are built, not described.** A grid, table, list or flow is narrated as its construction: each part introduced with the failure, decision or reason that produced it, in order, so the listener could rebuild the framework from the narration alone. The beat this serves, and the worked example of the difference between describing and building, are in `narrative-arc.md`, "Mechanism, one link at a time".

**Keep the concrete framings** the briefs supply: the named person, the exact figure, the practitioner's own phrase (marked exact or paraphrase in provenance), and what it cost.

**A name travels with its affiliation, and a lesser-known person is spoken as a role.** A listener has heard of a company, a product or a public figure; they have not heard of most newsletter writers, bloggers, podcasters or individual developers, and a name they do not know gives them no reason to listen. So narration names a person only when the name itself carries weight (a founder of the product, a vendor's engineer or executive, a named research group), and always with the affiliation in the same sentence: "Kenny Rogers at OpenRouter", "Nandakishor Mukkunnoth, who founded Convai", "James Russo, an engineer at HeyGen". Everyone else is spoken by role and outlet, or by the company they work for when the briefs give one: "the writer of the MarTech AI newsletter", "a creator who publishes AI content tutorials", "one of the hosts of the Syntax podcast", "a software company called Wireflow". Pseudonyms and handles are never spoken. Slide text may keep a lesser-known name only with its affiliation in the same sentence ("Charlie Hills, who writes the MarTech AI newsletter, ..."); provenance keeps every name.

**Each slide has a job in the arc** (see `narrative-arc.md`): name a situation, add one causal link, change the meaning of something already said, give one small thing to do. Write the job; never name it (see the next section).

**Audience vocabulary.** If a term needs a glossary entry, it is the wrong term. Replace file names, infrastructure terms and jargon with what they do. The engineer in the audience still gets the specifics through the exact figure and the named mechanism.

## Narration: what the listener has

The learner has the video and nothing else. Not the briefs, not the plan, not the provenance file, not the slide notes, not this skill. Every sentence is written for that person. The checker fails the build on the vocabulary below; the rule behind each list is the thing to learn.

**Findings are spoken, sources are not.** State the fact. Never say where it came from in generic terms: no brief, account, report, source, record, documentation, write-up, "the primary sources", "all three", "one of them", "the record says", "unreconciled", "single-source". The learner cannot open any of those, so the reference carries nothing. A specific public actor may be named when the naming is itself the point: "Anthropic's own announcement gives the twenty-sixth", "Brave's researchers wrote". That is a fact about the world, not about our research.

**Contested and single-source claims.** Take the side recorded in the spec's `side_taken` and state it plainly. The uncertainty is carried by the MONITOR caption on the slide and by the provenance file, which the auditor reads. When two readings genuinely must both be heard, because two named parties disagree in public, name the parties: "Anthropic says X. Perplexity's spokesperson says Y." Never "one says X, another says Y".

| Written for the auditor | Written for the listener |
|---|---|
| One brief dates the Cowork browser to the twenty-seventh; Anthropic's own announcement says the twenty-sixth, and that is the date on the slide. | Anthropic shipped it on the twenty-sixth of August. |
| That count comes from one brief and will change. | That count changes with each extension version. |
| No vendor publishes these three shapes as a taxonomy; all three briefs arrived at the same synthesis. | No vendor uses these three names. They are the shapes the products fall into. |
| Two of the three research briefs behind this module went to the primary sources and found two different kinds of failure. | There are two different kinds of failure here, and the difference decides what we should be paying for. |
| Each product date rests on a single brief, so verify the top rail before publishing. | (deleted; the MONITOR caption carries it) |
| Both statements sit in the record, unreconciled, so the flag on this slide asks you to check before you repeat either. | Brave says the hole stayed open. Perplexity says user data was never at risk. |

**Design vocabulary stays in the plan.** Experience, gap, mechanism, click, landing, hand-off, hook, takeaway, module close, arc, beat, reversal: these are how a segment is built. None of them is spoken as a name for what the narration is doing. The click happens in the listener's head; the narration states the changed meaning and moves on. "That is the click for this segment" is the defect this rule exists for.

**Segments have no numbers.** Live modules show titles only: the cover carries the module title and the segment title, and the narration refers back by content ("earlier, when the Comet chain reached Gmail") or by title, never "segment three" or "the third segment". "This segment", "this module", "the next segment" and "the previous segment" are fine.

**Instructions to the auditor live on the caption and in provenance.** "Verify", "before publishing", "check", "MONITOR", "the production build", "re-run against the current build": if a sentence would only make sense to the person checking the deck, delete it.

**Hands-on exercises are built separately.** The narration may say what the learner can now do. It never describes, runs or refers to a hands-on exercise, and the words "hands-on" never appear on a slide or in narration.

**Production vocabulary** never appears in narration: brief, briefs, reconciliation, provenance, MONITOR, "the slide says" and its kin, "flagged on this slide". The word brief as an adjective ("a brief pause") trips the scan; choose another word.

## Spoken forms

- Dates: "the eighth of September, twenty twenty-six"; "March twenty twenty-five".
- Numbers: "fifty percent", "three billion", "one point four percent", "two to four times". Never "50%" or "2x" in narration; the checker warns on any digit in narration.
- Product names: write them as spoken and add a pronunciation line to the voice notes: "GPT-Image-2.5 is read G P T Image two point five". Names such as Flare or Sunburst that are ordinary words need a line saying so.
- Currency: "fifteen hundred dollars a month", "eight cents per session hour".
- Acronyms: spelled out on first use in the module, then the acronym as letters if it is spoken that way in practice.

## Voice notes block

Every spec carries `voice_notes`, two lines or more, which the pipeline appends to the TTS instruction quoted above:

1. Pace and tone in one line ("Conversational pace, a host thinking aloud. Plain sentences, no rush.").
2. Pronunciation of every proper noun and model name in the segment.
3. Number and date reading conventions used in the segment.

## Hand-offs

Each segment's last sentence points forward in one clause without announcing ("which is where the next segment starts" is fine; "in the next segment we will" is not). It refers to the next segment by content or title, never by number. The module's last segment ends on the landing, with no forward pointer.

## What the checker enforces

`scripts/check_segment.py` scans the built deck and the narration file. The scan is case-insensitive and applies inside quotations too. When a practitioner's exact quote contains a banned word, paraphrase it and mark the paraphrase in the provenance row, or pick a different quote. The build exits 1 on any error; the worker also clears every warning except a `landing` slide under sixty seconds.

| Rule | Level | Applies to | Section |
|---|---|---|---|
| Em dash or en dash | error | narration and slide text | Every deliverable |
| Contrastive construction ("not just X", "isn't X, it's Y", "rather than just", "not about X but Y", "less about X, more about Y") | error | narration and slide text | Every deliverable |
| Evaluative filler, the listed words | error | narration and slide text | Every deliverable |
| Production vocabulary (brief, reconciliation, provenance, MONITOR, verify as an instruction, before publishing, publish date, flag on this slide, the production build) | error | narration | What the listener has |
| Generic source reference ("one report says", "the primary sources", "one of them says", "the record says", "unreconciled", "single-source") | error | narration | What the listener has |
| Arc vocabulary spoken as a name ("the click for this segment", "that is the landing", "the hand-off", "the module close") | error | narration | What the listener has |
| Numbered segment ("segment three", "the third segment", "segment number") | error | narration | What the listener has |
| Eye direction (directive plus slide part, positional part, ordinal part as subject, clause opening on a position, "side by side", furniture as subject, the word slide, element at a position) | error | narration | Substance |
| "hands-on" or "hands on" | error | narration and slide text | What the listener has |
| Digit in the first eight words of a slide | error | narration | Openers |
| Two slides open with the same five words | error | narration | Openers |
| Segment over eight minutes at 150 words per minute | error | narration | Voice, "Shape" |
| Takeaway band not one sentence of six or more words, or "Label:", or a bare quote | error | slide text | Slide text |
| Body line without a terminal stop, without a capital, opening "Label:", or a bare quote | error | slide text | Slide text |
| Milestone label or stat caption without a terminal stop | error | slide text | Slide text |
| Table cell written as "Label: value" or a bare quote | error | slide text | Slide text |
| MONITOR source without a MONITOR caption | error | slide text | Slide text |
| Opener under eight words, ending with a colon, a topic announcement, or an eye-direction opener | warning | narration | Openers |
| Self-correction or restart marker ("sorry", "or rather", "let me be exact", mid-sentence "well,", an ellipsis) | warning | narration | Voice, "Register" |
| First-person plural absent from half the slides | warning | narration | Voice |
| "you" or "your" three or more times on one slide, outside quotation marks | warning | narration | Voice |
| Slide narration under 60 or over 150 seconds | warning | narration | Voice, "Shape" |
| Digits anywhere in narration | warning | narration | Spoken forms |
| Body text over 90 words | warning | slide text | Slide text; `slide-elements.md`, "Word budget" |
| Card-style slide under its body-word floor | warning | slide text | Slide text; `slide-elements.md`, "Word budget" |
| Body line under five words; one-word table cell outside the first column | warning | slide text | Slide text |

`scripts/build_segment.py` refuses, before any deck exists, the slide-text shapes marked error above, a slide with digits and no `sources`, and any shape that would enter the avatar block or cross the canvas edge.
