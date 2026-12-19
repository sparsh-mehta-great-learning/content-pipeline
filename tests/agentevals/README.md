# Agent evals (phase 2)

LLM-judged checks that the deterministic checkers cannot make: does the plan follow the inputs and the arc, does the
narration follow `knowledge/references/narration-style.md`, does each scene's picture carry its idea. Run on demand,
not on every commit: they cost money and are not deterministic. Cases come from `feedback/`.
