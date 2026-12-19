# Claude Code entry point

`module-animator/SKILL.md` is the v1 skill: `/module-animator <profile> <unit folder>` inside Claude Code.
Its paths still point at the v1 layout (`{SKILL}/scripts/...`). In phase 2 it is rewritten to call the backend
API, so a run started here shows in the studio and the gates can be answered in either place.
To install, copy `module-animator/` into a `.claude/skills/` folder.
