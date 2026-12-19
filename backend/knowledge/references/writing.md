# Writing guide

> **Shared by every program.** This is the narration style for every module this skill builds, whatever the program. How the narration teaches (task first, build in versions, failure beat, definition after the example, questions answered at once, endings) is in `narration-style.md`, read after this file. A program adds only its own vocabulary and examples, in `profiles/<name>/writing.md`. In the animated pipeline each planned slide is one scene: read "slide" as the scene, and "slide text" as the scene's on-screen text (its title, tagline, labels, cards and captions). `backend/engine/check_animate.py` applies the narration rules; the on-screen rules are checked by eye on the contact sheets (`visual-qa.md`).

Every word this skill produces follows this guide: the reconciliation file, the segment plan, the review sheet, on-screen text, narration, provenance notes, and prose replies to the user. The first section applies to all of them. The later sections apply to on-screen text and to narration, which are read by two different people: a reader who sees the slide with the sound off, and a listener who hears the narration and looks wherever they like. Each half must work for its reader alone.

## Every deliverable

**Dashes.** Em dashes are banned everywhere, for any reason. En dashes are banned everywhere in narration, subtitles and on-screen text, with no exception; the checker fails them. In the other deliverables (plans, notes, replies) the one permitted use is a spaced last resort when a structural break cannot be resolved by commas, semicolons, colons or parentheses, and then it has exactly one space on each side. Hyphens are for compound words only (well-being, tool-agnostic), never to separate clauses, add emphasis or mark a break in thought. Prefer restructuring the sentence to any dash. Commas, semicolons, colons and parentheses do the jobs dashes used to do.

**Active voice**, unless it is grammatically impossible.

**Wry, subtle wit.** Dry understatement where it fits. No flowery speech, loud humour or performative cleverness.

**No contrastive constructions.** Not "this isn't X, it's Y", not "not X but Y", not "not just X". No rhetorical negation to build up to a point. State what the thing is and move on.

| Weak | Strong |
|---|---|
| This isn't a tool problem, it's a process problem. | This is a process problem. |
| Module 4 is not a walkthrough; it's a build. | Module 4 is a build. |

**No rhetorical feints.** No set-ups, throat-clearing or phrases that dress a statement before delivering it.

**No evaluative filler.** No subjective qualifiers or value judgments unless directly quoting someone. The checker fails on: impressive, powerful, robust, seamless, seamlessly, transformative, exciting, cutting-edge, game-changing, game changer, revolutionary, remarkable, incredible, stunning, groundbreaking, unprecedented, breathtaking, amazing, innovative. It warns on great, terrific, fantastic and best-in-class, which are sometimes plain description. Replace the adjective with the fact that earned it. The lists live in one place, `backend/engine/textrules.py` (`EVALUATIVE`, `EVALUATIVE_SOFT`, and `MACHINE_WORDS` for the machine-sounding words in `narration-style.md`, "Banned"), so every checker gives a word the same severity.

**No framing of the reader's input.** Never open a reply with a phrase that frames the user's idea as significant, thought-provoking or novel. Engage with the content.

**Direct statements.** Short, declarative sentences. Do not build to a point through conditional clauses when one statement will do.

**Brevity and signal density.** Every sentence earns its place. Prefer the shorter version. Do not repeat content in different forms for emphasis.

**Continuity with the user's register.** When the user has established a format, cadence or register in their own writing or in prior outputs, preserve it. Do not drift into generic AI register.

**Formatting.** Tables and structured headers are used wherever the document is defined around them: plans, reference guides, the review sheet, slides. Do not strip structure from a deliverable that calls for it, and do not add it elsewhere. Icons, emoji and marketing flourishes (badges, banners, callouts that add no information) are not used anywhere; visuals are diagrams, schematics, plots and tables. Visual chunking (boxes, highlighted blocks) appears only where a guide in this skill specifies it.

## Plans and provenance notes

The reconciliation file, the segment plan and the review sheet follow the rules above and are written for the person who approves the module. They may use design vocabulary (experience, gap, agenda, mechanism, click, summary, landing, beat) freely; that vocabulary never reaches narration (see "Narration: what the listener has").

A brief passage is always cited by its first few words, never by a section heading. Deep research tools do not follow strict section rules, so headings vary by tool and by run; the opening words of a passage do not.

## On-screen text

A reader with the sound off must follow every scene from its title, tagline, labels and subtitles. The picture carries the idea; the subtitle carries the sentences. Check every rule below on the contact sheets before reporting a segment. (`scene-kinds.md`, "On-screen text", has the same limits from the design side.)

- **Labels are one to four words, with no full stop,** and reuse the narration's own key words, so the picture and the voice name a thing the same way. A label sits beside the object it names. They are the only text on most scenes.
- **The list scenes (`agenda`, `list`, `summary`, `close`) hold short phrases of up to eight words,** one per line, that name their objects.
- **At most one sentence besides the subtitle**: a takeaway tile, a short quote, or a caption. It is a complete sentence with a capital and a full stop, never a paragraph.
- **Never "Label: value"** on screen (the MONITOR caption is the one place a label and a colon are allowed). Name the object with a label and let the narration give the value, or draw the value as the object.
- **Never a bare quote.** A quotation carries, in the same sentence, who said it and what follows from it: "Anthropic's advice is to show the prompt to a colleague with little context, because a confused colleague means a confused model."
- **A takeaway tile**, when a scene has one, is one complete sentence of six words or more, about 100 characters at most, that a reader understands alone.
- **A table or list holds at most five rows** (six for the module objectives list), every cell a phrase of one line.
- **Numbers on screen** may use digits ("3 billion", "8 September 2026"). Any scene that carries a digit in its text or narration needs a `sources` list (see `provenance.md`).
- **Dates** are "March 2025" or "8 September 2026", with no ordinal suffixes.
- **Model and product names** appear exactly as the vendor writes them.
- **MONITOR captions** start with the word MONITOR. The worker draws the caption in `scenes.js` (`scene-design.md`); check it on the sheets. Before release, each MONITOR caption is either rewritten as a learner-facing caption starting "Note:" (set in blue), keeping only what helps the learner, or removed when nothing in it does; the full flag stays in provenance.
- **The agenda names its terms.** An agenda item that promises definitions names every term it will define, so a reader with the sound off knows what is coming: "Define foundation model, token, next-token prediction and hallucination." Never "Define four terms the explanation depends on". The other items name their object the same way: "Compare ChatGPT, Claude and Gemini on memory", never "Compare the tools".
- **No stale text.** Everything on screen belongs to what the voice is saying now or to the picture being built, in the narration's words; what the voice has finished with is dimmed or gone; no template or placeholder text (`scene-design.md`, "No stale text").
- **Captions and notes carry a fact.** A caption gives a source, a date, a caveat or a MONITOR flag that a reader needs. It never exists to say where a rule came from inside the program; delete that caption, and leave the slot empty when nothing else belongs there.

## Subtitles

The subtitle lines are the narration, cut for reading. The cues of a scene, joined in order, are its narration word for word.

- **Each cue is one subtitle line of 70 characters or fewer**; the checker fails a longer one. Cut at a sentence or clause break, never mid-phrase, and never shorten a sentence to make it fit: split it into two lines instead.
- **Every line carries a beat**, the visual change it triggers, so the picture moves with the voice.
- **Typographic quotes and apostrophes** (’ “ ”), never straight ones; no arrow glyphs; no dashes.
- **Spoken forms**: numbers, dates and currency are spelled as the voice says them (see "Spoken forms"), because the subtitle shows what the voice says.

## Narration: openers

No two scenes in a segment open with the same five words; the checker fails the build on it. (The slide pipeline also banned a digit in the first eight words, for audio alignment. Every subtitle line here is timed by its own voice, so that rule does not apply.)

Distinct openers have produced a defect of their own: workers write a label to be distinctive ("Five lines of context.", "Now the word goal.") and the result sounds like a machine reading captions. Distinctiveness is satisfied by any ordinary sentence about the slide's substance, because the content words differ from slide to slide. So:

- The first sentence of every slide is a complete spoken sentence of at least eight words, with a subject and a verb. It continues the thought the previous slide ended on. If it could serve as the slide's title, rewrite it.
- Never a label ("Five lines of context") and never a topic announcement ("Now the word goal", "Next, the numbers"). Never an opener that directs the eye ("Put the two prompts side by side", "Here is the walk itself"). This holds for agenda and summary slides too: "Here is the agenda" and "To sum up" are announcements.
- No rhetorical question as the first sentence of the module.

The checker warns on an opener under eight words, ending with a colon, announcing a topic, or directing the eye. Before and after:

| Written as a label | Spoken as a sentence |
|---|---|
| Five lines of context, each with a job. Audience comes first... | Everything the model needs to do the work well goes in the middle block, and each line exists because something went wrong without it. Audience comes first... |
| Now the word goal, which we have used loosely until now. | We've been saying goal loosely since the start, so it's worth pinning down what makes a piece of work a goal. |
| Here is the agenda for this segment. | That policy paragraph raises three questions, and we'll take them in the order a careful reader would ask them. |
| To sum up, four points. | So a fluent answer is a guess until we check it, and the rest of what we covered follows from that. |

## Narration: substance

The narration carries the explanation; the slide is the picture the listener looks at while hearing it. Put on the slide the thing the learner needs to see to follow the spoken sentence: the two options, the number, the date, the four names, the object. Put in the narration the cause and effect, the caveat, the aside. A scene that could be read aloud as the narration has too much on it. A sentence that describes the slide instead of the substance has nothing to say; cut it and write what the slide is pointing at.

**The narration never directs the eye.** It does not say where on the slide to look, name a part of the slide, or arrange things "side by side". No rail, card, column, cell, band, row, node, panel, grid; no left, right, top, bottom, middle; no "on the slide", "the next slide", "here is the walk"; no slide furniture as the subject of a sentence ("the table holds", "the band captures"); no element at a position ("the line at the bottom"). The listener hears what is true and looks where they like. The checker fails the build on this vocabulary.

| Directs the eye | States the substance |
|---|---|
| Read the top rail first. OpenAI described oh one in September twenty twenty-four. | The research came first. OpenAI described oh one in September twenty twenty-four. |
| Start with the left card. A task has a known output. | A task has a known output, and the verb we choose decides what we get. |
| On the left is the weak prompt. On the right is the rewrite. | The weak prompt said don't be pushy. The rewrite says what to do instead. |
| The course invented this test; the third column is where it came from. | One question sorts the work: could we write the steps ourselves, and would we want them followed? |
| Put the two answers side by side and the trouble is easier to see. | The model gave a different date each time, and every one sounded certain. |
| The fourth cell is the one to watch. | The fourth claim is a caution, and it is the one that costs us if we miss it. |

**Examples get the full account.** When a slide carries an example, the narration tells who did what, what happened, and what it cost, with the real number when the briefs have one. "An analyst asked an assistant to check some invoices" is a passing mention. "Picture an accounts-payable lead who asks Copilot in Excel to flag duplicate invoices against four criteria, hears that every check passed, then spot-checks five pairs in a fresh session and finds one pair with different vendor IDs, and two credit notes flagged as duplicates of their own invoices" is the account. When the brief marks the case as illustrative, the narration introduces it as a case to picture, never as a reported event. If the source has a figure, it is spoken.

**Frameworks are built, not described.** A grid, table, list or flow is narrated as its construction: each part introduced with the failure, decision or reason that produced it, in order, so the listener could rebuild the framework from the narration alone. The beat this serves, and the worked example of the difference between describing and building, are in `narrative-arc.md`, "Mechanism, one link at a time".

**Keep the concrete framings** the briefs supply: the named person, the exact figure, the practitioner's own phrase (marked exact or paraphrase in provenance), and what it cost.

**A name travels with its affiliation.** A person is named in narration only when the same sentence says where they stand: "Adam Kalai, one of the OpenAI researchers behind the paper", "Ethan Mollick, who studies AI at Wharton", "researchers at Microsoft Research and Salesforce". A bare name gives the listener no reason to listen. When the briefs give no affiliation, drop the name and speak the role: "one developer who teaches these tools", "an independent reviewer", "one independent study". Pseudonyms and handles are never spoken. Slide text and provenance may keep the name.

**Each slide has a job in the arc** (see `narrative-arc.md`): name a situation, add one causal link, change the meaning of something already said, give one small thing to do. Write the job; never name it (see the next section).

**Audience vocabulary.** If a term needs a glossary entry, it is the wrong term. Replace file names, infrastructure terms and jargon with what they do. The specialist in the audience still gets the specifics through the exact figure and the named mechanism.

**The profile's audience sets the vocabulary.** The audience line in `profile.yaml`, and the program's own `writing.md`, say which terms this audience uses and which stay out. Examples use the documents and situations that audience works with.

## Narration: what the listener has

The learner has the video and nothing else. Not the briefs, not the plan, not the provenance file, not the slide notes, not this skill. Every sentence is written for that person. The checker fails the build on the vocabulary below; the rule behind each list is the thing to learn.

**Findings are spoken, sources are not.** State the fact. Never say where it came from in generic terms: no brief, account, report, source, record, documentation, write-up, "the primary sources", "all three", "one of them", "the record says", "unreconciled", "single-source". The learner cannot open any of those, so the reference carries nothing. A specific public actor may be named when the naming is itself the point: "OpenAI's own system card puts it at thirty-three percent", "Anthropic's guidance says". That is a fact about the world, not about our research.

**Contested and single-source claims.** Take the side recorded in the spec's `side_taken` and state it plainly. The uncertainty is carried by the MONITOR caption on the slide and by the provenance file, which the auditor reads. When two readings genuinely must both be heard, because two named parties disagree in public, name the parties: "OpenAI's paper says X. Kalai and Vempala's earlier proof says Y." Never "one says X, another says Y".

| Written for the auditor | Written for the listener |
|---|---|
| One brief names Gems as Gemini's container; Google's later release note says skills replace them, and that is what the slide uses. | Google is replacing Gems with skills, announced on the thirtieth of September. |
| That price comes from one brief and will change. | Prices like these change every few months, so the ratio is the part to remember. |
| No vendor names the one-question test; both briefs trace it to the course framework. | (deleted; the test is stated as practice, and provenance records its status) |
| Two of the three research briefs behind this module went to the primary sources and found two different kinds of failure. | There are two different kinds of failure here, and the difference decides what we should be paying for. |
| Each product date rests on a single brief, so verify the top rail before publishing. | (deleted; the MONITOR caption carries it) |
| Both readings of the cause sit in the record, unreconciled, so the flag on this slide asks you to check before you repeat either. | Rare facts are hard to learn, and the tests reward a guess. Both push the model toward confident errors. |

**Design vocabulary stays in the plan.** Experience, gap, mechanism, click, landing, hand-off, takeaway, module close, arc, beat, reversal: these are how a segment is built. None of them is spoken as a name for what the narration is doing. The click happens in the listener's head; the narration states the changed meaning and moves on. "That is the click for this segment" is the defect this rule exists for.

**Segments have no numbers.** Live modules show titles only: the cover carries the module title and the segment title, and the narration refers back by content ("earlier, when the policy paragraph came back with invented detail") or by title, never "segment three" or "the third segment". "This segment", "this module", "the next segment" and "the previous segment" are fine.

**Instructions to the auditor live on the caption and in provenance.** "Verify", "before publishing", "check", "MONITOR", "the production build", "re-run against the current build": if a sentence would only make sense to the person checking the video, delete it.

**Deferred work is built separately.** Everything the profile lists under `inputs.deferred` (hands-on exercises, live-session case studies, take-home assignments) is planned and built by another process. The narration may say what the learner can now do. It never describes, runs or refers to that work, and the words "hands-on" never appear on screen or in narration.

**Production vocabulary** never appears in narration: brief, briefs, the reconciliation file, provenance, MONITOR, "the slide says" and its kin, "flagged on this slide". The word brief as an adjective ("a brief pause") or as a business document ("a decision brief") trips the scan; choose another word, such as memo, summary or one-pager. A finance reconciliation is fine.

**Program rules.** A profile may switch on rule packs (`rule_packs` in `profile.yaml`) that ban more vocabulary, in narration and on-screen text. Their rules, and the reasons, are in the profile's `writing.md`.

## Spoken forms

- Dates: "the eighth of September, twenty twenty-six"; "March twenty twenty-five".
- Numbers: "fifty percent", "three billion", "one point four percent", "two to four times". Never "50%" or "2x" in narration; the checker warns on any digit in narration.
- Product names: write them as spoken and add a pronunciation line to the voice notes: "GPT-5.6 Sol is read G P T five point six Sol". Names such as Sonnet, Opus or Gems that are ordinary words need a line saying so.
- Currency: "fifteen hundred dollars a month", "eight cents per session hour".
- Acronyms: spelled out on first use in the module, then the acronym as letters if it is spoken that way in practice.
- Pace: 170 words a minute is the planning and runtime figure (the profile's `limits.wpm`; segment caps and scene ceilings use it). Two point four words a second (words / 2.4 + 0.3 s a line) is the subtitle timing floor, the shortest a line may stay up; it is not the speaking rate.

## Voice notes block

Every spec carries `voice_notes`, two lines or more. Edge reads no instructions, so every pronunciation in the notes also goes into the spec's `pronounce` map (`references/scene-design.md`, "Motif and pronunciation"):

1. Pace and tone in one line ("Conversational pace, a host thinking aloud. Plain sentences, no rush.").
2. Pronunciation of every proper noun and model name in the segment.
3. Number and date reading conventions used in the segment.

## Hand-offs

Each segment's last sentence, the end of its summary narration, points forward in one clause without announcing ("which is where the next segment starts" is fine; "in the next segment we will" is not). It refers to the next segment by content or title, never by number. Segments in a module play in order, so this pointer is allowed. The module's last segment ends on the landing, with no forward pointer. The intro and outro text are different: they carry no pointer to another video (`intro-outro.md`).

## What the checker enforces

`backend/engine/check_animate.py` scans the spec's narration and on-screen text, and runs `backend/engine/check_script.py` over the subtitle lines. The scan is case-insensitive and applies inside quotations too. When a practitioner's exact quote contains a banned word, paraphrase it and mark the paraphrase in the provenance row, or pick a different quote. The check exits 1 on any error; the worker also clears every warning or justifies it in the report.

| Rule | Level | Applies to | Section |
|---|---|---|---|
| Segment frame: cover, agenda, content, summary; final segment summary, module close, landing; content scenes over the cap | error | the spec | `segment-planning.md`, "The segment frame" |
| Em dash or en dash | error | narration and subtitles | Every deliverable |
| Contrastive construction ("not just X", "isn't X, it's Y", "rather than just", "not about X but Y", "less about X, more about Y") | error | narration | Every deliverable |
| Evaluative filler, the listed words (the softer words warn) | error | narration and subtitles | Every deliverable |
| Production vocabulary (brief, the reconciliation file, provenance, MONITOR, verify as an instruction, before publishing, publish date, flag on this slide, the production build) | error | narration | What the listener has |
| Generic source reference ("one report says", "the primary sources", "one of them says", "the record says", "unreconciled", "single-source") | error | narration | What the listener has |
| Arc vocabulary spoken as a name ("the click for this segment", "that is the landing", "the hand-off", "the module close") | error | narration | What the listener has |
| Numbered segment ("segment three", "the third segment", "segment number") | error | narration | What the listener has |
| Eye direction (directive plus slide part, positional part, ordinal part as subject, clause opening on a position, "side by side", furniture as subject, the word slide, element at a position) | error | narration | Substance |
| "hands-on" or "hands on" | error | narration | What the listener has |
| A rule-pack hit (the profile's `rule_packs`) | error | narration and on-screen text | Program rules |
| Two scenes open with the same five words | error | narration | Openers |
| Segment over the profile's cap (default eight minutes at 170 words per minute) | error | narration | Spoken forms (pace); the profile's `limits` |
| Subtitle line over 70 characters, straight quotes, logic flow (an answer with no question before it) | error | subtitles | Subtitles; `script-design-principles.md`, "Logic flow" |
| A line without a beat | warning | subtitles | Subtitles |
| First person singular outside a quotation; a machine or marketing word; a generated-sounding phrase or shape (`narration-style.md`, "Banned") | error | narration | `narration-style.md` |
| Passive voice, "instead of" or "the point is", a vocal filler, sentences averaging over 24 or under 9 words, marker overuse ("in other words", "simply"), fewer than half the content scenes posing a question | warning | narration | `narration-style.md` |
| A date, "currently", "today" or a forecast, when the profile switches on the `evergreen` pack | error | narration and on-screen text | `narration-style.md`, "Evergreen" |
| Opener under eight words, ending with a colon, a topic announcement, or an eye-direction opener | warning | narration | Openers |
| Self-correction or restart marker ("sorry", "or rather", "let me be exact", mid-sentence "well,", an ellipsis) | warning | narration | `narration-style.md`, "The voice" |
| First-person plural absent from half the scenes | warning | narration | `narration-style.md`, "The voice" |
| "you" or "your" three or more times in one scene, outside quotation marks | warning | narration | `narration-style.md`, "The voice" |
| Content scene over 90 seconds; `agenda`, `summary` or `landing` over 60 (there is no minimum length) | warning | narration | Spoken forms (pace); the profile's `limits` |
| Digits anywhere in narration | warning | narration | Spoken forms |

`backend/engine/build_scenes.py` refuses, before anything is built, a scene with digits and no `sources`, cue texts that do not join to the narration, and a spec without a known `profile`.
