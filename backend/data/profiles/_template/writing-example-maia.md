# Writing additions: MAIA (Master AI Agents)

> **An example of a filled-in file.** This is the writing-additions file written for MAIA, kept here to show what a
> finished `writing.md` looks like. Start a new program from `writing.md` in this folder, not from this file.

Read after `references/writing.md`. That guide holds the narration style every program shares; this file adds only what is true for MAIA: words the audience uses or avoids, and the kind of example that fits them. No rule pack applies, because MAIA has no `profile.yaml`, so there is no rule section.

## Audience vocabulary

The learners are working professionals: managers, team leads, analysts and product owners at companies. Most have never written code. They direct coding agents and review what the agents produce, so they need to judge an agent's work, not build it by hand. They know business words well and programming words barely at all.

A programming term is spoken only when the segment teaches it. At first use, give what it does in one plain clause, then use the term. After that the term stands alone.

| Keep out | Say instead |
|---|---|
| Repo, repository | The project folder, with its full history of changes (once the segment has taught version control, "repository" is fine) |
| Function, def block | A named set of steps the script can run when it is asked to |
| Parameter, argument | The value we hand to those steps |
| Runtime, execution environment | The machine and settings the script runs on |
| Deploy, ship | Put it in front of real users, or run it on real data |
| Refactor | Rewrite it to be tidier without changing what it does |
| Stack trace | The error message, which shows the path the script took before it failed |
| Boilerplate | The standard setup lines every script of this kind begins with |
| Prompt engineering | Writing the request so the agent has what it needs |
| Hallucination | The model stated something that is not true, in the same confident tone as everything else |
| Token (as a unit of cost or length) | A piece of a word; the model reads and bills in these |
| Latency | How long we wait for the answer |
| Edge case | An unusual input the script was not written for |

Terms the audience already uses, and which stay as written: report, spreadsheet, invoice, vendor, deadline, sign-off, audit, approval, handover, owner, risk, cost. Use them to frame every technical point (see "Audience vocabulary" and "The profile's audience sets the vocabulary" in `references/writing.md`, "Narration: substance").

Two rules specific to this audience:

- Never imply the learner should write the code. The framing is "we ask the agent", "we check what it returned", "we decide whether to run it".
- Commands, file names and code appear on a slide only when the learner will type or read them. Narration never spells out a command character by character; it says what the command does.

## Examples

Worked examples come from ordinary office work, and each one carries a real stake: money, a deadline, a decision made on wrong numbers.

- **Documents.** Monthly expense reports, vendor invoices, purchase orders, sales and customer spreadsheets (CSV or Excel), a contracts list with renewal dates, a weekly status summary. A reader should recognise the file from their own week.
- **Scenarios.** A manager handed a script an agent wrote and asked whether it is safe to run on live data. A team lead whose report script fails the night before it is due. A report that ran cleanly and turned out a week later to carry wrong totals. An analyst who accepted an agent's fix without reading it.
- **Scale.** Small enough to hold in the head: a few dozen rows, three or four vendors, one folder. The learner should be able to check the result by eye.
- **Shape.** Name the person by role, say what they asked for, what came back, and what it cost them. Use the real figure when one exists ("forty-two invoices", "a quarter-end report").
- **One running example per module.** Reuse the same file and the same people across a module's segments, so the learner builds on something already familiar.

Keep out toy examples (Fibonacci, to-do lists, foo and bar, a pet-name class), examples drawn from game development or web front ends, and any example whose stakes the audience cannot picture.
