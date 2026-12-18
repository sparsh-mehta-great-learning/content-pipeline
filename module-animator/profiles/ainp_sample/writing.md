# Writing additions: AINP v2

Read after `references/writing.md`. These rules hold for AINP only. The rule packs `course_label` and `dev_format` in `profile.yaml` make the checker enforce the last two.

## Agent, not assistant, for delegated work

The course is about agents, and "assistant" carries a chat connotation. Use "assistant" (or "chat assistant") only for plain chat: one message at a time, nothing read beyond what is pasted, no actions. Anything that reads files, works inside a project, remembers across chats, saves, sends or reports on its own checks is an "agent". Before agents are defined, say "model" or "chat assistant", whichever is literally true. This applies to on-screen text and narration alike.

## Illustrative scenarios

The briefs mark most worked examples as illustrative. Narration introduces those as a case to picture ("Picture an accounts-payable lead who..."), never as a reported event. Named studies and vendor figures are told as fact. The course framework's own examples come before any illustrative scenario a brief wrote.

## Enterprise file formats only

The audience works in Word documents, spreadsheets, slide decks, PDFs, emails, shared folders and chat. Examples on screen and in narration use those. Developer formats (markdown, JSON, YAML, XML, HTML, code blocks, `.md` files) never appear, even when a brief's example uses one: "Do not use markdown" becomes "Do not use bullet points", a JSON summary becomes a summary table in a spreadsheet, a markdown memo becomes a Word memo. The checker fails on these words (rule pack `dev_format`), in narration and on-screen text.

## Course conventions are stated, never labelled

Many rules the module teaches come from the course's own framework and have no outside source (a test, a line budget, a decision tree). On-screen text and narration state them as practice and get to the point: "One question sorts the work", "The list runs five to seven lines". They never say the course's, this course, the course framework, the framework's, rule of thumb, or no outside source names this, and no caption exists only to say so. When a named outside source backs the rule, name it directly ("Anthropic calls this its golden rule"). The status of each convention (partly supported, course convention) lives in reconciliation section 7 and in the provenance file. The checker fails on this vocabulary (rule pack `course_label`), in narration and on-screen text, captions included.

The word "brief" as a business document ("a decision brief") trips the production-vocabulary scan; say memo, summary or one-pager.
