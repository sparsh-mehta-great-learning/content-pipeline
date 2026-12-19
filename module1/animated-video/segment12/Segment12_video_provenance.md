# Provenance: Segment 12, Traces and Fixes

Module: Foundations and Prompting for Agents. Documents cited: prompt-template-seed, research-brief-claude, research-brief-gemini, research-brief-openai.
Scene numbers match the scenes in the video. Agreement counts how many documents carry the claim. Fill the last column during audit.

## Claims by scene

| Scene | Claim | Documents | Agreement | Source as cited | Contradiction | MONITOR | Human check |
|---|---|---|---|---|---|---|---|
| 1 | A common oversight is not saving runs systematically, which makes debugging hard | research-brief-openai | 1 | not cited in the document |  |  | |
| 1 | Evals break down when teams score only the agent final prose rather than the outcome | research-brief-gemini | 1 | not cited in the document |  |  | |
| 3 | Anthropic defines trial (one attempt), grader (code, model or human logic that scores) and transcript (full record of a trial, also called trace) | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 4 | Eval runner excerpt: cases file, assert of at least 20 cases, run each case, grade, write one line per case with prompt version and transcript | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 4 | OpenAI Agents SDK: tracing is enabled by default, spans for model generations, tool calls and guardrails; trace_include_sensitive_data defaults to True | research-brief-claude | 1 | https://openai.github.io/openai-agents-python/tracing/ 2026-12-15 |  |  | |
| 4 | Twenty cases as the minimum starting test set (Anthropic: 20-50 simple tasks from real failures is a great start) | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 5 | Code graders Fast, Cheap, Objective but Brittle; model graders flexible but Non-deterministic and need human calibration; human graders Gold standard but Expensive and Slow | research-brief-claude, research-brief-gemini | 2 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 6 | At a 75% per-trial success rate, the chance of passing all three trials is about 42% (0.75 cubed is 0.4219) | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 7 | Claude Code team frames the choice as one question: did the model not know enough, or not try hard enough (missing knowledge is a context or model problem; skipped steps and thin verification are an effort problem) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 7 | Inspecting why a trace failed points to the fix: add context, raise effort or model tier, update prompt or harness, start a new conversation | research-brief-gemini, research-brief-claude | 2 | not cited in the document |  |  | |
| 7 | A failure traced to a missing table description is fixed by adding context, not by changing the model | research-brief-claude | 1 | not cited in the document |  |  | |
| 8 | Laban et al. (May 2025, arXiv 2505.06120): 15 LLMs, 600 instructions, six generation tasks, 39% average performance drop when requirements are dripped across turns | research-brief-gemini | 1 | https://arxiv.org/pdf/2505.06120 2026-12-15 | OpenReview peer reviewers note the simulated user never corrected wrong assumptions, so 39% is a controlled stress-test bound rather than a universal constant; Figure 1 summarises it as -35% | yes | |
| 8 | Consolidating sharded requirements into one clean prompt recovered 95.1% of single-turn performance | research-brief-gemini | 1 | https://www.alphaxiv.org/abs/2505.06120 2026-12-15 |  | yes | |
| 8 | After two failed corrections, clear the conversation and rewrite the prompt (Anthropic best-practice guidance for Claude Code) | prompt-template-seed | 1 | not cited in the document |  |  | |
| 9 | Opus 4.5 initially scored 42% on CORE-Bench partly because grading penalised 96.12 when the expected answer was 96.124991; a less constrained scaffold plus grading fixes moved it from 42% to 95% | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-10-18 |  | yes | |
| 9 | Quote: it is often better to grade what the agent produced, not the path it took (Anthropic) | research-brief-claude | 1 | https://www.anthropic.com/research/demystifying-evals-for-ai-agents 2026-12-15 |  |  | |
| 10 | Twenty cases as the starting test set | research-brief-claude, research-brief-gemini | 2 | not cited in the document |  |  | |
| 11 | Twenty saved cases as the starting test set | research-brief-claude, research-brief-gemini | 2 | not cited in the document |  |  | |
| 12 | Twenty cases as the starting test set | research-brief-claude | 1 | not cited in the document |  |  | |

## Single-source claims

- Scene 1: A common oversight is not saving runs systematically, which makes debugging hard (research-brief-openai)
- Scene 1: Evals break down when teams score only the agent final prose rather than the outcome (research-brief-gemini)
- Scene 4: Eval runner excerpt: cases file, assert of at least 20 cases, run each case, grade, write one line per case with prompt version and transcript (research-brief-claude)
- Scene 4: OpenAI Agents SDK: tracing is enabled by default, spans for model generations, tool calls and guardrails; trace_include_sensitive_data defaults to True (research-brief-claude)
- Scene 6: At a 75% per-trial success rate, the chance of passing all three trials is about 42% (0.75 cubed is 0.4219) (research-brief-claude)
- Scene 7: Claude Code team frames the choice as one question: did the model not know enough, or not try hard enough (missing knowledge is a context or model problem; skipped steps and thin verification are an effort problem) (prompt-template-seed)
- Scene 7: A failure traced to a missing table description is fixed by adding context, not by changing the model (research-brief-claude)
- Scene 8: Laban et al. (May 2025, arXiv 2505.06120): 15 LLMs, 600 instructions, six generation tasks, 39% average performance drop when requirements are dripped across turns (research-brief-gemini)
- Scene 8: Consolidating sharded requirements into one clean prompt recovered 95.1% of single-turn performance (research-brief-gemini)
- Scene 8: After two failed corrections, clear the conversation and rewrite the prompt (Anthropic best-practice guidance for Claude Code) (prompt-template-seed)
- Scene 9: Opus 4.5 initially scored 42% on CORE-Bench partly because grading penalised 96.12 when the expected answer was 96.124991; a less constrained scaffold plus grading fixes moved it from 42% to 95% (research-brief-claude)
- Scene 9: Quote: it is often better to grade what the agent produced, not the path it took (Anthropic) (research-brief-claude)
- Scene 12: Twenty cases as the starting test set (research-brief-claude)

## Contradictions and the side taken

- Scene 8: Laban et al. (May 2025, arXiv 2505.06120): 15 LLMs, 600 instructions, six generation tasks, 39% average performance drop when requirements are dripped across turns. Contradiction: OpenReview peer reviewers note the simulated user never corrected wrong assumptions, so 39% is a controlled stress-test bound rather than a universal constant; Figure 1 summarises it as -35%. Side taken: Narration states 39% and says plainly it is a controlled simulation and a stress test; the caption carries the caveat.

## MONITOR flags

- Scene 8: Laban et al. (May 2025, arXiv 2505.06120): 15 LLMs, 600 instructions, six generation tasks, 39% average performance drop when requirements are dripped across turns
- Scene 8: Consolidating sharded requirements into one clean prompt recovered 95.1% of single-turn performance
- Scene 9: Opus 4.5 initially scored 42% on CORE-Bench partly because grading penalised 96.12 when the expected answer was 96.124991; a less constrained scaffold plus grading fixes moved it from 42% to 95%

## Topic and learning outcomes

- Topic: Saved runs (traces); checking runs against the test set, with the fixes
- Learning outcome: Write a short criteria list, build a test set of at least 20 cases before adding features, run the agent against it and save the runs (supported by two briefs)
- Learning outcome: Grade an output against criteria and, when it fails, fix the right thing: add context, raise effort, update the prompt or harness, or start a new conversation (supported by two briefs)
