# Module inputs: {Unit} {N}, {UNIT NAME}

Profile: {profile}. Copy this file to `{unit}/module-inputs.md` when the programme has no master sheet (otherwise `backend/engine/intake.py sheet` writes it from the sheet row) and fill every section. Replace "Week" in the headings with the profile's `unit` when it differs. Delete the guidance lines in braces as you fill them. Check the result with `python backend/engine/intake.py check --profile {profile} {unit}/module-inputs.md`.

This file is the source of truth for the run. The plan follows it, never the sheet or the briefs. When a gate decision changes an outcome or a topic, the skill proposes the edit to this file and makes it once approved.

## Week

{N}

## Week name

{UNIT NAME}

## Prerequisites

{Optional: what learners already know before this unit (earlier units, a course they completed), one line each. The videos build on it and never re-teach it; segment 1 says it in one sentence. Delete the section when the profile's `prerequisites` already covers it.}

- {what the learner already knows}

## Learning outcomes

{One line each, numbered "1 - ". Each names something a learner can do or say afterwards, concrete enough to check. Every outcome is taught in a video or carried by a named deferred item.}

After this week, a learner can:

1 - {outcome}
2 - {outcome}

## Conceptual topics

{One line per topic, numbered "1 - ". Each topic becomes one video, in the order listed. Name the subtopics after a colon, separated by semicolons; every subtopic gets a scene. A topic with no colon has its subtopics drawn from the briefs. Name each framework, test and rule by the exact words the programme uses.}

1 - {topic}: {subtopic}; {subtopic}; {subtopic}
2 - {topic}

## Tools

{The products the unit names, comma-separated, or "none".}

{tool}, {tool}

## Hands-on exercises

{One section per deferred heading in the profile's `inputs.deferred`, each item numbered "1. Title". The video reads only the titles and gives them no scene; another process builds them, so any further lines under a title (function, problem, data, action, output) are kept for that process.}

1. {Exercise title}
