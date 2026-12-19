# Prompt template: goal or task, context, success criteria

Every prompt this skill writes for another agent (the worker briefs at dispatch, a fresh worker's brief at gate 2, any re-brief with amendments) uses the programme's prompt template, the one the AINP v2 course teaches (`AINP v2 Prompt Template.md`). Three blocks, in this order:

```
GOAL or TASK
What the agent should accomplish, in one or two sentences.
If it is a goal, add the stopping condition and the hand-back trigger.

CONTEXT
Audience: who reads or receives the output.
Situation: why this matters, what happens next, and any stakes.
Role and voice: the perspective and register to write in.
References: the exact files to rely on, and nothing else.
Outputs: what the agent writes, saves or runs, and where.

SUCCESS CRITERIA
5 to 7 lines, most important first, each answerable yes or no in under a minute.
Restate any stopping condition as a check.
Last line: the delivery criterion (format, length, and where the result lands).
```

## Rules for this skill's prompts

- **A worker brief is a goal.** The route depends on what the worker finds (checker output, contact sheets), so the first block states the outcome, the stop ("stop when the checks are clean and every sheet passes"), and the hand-back. Workers cannot ask questions, so the hand-back is "record it under plan deviations in the report", never "ask".
- **Five to seven criteria.** Rules the checkers already enforce stay in the reference files and in the checker; a criterion names the check that must pass, not every rule behind it. When a brief needs more than seven hard constraints, the job is two prompts.
- **Each line is checkable by looking, counting or running a command.** "check_animate.py reports no errors" is a criterion; "the narration is good" is not.
- **References are exact paths.** Absolute paths to the inputs file, the plan, reconciliation, the briefs, the profile's `writing.md` and the skill's references, and the instruction to rely on nothing else.
- **Phrase constraints positively** where a positive form exists: "write numbers as spoken" works better than "no digits".
- **The delivery line is last** and names the report's length and contents.
- **Never let a worker grade its own output as the final check.** The main agent re-runs every check at step 8 and reads every sheet; the human audits at gate 2.
