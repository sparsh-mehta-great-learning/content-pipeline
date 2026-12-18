# Week 1 Research Brief: Foundations and Prompting for Agents (Level 1: Single Agent in a Harness)

Scope note: The evidence supports teaching this week much as it is framed, with three changes. Present "memory" as an augmentation of the model, not a strict part of the definition of an agent. Keep the "20 cases" test-set figure as a sourced starting point, not a rule. Mark the "few minutes" grading time as a course target, because no source gives it. The nine topics follow in list order, then "Tools this week" and Appendices A (source ledger), B (claim check) and C (unread sources, disagreements, unsupported claims). Product facts come from vendor pages retrieved on 2026-12-15. The course terms G/T C S, TCR and GCS are used exactly as written; the seed file was not supplied, so no expansion is given.

**TL;DR**
- An agent is a model that directs its own tool use in a loop, reading feedback from its environment until it stops. A workflow runs the model along code paths you fixed in advance. Vendors recommend the simplest option that works, which is often a single well-prompted call [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].
- Fluent answers can be wrong because training and evaluation reward guessing over admitting uncertainty [source: https://openai.com/index/why-language-models-hallucinate/, accessed 2026-12-15]. The fix this week is a harness (step, time and cost limits; checked inputs and outputs) plus a small eval set with saved transcripts.
- Anthropic says 20-50 simple tasks drawn from real failures "is a great start" for an eval set [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. Model choice is a tier-plus-effort decision: current list prices run from $0.10 to $8 per million input tokens at both Anthropic and OpenAI [source: https://platform.claude.com/docs/en/models/overview, accessed 2026-12-15] [source: https://developers.openai.com/api/docs/pricing, accessed 2026-12-15].

## 1. What an agent is: a model in a loop with tools and memory; chat against fixed workflow against agent

**The idea (LO1, LO2).** Chat is one prompt and one answer, with a person judging the result. A fixed workflow is a chain of model calls and tools whose order a developer wrote down in advance. An agent is a system where the model itself decides which tool to use next and when it is finished. Anthropic groups both under "agentic systems": workflows are "orchestrated through predefined code paths", while agents "dynamically direct their own processes and tool usage" [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. In the course's terms, a one-off prompt is usually a task, and long-running delegated work toward an outcome is a goal (LO2).

**Mechanism.** The building block is the "augmented LLM": a model enhanced with "retrieval, tools, and memory" that can generate its own search queries, select tools and decide what information to retain [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. The model proposes an action, surrounding code carries it out, and the result goes back into the model's context. During execution the agent needs "ground truth" from the environment at each step, such as tool results or code output [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. OpenAI's Agents SDK implements the same cycle in its Runner, which calls the model, executes requested tools, appends the results and repeats until a final output or a turn limit [source: https://openai.github.io/openai-agents-python/running_agents/, accessed 2026-12-15].

**Evidence.** The reason-then-act pattern comes from ReAct (Yao et al., Princeton and Google Research, ICLR 2023). It interleaves reasoning traces with actions such as Wikipedia API calls. The abstract reports that "ReAct outperforms imitation and reinforcement learning methods by an absolute success rate of 34% and 10% respectively" on ALFWorld and WebShop, "while being prompted with only one or two in-context examples" [source: https://arxiv.org/html/2210.03629v3, accessed 2026-12-15]. On why fluent answers fail (LO1), Adam Tauman Kalai, Ofir Nachum and co-authors ("Why Language Models Hallucinate", arXiv:2509.04664, OpenAI and Georgia Tech, 4 September 2025) give an example: if 20% of birthday facts appear exactly once in pretraining data, base models are expected to hallucinate on at least 20% of birthday facts. They add that accuracy-only grading rewards guessing [source: https://arxiv.org/pdf/2509.04664v1, accessed 2026-12-15]. OpenAI states that hallucinations are not inevitable "because language models can abstain when uncertain" [source: https://openai.com/index/why-language-models-hallucinate/, accessed 2026-12-15]. Sebastian Farquhar, Jannik Kossen, Lorenz Kuhn and Yarin Gal (University of Oxford; Nature 630, 625–630, published 19 June 2024) showed that "semantic entropy" measures disagreement in meaning across several sampled answers. In their words, it "detects confabulations in free-form text generation across a range of language models and domains, without previous domain knowledge" [source: https://www.nature.com/articles/s41586-024-07421-0, accessed 2026-12-15].

**Worked examples.**
- Support: a refund assistant is a natural agent fit. Conversations need external data and actions such as refunds, and success is a measurable resolution [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].
- Data/engineering: writing an outline, checking it against criteria, then drafting is a fixed workflow ("prompt chaining"). Resolving a GitHub issue that touches an unknown number of files is an agent task [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].

**The lead's decision.** The options are a single call, a workflow or an agent. Anthropic notes that agentic systems "trade latency and cost for better task performance", and that "optimizing single LLM calls with retrieval and in-context examples is usually enough" for many applications [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. Agents add "higher costs, and the potential for compounding errors", which argues for sandboxed testing and guardrails [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].

**Where it breaks down.** Two misreadings are common: treating "agent" as any chatbot, and treating memory as definitional, when Anthropic lists memory as an augmentation of the model. Quotable: "They are typically just LLMs using tools based on environmental feedback in a loop." (Erik Schluntz and Barry Zhang, Anthropic) [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].

Code: not applicable (conceptual topic; the loop is coded in Section 2).

## 2. The agent loop in code: reason; call a tool; read the result; decide the next step; stop

**The idea (LO3).** One "run" is a repeating cycle. The model thinks, asks for a tool, your code runs the tool, the model reads the result, and the model either asks for another tool or gives a final answer.

**Mechanism.** In Anthropic's Messages API, a response with `stop_reason` of `tool_use` contains `tool_use` blocks, each with an `id`, a `name` and an `input`. Your code runs each tool and appends the assistant content unchanged. It then sends a user message with one `tool_result` per `tool_use`, "even if the tool failed", and repeats while `stop_reason` stays `tool_use` [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15]. OpenAI's Responses API returns function-call items, and your code returns outputs matched by call ID [source: https://developers.openai.com/api/docs/guides/function-calling, accessed 2026-12-15]. The model never runs code itself; the surrounding code does.

**Evidence.** ReAct's trajectories are the research form of this loop: a "thought" updates the context to support future reasoning or acting [source: https://arxiv.org/html/2210.03629v3, accessed 2026-12-15]. Anthropic's eval guide calls the full record of a run a transcript ("trace" or "trajectory"); for its API, that record is "the full messages array" at the end of the run [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15].

**Worked examples.**
- Finance: an invoice agent calls `get_invoice`, reads that the amount differs from the purchase order, calls `get_po`, then stops with a variance note.
- Data: an analyst agent runs a SQL tool, reads an error about a missing column, calls a schema tool, and reruns the corrected query.

**The lead's decision.** Write the loop yourself or use a framework. Anthropic suggests starting with LLM APIs directly, because frameworks "can obscure the underlying prompts and responses", and "Incorrect assumptions about what's under the hood are a common source of customer error" [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. SDK loops such as OpenAI's Runner give you turn limits, tracing and guardrails built in [source: https://openai.github.io/openai-agents-python/running_agents/, accessed 2026-12-15].

**Where it breaks down.** Loops break when code drops or reorders messages. Tool results must immediately follow their tool-use message, and in the user message the `tool_result` blocks must come first [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15]. Quotable: "Claude uses the tool results to continue its response." (Anthropic docs) [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15].

```python
import anthropic
client = anthropic.Anthropic()
messages = [{"role": "user", "content": "Is invoice INV-104233 over its PO?"}]
for step in range(10):                                    # harness step limit
    resp = client.messages.create(model="claude-sonnet-5-5", max_tokens=2048,
                                  tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason != "tool_use":                    # model chose to stop
        break
    results = []
    for block in resp.content:
        if block.type == "tool_use":                      # model asked for a tool
            try:
                out, err = str(run_tool(block.name, block.input)), False
            except Exception as e:                        # tool failed
                out, err = f"{type(e).__name__}: {e}", True
            results.append({"type": "tool_result", "tool_use_id": block.id,
                            "content": out, "is_error": err})
    messages.append({"role": "user", "content": results})  # model reads results
```
The `for` line caps steps; `messages.create` is the reason-and-request step; the `stop_reason` check is the model's own stop decision; the inner loop runs tools and turns exceptions into error results; the final append feeds results back. The pattern follows Anthropic's "Handle tool calls" steps [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15]; `TOOLS` and `run_tool` are defined in Section 3.

## 3. Tools: tool definitions; input schemas; tool results; what happens when a tool fails

**The idea (LO5).** A tool is a capability you hand the model: a name, a plain-language description of when to use it, and an input schema, a JSON Schema contract listing the fields the tool accepts. The model only requests a call. Your code decides what the tool can read, do and remember.

**Mechanism.** Anthropic tools declare `input_schema`, and `strict: true` "guarantees that tool inputs always match your schema exactly" [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15]. OpenAI function tools declare `parameters`; strict mode makes calls "reliably adhere to the function schema, instead of being best effort", and if `strict` is omitted, Responses requests try to normalise the schema into strict mode and fall back to best effort [source: https://developers.openai.com/api/docs/guides/function-calling, accessed 2026-12-15]. With Gemini 3 series models, Google's docs require developers to send each function call's thought signature back inside its original part [source: https://ai.google.dev/gemini-api/docs/generate-content/function-calling, accessed 2026-12-15]. On failure, Anthropic's API expects a `tool_result` with `is_error: true`; Claude "might then call the tool again", so you should "limit how many retries your loop allows" [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15].

**Evidence.** Anthropic reports spending more time on tools than on the overall prompt for its SWE-bench agent; switching to absolute filepaths made the model use the tool "flawlessly" [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. Its tool-writing guide says implementations "should take care to return only high signal information back to agents" [source: https://www.anthropic.com/research/writing-tools-for-agents, accessed 2026-12-15]. The docs advise instructive errors such as "Rate limit exceeded. Retry after 60 seconds." in place of "failed" [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15].

**Worked examples.**
- HR: a `lookup_policy(country, topic)` tool can read only the policy library, cannot write, and keeps no memory. Its failure message names the valid country codes.
- Engineering: a `run_tests(path)` tool returns pass/fail counts and the first failing assertion, not 5,000 log lines.

**The lead's decision.** Choose between few broad tools and many narrow ones, and between strict and best-effort schemas. Strict schemas remove malformed calls. Narrow, read-only tools reduce risk but add calls and latency. Tool results can carry attacker-controlled text, so keep untrusted content inside `tool_result` blocks, not in system prompts [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15].

**Where it breaks down.** A schema-valid call can still be the wrong call: strict mode guarantees shape, not judgement. Quotable: "Poka-yoke your tools. Change the arguments so that it is harder to make mistakes." (Anthropic) [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].

```python
schema = {"type": "object",
          "properties": {"invoice_id": {"type": "string",
                         "description": "Format INV- plus 6 digits"}},
          "required": ["invoice_id"], "additionalProperties": False}
TOOLS = [{"name": "get_invoice", "strict": True, "input_schema": schema,
          "description": "Read one invoice by ID. Read-only; never edits records."}]
OPENAI_TOOLS = [{"type": "function", "name": "get_invoice", "strict": True,
                 "parameters": schema, "description": TOOLS[0]["description"]}]
def run_tool(name, args):
    if name != "get_invoice":
        raise ValueError(f"Unknown tool {name}. Available: get_invoice")
    inv = INVOICES.get(args["invoice_id"])
    if inv is None:
        raise LookupError("No invoice with that ID. Ask the user to check it.")
    return {"id": inv["id"], "amount": inv["amount"], "po": inv["po"]}
```
`schema` is the shared input contract; `TOOLS` uses Anthropic's `input_schema` field and `OPENAI_TOOLS` uses OpenAI's `parameters` field; `run_tool` returns a small result and raises instructive errors, which the Section 2 loop turns into `is_error` results [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15] [source: https://developers.openai.com/api/docs/guides/function-calling, accessed 2026-12-15].

## 4. Structured outputs: schemas the next step can check; handling malformed output

**The idea (LO5, LO8).** Structured output means the model's answer arrives as data in a known shape, so a script can check it, for example JSON with `category`, `priority` and `needs_human` fields.

**Mechanism.** Anthropic offers JSON outputs in `output_config.format` with `type: "json_schema"`, and strict tool use for tool inputs. Its Python SDK's `messages.parse()` takes a Pydantic model, sends the schema and validates the response [source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs, accessed 2026-12-15]. The SDK removes unsupported constraints such as `minimum`, notes them in field descriptions, and still validates against your original schema [source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs, accessed 2026-12-15]. OpenAI's Responses API puts the schema in `text.format` with `strict`; a safety refusal comes back as a separate refusal item, not as schema-matching JSON [source: https://developers.openai.com/api/docs/guides/structured-outputs, accessed 2026-12-15].

**Evidence.** Anthropic lists the failures structured outputs remove: "Parsing errors from invalid JSON syntax", "Missing required fields", "Inconsistent data types" [source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs, accessed 2026-12-15]. For free-form formats, writing code inside JSON "requires extra escaping of newlines and quotes", so choose formats close to natural text [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].

**Worked examples.**
- Sales: a lead-qualification step outputs `{company, budget_band, next_step}`, and a script rejects any lead without `next_step`.
- Data: an extraction step turns PDFs into rows matching a schema, and a validator catches out-of-range values the SDK-sent schema could not enforce.

**The lead's decision.** Choose native structured output, tool-based output, or prompt-only JSON. Native strict modes buy reliable parsing, but you still pay for code that handles refusals and truncated responses, which are not schema-valid [source: https://developers.openai.com/api/docs/guides/structured-outputs, accessed 2026-12-15].

**Where it breaks down.** "Valid JSON" is not "correct content": the schema checks shape, and a grader must check truth. Quotable: "Structured outputs make Claude's responses follow a specific schema, ensuring valid, parseable output for downstream processing." (Anthropic docs) [source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs, accessed 2026-12-15].

```python
from pydantic import BaseModel
import anthropic
class Triage(BaseModel):
    category: str
    priority: int          # check 1-4 in code; schema limits may be stripped
    needs_human: bool
client = anthropic.Anthropic()
def triage(ticket: str):
    try:
        resp = client.messages.parse(model="claude-haiku-5-5", max_tokens=1024,
            messages=[{"role": "user", "content": ticket}], output_format=Triage)
        t = resp.parsed_output
    except Exception:              # malformed, refused or truncated output
        return None                # caller retries once, then hands back
    if t is None or not 1 <= t.priority <= 4:
        return None
    return t
```
`Triage` is the contract; `messages.parse` sends it and returns the validated object [source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs, accessed 2026-12-15]; the `except` branch and range check catch what the schema could not guarantee. The broad `except` is deliberate because exact exception types were not retrieved (Appendix C).

## 5. A simple harness: the tools the agent may use; limits on steps, time and cost; checks on inputs and outputs

**The idea (LO6).** A harness is the code around the model that decides what the agent may touch and when it must stop. Anthropic defines an agent harness (or "scaffold") as "the system that enables a model to act as an agent", and says that when we evaluate "an agent", we evaluate "the harness and the model working together" [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15].

**Mechanism.** A harness does four jobs: it holds an allow-list of tools; it counts steps; it tracks elapsed time and spend (token usage times the vendor's list price); and it checks inputs and outputs before anything leaves the system. OpenAI's Agents SDK raises `MaxTurnsExceeded` when a run exceeds `max_turns` and accepts a `"max_turns"` error handler to return a fallback answer [source: https://openai.github.io/openai-agents-python/running_agents/, accessed 2026-12-15]. Its JavaScript SDK documents a default `maxTurns` of 10 [source: https://openai.github.io/openai-agents-js/guides/running-agents/, accessed 2026-12-15]. Guardrail failures raise tripwire exceptions such as `InputGuardrailTripwireTriggered` [source: https://openai.github.io/openai-agents-python/ref/result/, accessed 2026-12-15].

**Evidence.** Anthropic recommends stopping conditions "such as a maximum number of iterations" and "extensive testing in sandboxed environments, along with the appropriate guardrails" [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. It also reports that a less constrained scaffold plus grading fixes moved Opus 4.5 on CORE-Bench from 42% to 95%: harness design changes measured capability [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15].

**Worked examples.**
- Operations: a shipment-delay agent may read the carrier API and draft emails but not send them. It stops at 8 steps or $0.50 per case.
- Engineering: a CI triage agent runs in a container, rejects inputs over 20,000 characters, and blocks outputs containing secrets.

**The lead's decision.** Choose tight or loose limits. Tight limits cut cost and runaway risk but cause more early hand-backs, and the CORE-Bench case shows over-constraint can hide capability. The input check matters because tool content can carry indirect prompt injection [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15].

**Where it breaks down.** A limit is only as good as its unit: turns, tokens and dollars differ, and a turn limit alone does not cap cost. Quotable: "The autonomous nature of agents means higher costs, and the potential for compounding errors." (Anthropic) [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].

```python
import time
PRICE_IN, PRICE_OUT = 2 / 1e6, 10 / 1e6        # Claude Sonnet 5.5 list $/token
MAX_STEPS, MAX_COST, MAX_SECONDS = 8, 0.50, 120
ALLOWED = {"get_invoice", "get_po"}
def check_input(text):
    if len(text) > 20_000:
        raise ValueError("Input too long for this agent")
def check_output(text):
    return "BEGIN PRIVATE KEY" not in text      # block secrets leaving
def harness(messages):
    spent, start = 0.0, time.monotonic()
    for step in range(MAX_STEPS):
        resp = call_model(messages, tools=[t for t in TOOLS if t["name"] in ALLOWED])
        spent += resp.usage.input_tokens * PRICE_IN + resp.usage.output_tokens * PRICE_OUT
        if spent > MAX_COST or time.monotonic() - start > MAX_SECONDS:
            return hand_back("budget or time limit reached", messages)
        ...                                     # tool handling as in Section 2
    return hand_back("step limit reached", messages)
```
The constants are the limits, `ALLOWED` filters the toolset, the two checks guard input and output, and the loop charges each call at list price ($2/$10 per million tokens for Claude Sonnet 5.5) [source: https://platform.claude.com/docs/en/models/overview, accessed 2026-12-15]. In OpenAI's SDK the step limit is `Runner.run(agent, input, max_turns=8)`, caught as `MaxTurnsExceeded` [source: https://openai.github.io/openai-agents-python/running_agents/, accessed 2026-12-15].

## 6. Stop conditions: done; give up; hand back to a person

**The idea (LO4, LO6).** Every run must end in exactly one of three ways: done (success criteria met), give up (a limit is hit or progress has stalled), or hand back (a person must decide). In the course framework, a goal prompt adds a stopping condition and/or a hand-back trigger.

**Mechanism.** "Done" is usually the model ending its turn without requesting a tool; in Anthropic's API, `stop_reason` is no longer `tool_use` [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15]. "Give up" is a harness limit, such as OpenAI's `MaxTurnsExceeded` [source: https://openai.github.io/openai-agents-python/running_agents/, accessed 2026-12-15]. "Hand back" is a rule written in the prompt and enforced in code.

**Evidence.** Anthropic: agents "can then pause for human feedback at checkpoints or when encountering blockers", and "The task often terminates upon completion, but it's also common to include stopping conditions (such as a maximum number of iterations)" [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. Anthropic also trains Claude to pause rather than assume in ambiguous situations, describing "calibrating agents on deciding when to act and when to hand a decision back" [source: https://www.anthropic.com/research/trustworthy-agents, accessed 2026-12-15].

**Worked examples.**
- Finance: the agent stops "done" when the variance is explained, gives up after 3 failed lookups, and hands back any refund over a set amount.
- Data: a pipeline-repair agent is done when tests pass, and hands back if the fix would change a production schema.

**The lead's decision.** Set the hand-back threshold. A low threshold means more human review time and lower risk; a high threshold means more autonomy and more exposure to compounding errors.

**Where it breaks down.** A transcript may claim the job is done when the environment shows it is not. Anthropic's example is a flight agent that says "Your flight has been booked" when the real test is whether the reservation exists in the database [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. Quotable: "This shows the importance of calibrating agents on deciding when to act and when to hand a decision back." (Anthropic) [source: https://www.anthropic.com/research/trustworthy-agents, accessed 2026-12-15].

```python
def finish(resp, step, failures, messages, case):
    if resp.stop_reason != "tool_use":                  # DONE: model ended turn
        answer = final_text(resp)
        return ("done", answer) if meets_criteria(answer, case) else ("handback", answer)
    if step >= MAX_STEPS - 1 or failures >= 3:          # GIVE UP: limits hit
        return ("gave_up", summarize(messages))
    if needs_approval(resp):                            # HAND BACK: e.g. refund > limit
        return ("handback", summarize(messages))
    return ("continue", None)
```
The first branch trusts the model's stop signal only after an independent criteria check; the second is the give-up rule; the third is the hand-back trigger. The `stop_reason` semantics follow Anthropic's docs [source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls, accessed 2026-12-15].

## 7. Prompt engineering for agents: system prompts; instructions and examples; prompts kept as versioned code

**The idea (LO4).** The system prompt is the standing brief the agent reads on every call: role, rules, tools guidance and stop rules. The course's G/T C S template is the framework learners use to write it, with TCR for task-oriented work and GCS for goal-oriented agentic work. Those are course framework definitions, not tested here.

**Mechanism.** Anthropic: "Setting a role in the system prompt focuses Claude's behavior and tone for your use case. Even a single sentence makes a difference", and "Include 3–5 examples for best results" [source: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices, accessed 2026-12-15]. OpenAI recommends "Pinning your production applications to specific model snapshots" and "Building tests and evaluation suites that measure prompt behavior" [source: https://developers.openai.com/api/docs/guides/prompt-engineering, accessed 2026-12-15].

**Evidence.** Versioning prompts in your own repository is now the documented path at OpenAI: its reusable prompt objects and `/v1/prompts` endpoint "shut down on November 30, 2026", and its migration guide moves teams "to versioned prompts in your application code" [source: https://developers.openai.com/api/docs/guides/prompting/migrate-from-prompt-object, accessed 2026-12-15]. The deprecation was announced in June 2026 [source: https://platform.openai.com/docs/changelog, accessed 2026-12-15]. Tool descriptions deserve "just as much prompt engineering attention as your overall prompts" [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15]. Anthropic now frames the wider job as "context engineering": choosing the context "most likely to generate our model's desired behavior" [source: https://www.anthropic.com/research/effective-context-engineering-for-ai-agents, accessed 2026-12-15].

**Worked examples.**
- Support: `prompts/support_agent.md` at v3 adds "hand back any legal threat", and the changelog line records why: two eval cases failed.
- Engineering: a code-review agent's prompt adds three worked review examples, and the eval pass rate is compared before merging.

**The lead's decision.** Choose prompt changes or model changes. Anthropic notes "Not every success criterion or failing eval is best solved by prompt engineering"; latency and cost may be fixed more easily "by choosing a different model" [source: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview, accessed 2026-12-15]. Prompt edits are cheap but must be re-run against the eval set.

**Where it breaks down.** An unversioned prompt edited in place makes regressions impossible to trace. Quotable: "Even different snapshots of models within the same family could produce different results." (OpenAI docs) [source: https://developers.openai.com/api/docs/guides/prompt-engineering, accessed 2026-12-15].

```python
from pathlib import Path
import anthropic
PROMPT_FILE = Path("prompts/support_agent.md")      # tracked in git
PROMPT_VERSION = "v3"                                # CHANGELOG.md says why
system = PROMPT_FILE.read_text()
client = anthropic.Anthropic()
resp = client.messages.create(
    model="claude-sonnet-5-5", max_tokens=1024,
    system=system,                                   # role, rules, 3-5 examples
    messages=[{"role": "user", "content": ticket}])
run_log = {"prompt_version": PROMPT_VERSION, "model": "claude-sonnet-5-5",
           "output": resp.content[0].text}
```
The prompt lives in a git-tracked file; the version string and changelog record why each change was made; `system=` delivers the role and examples; `run_log` ties every saved run to a prompt version and model.

## 8. Choosing models: capability, cost and speed; when a smaller model is enough

**The idea (LO7).** Choosing a model means three settings: a tier, an effort level, and a token budget (how much context goes in and how much output may come back). Learners justify the choice on accuracy, cost and speed.

**Mechanism: tiers and prices.** Anthropic's current models, with list prices per million input/output tokens [source: https://platform.claude.com/docs/en/models/overview, accessed 2026-12-15]:

| Model | Tier role on Anthropic's page | Input / output | Latency | Default effort |
|---|---|---|---|---|
| Claude Fable 5.2 | Demanding reasoning and long-horizon agentic work | $8 / $40 | Moderate | high |
| Claude Opus 5.5 | Long-running agentic coding and knowledge work | $4 / $20 | Moderate | medium |
| Claude Sonnet 5.5 | "Best combination of speed and intelligence" | $2 / $10 | Fast | high |
| Claude Haiku 5.5 | High-volume, latency-sensitive work | from $0.10 / $0.50 | Fastest | medium |

All four have 1M-token context windows and 128K-token maximum output. OpenAI's flagship standard short-context rates (inputs up to 272K tokens) follow; "Price rank" is this brief's ordering by list price [source: https://developers.openai.com/api/docs/pricing, accessed 2026-12-15]:

| Model | Price rank | Input / output |
|---|---|---|
| gpt-6.3-astra | Highest | $8 / $40 |
| gpt-6.2-sol | Mid | $2 / $10 |
| gpt-6.1-terra | Lower | $1 / $5 |
| gpt-6-luna | Lowest | $0.10 / $0.50 |

**Mechanism: effort.** Claude's `output_config.effort` takes low, medium, high, xhigh or max. It is "a behavioral signal, not a strict token budget", and it affects text, tool calls and thinking [source: https://platform.claude.com/docs/en/build-with-claude/effort, accessed 2026-12-15]. OpenAI's `reasoning.effort` values are model-dependent and can include none, minimal, low, medium, high, xhigh and max; GPT-6.1 Sol defaults to medium [source: https://developers.openai.com/api/docs/guides/reasoning, accessed 2026-12-15]. Google's Gemini 3 `thinking_level` sets "relative allowances for thinking rather than strict token guarantees" [source: https://ai.google.dev/gemini-api/docs/gemini-3, accessed 2026-12-15].

**Evidence on smaller models.** Anthropic describes an efficiency-first path: start with Claude Haiku 5.5, test, and "Upgrade only if necessary". It also says "Most workloads start with Claude Opus 5.5" and "Tuning effort is often a better lever than switching models" [source: https://platform.claude.com/docs/en/about-claude/models/choosing-a-model, accessed 2026-12-15]. OpenAI: "start with GPT-6.2 Sol at medium reasoning effort" and "Use GPT-6 Luna for small, repeatable tasks" [source: https://developers.openai.com/api/docs/guides/model-selection, accessed 2026-12-15]. Routing easy questions to smaller models and hard ones to capable models is a documented workflow pattern [source: https://www.anthropic.com/research/building-effective-agents, accessed 2026-12-15].

**Worked examples.**
- HR: classifying 10,000 leave requests by type fits Claude Haiku 5.5 or gpt-6-luna at low effort.
- Engineering: a multi-file refactor agent starts on Claude Opus 5.5 or gpt-6.2-sol at medium effort and steps up only if evals fail.

**The lead's decision.** Output tokens on the top tier cost 80 times those of the bottom tier at both vendors ($40 against $0.50), and speed ranges from "Fastest" to "Moderate" on Anthropic's page [source: https://platform.claude.com/docs/en/models/overview, accessed 2026-12-15]. A smaller model is "enough" only when your own eval says so.

**Where it breaks down.** Effort names do not map one-to-one across vendors, and Anthropic warns against carrying settings over between model versions without an "effort sweep" [source: https://platform.claude.com/docs/en/build-with-claude/effort, accessed 2026-12-15]. Quotable: "Having a good evaluation set is the most important step in the process." (Anthropic docs) [source: https://platform.claude.com/docs/en/about-claude/models/choosing-a-model, accessed 2026-12-15].

```python
import anthropic
from openai import OpenAI
msgs = [{"role": "user", "content": "Classify this leave request: ..."}]
cheap = anthropic.Anthropic().messages.create(
    model="claude-haiku-5-5", max_tokens=256,          # small tier, short output
    messages=msgs, output_config={"effort": "low"})    # less thinking, faster
balanced = OpenAI().responses.create(
    model="gpt-6.2-sol", input=msgs[0]["content"],     # OpenAI's suggested start
    reasoning={"effort": "medium"})
```
`max_tokens` caps output; `output_config.effort` and `reasoning.effort` are each vendor's effort control [source: https://platform.claude.com/docs/en/build-with-claude/effort, accessed 2026-12-15] [source: https://developers.openai.com/api/docs/guides/reasoning, accessed 2026-12-15]. Learners run both against the same eval set and compare accuracy, cost and latency.

## 9. Evals and guardrails for this week: a first test set before features; saved runs (traces); checking runs against the test set

**The idea (LO8, LO9).** An eval is "a test for an AI system: give an AI an input, then apply grading logic to its output to measure success" [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. Learners write short success criteria, build at least 20 cases, run the agent, save every transcript, and fix the right thing when a case fails.

**Mechanism.** Anthropic defines a **task** (inputs plus success criteria), a **trial** (one attempt), a **grader** (code-based, model-based or human logic that scores the result), a **transcript** (the full record of a trial) and the **outcome** (the final state of the environment) [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. OpenAI's Agents SDK saves runs automatically: "Tracing is enabled by default", with spans for model generations, tool calls and guardrails, and `trace_include_sensitive_data` defaults to True [source: https://openai.github.io/openai-agents-python/tracing/, accessed 2026-12-15].

**Evidence.** "20-50 simple tasks drawn from real failures is a great start", because early changes have large effects, so small samples suffice. A good task is one where "two domain experts would independently reach the same pass/fail verdict" [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. Anthropic recommends eval-driven development, building evals "before agents can fulfill them". Agents vary run to run: at a 75% per-trial success rate, the chance of passing all three trials is about 42% [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15].

**Worked examples.**
- Support: 20 real tickets, each with a state check ("refund processed"), a turn cap and a tone rubric, mirroring Anthropic's support example.
- Data: 25 SQL questions with known answers, graded by exact match. A failure traced to a missing table description is fixed by adding context, not by changing the model.

**The lead's decision.** Choose a grader type. Code graders are "Fast", "Cheap", "Objective" but "Brittle"; model graders are flexible but "Non-deterministic" and need human calibration; human graders are the "Gold standard" but "Expensive" and "Slow" [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. When a case fails, the options are more context, a different prompt or harness, more effort, or a fresh conversation. Anthropic treats context as "a precious, finite resource", which supports starting fresh when a long conversation is polluted [source: https://www.anthropic.com/research/effective-context-engineering-for-ai-agents, accessed 2026-12-15].

**Where it breaks down.** Rigid graders reject valid answers: Opus 4.5 "initially scored 42% on CORE-Bench" partly because grading penalised "96.12" when the expected answer was "96.124991…" [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. Quotable: "it's often better to grade what the agent produced, not the path it took." (Anthropic) [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15].

```python
import json, datetime, pathlib
cases = [json.loads(l) for l in open("evals/cases.jsonl")]
assert len(cases) >= 20, "Build the test set before adding features"
run_id = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
pathlib.Path("runs").mkdir(exist_ok=True)
passed = 0
with open(f"runs/{run_id}.jsonl", "w") as f:
    for case in cases:
        transcript, output = run_agent(case["input"])    # full messages list
        ok = grade(output, case)                          # your criteria, in code
        passed += ok
        f.write(json.dumps({"id": case["id"], "ok": ok, "prompt_version": "v3",
                            "output": output, "transcript": transcript},
                           default=str) + "\n")
print(f"{passed}/{len(cases)} passed  ->  runs/{run_id}.jsonl")
```
`cases.jsonl` is the test set and the assert enforces the 20-case floor; `run_agent` returns the transcript; `grade` applies the learner's criteria; each line saves a trace tied to a prompt version, following Anthropic's eval definitions [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15].

## Tools this week

Learners build in VS Code with Claude Code or Codex, plus the course's Python starter repository; teach the concepts vendor-neutrally. Anthropic describes Claude Code as "a flexible agent harness" whose core primitives it used, through the Agent SDK, to build a long-running agent harness [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. That makes it a worked example of Sections 2 and 5. Anthropic also notes that product managers and salespeople "can use Claude Code to contribute an eval task as a PR" [source: https://www.anthropic.com/research/demystifying-evals-for-ai-agents, accessed 2026-12-15]. OpenAI documents Codex in its own section of developers.openai.com [source: https://developers.openai.com/api/docs/guides/function-calling, accessed 2026-12-15]. No external source covers the starter repository. For LO5, learners write a three-line card per tool (what it can read, do and remember), then hand the Section 3 tool spec to the coding agent to build.

## Appendix A: Source ledger

- https://www.anthropic.com/research/building-effective-agents (modified 2026-10-09): agent/workflow definitions; loop; stops; tools; routing; costs.
- https://www.anthropic.com/research/demystifying-evals-for-ai-agents (modified 2026-10-18): eval and harness terms; 20-50 tasks; graders; CORE-Bench; Claude Code.
- https://openai.com/index/why-language-models-hallucinate/: guessing; abstention.
- https://arxiv.org/pdf/2509.04664v1: 20% singleton example.
- https://arxiv.org/html/2210.03629v3: ReAct.
- https://www.nature.com/articles/s41586-024-07421-0: semantic entropy.
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls: tool loop; is_error; strict; retries; injection.
- https://developers.openai.com/api/docs/guides/function-calling: strict mode; function calls; Codex.
- https://ai.google.dev/gemini-api/docs/generate-content/function-calling: thought signatures.
- https://www.anthropic.com/research/writing-tools-for-agents: high-signal results.
- https://platform.claude.com/docs/en/build-with-claude/structured-outputs: output_config.format; parse().
- https://developers.openai.com/api/docs/guides/structured-outputs: text.format; refusals.
- https://openai.github.io/openai-agents-python/running_agents/: Runner; max_turns.
- https://openai.github.io/openai-agents-js/guides/running-agents/: maxTurns default 10.
- https://openai.github.io/openai-agents-python/ref/result/: guardrail tripwires.
- https://www.anthropic.com/research/trustworthy-agents: hand-back calibration.
- https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices: role; 3-5 examples.
- https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview: prompt vs model fixes.
- https://developers.openai.com/api/docs/guides/prompt-engineering: snapshot pinning; evals.
- https://developers.openai.com/api/docs/guides/prompting/migrate-from-prompt-object: prompts shut down 2026-11-30.
- https://platform.openai.com/docs/changelog: June 2026 deprecation.
- https://www.anthropic.com/research/effective-context-engineering-for-ai-agents: finite context.
- https://platform.claude.com/docs/en/models/overview: Claude tiers and prices.
- https://developers.openai.com/api/docs/pricing: OpenAI prices.
- https://platform.claude.com/docs/en/build-with-claude/effort: effort levels.
- https://developers.openai.com/api/docs/guides/reasoning: reasoning.effort.
- https://ai.google.dev/gemini-api/docs/gemini-3: thinking_level.
- https://platform.claude.com/docs/en/about-claude/models/choosing-a-model: start small vs Opus default.
- https://developers.openai.com/api/docs/guides/model-selection: GPT-6.2 Sol; GPT-6 Luna.
- https://openai.github.io/openai-agents-python/tracing/: tracing default.
- https://www.computerworld.com/article/4059383/openai-admits-ai-hallucinations-are-mathematically-inevitable-not-just-engineering-flaws.html: headline recorded as a disagreement (Appendix C).

## Appendix B: Claims in the week's own wording

| # | Claim (week wording) | Verdict | Source / note |
|---|---|---|---|
| LO1 | A fluent AI answer can still be wrong | Supported | Kalai et al.; OpenAI; Farquhar et al. |
| LO2a | Agent = "a model in a loop with tools and memory" | Partly supported | Memory is an augmentation (building-effective-agents) |
| LO2b | One-off prompt vs delegated work vs fixed workflow | Supported | building-effective-agents |
| LO2c | Label each a task or a goal | Framework definition, not empirically testable | Course framework |
| LO3 | Loop: reason, call tool, read result, decide, stop | Supported | ReAct; handle-tool-calls; Runner |
| LO4a | Complete G/T C S prompt; TCR vs GCS | Framework definition, not empirically testable | No expansion confirmed |
| LO4b | Stopping condition and/or hand-back trigger | Supported | building-effective-agents; trustworthy-agents |
| LO4c | System prompt as versioned file recording why | Supported | OpenAI migration and snapshot guidance |
| LO5a | State what each tool can read, do, remember | Partly supported | Three-way card is course framing |
| LO5b | Tool spec: inputs, outputs, failure, checkable output | Supported | Claude and OpenAI tool docs |
| LO6 | Harness with step and cost limits and I/O checks | Supported | max_turns; guardrails; cost cap is custom code |
| LO7 | Tier, effort level, token surface | Partly supported | "Token surface" undefined in sources |
| LO8a | Check an output "in a few minutes" | Partly supported | No source gives a time |
| LO8b | At least 20 cases before features | Supported | 20-50 tasks "a great start" |
| LO8c | Run against it and save the runs | Supported | Transcripts; SDK tracing |
| LO9 | Fix: context, effort, prompt/harness, new conversation | Partly supported | "New conversation" inferred |
| T1 | Chat vs fixed workflow vs agent | Supported | building-effective-agents |
| T2 | Loop steps including "stop" | Supported | handle-tool-calls; Runner |
| T3 | Tool definitions, schemas, results, failure | Supported | handle-tool-calls; function-calling |
| T4 | Checkable schemas; malformed output | Supported | Claude and OpenAI structured outputs |
| T5 | Limits on steps, time and cost; I/O checks | Partly supported | No retrieved page documents time or dollar caps |
| T6 | Done, give up, hand back | Supported | building-effective-agents; trustworthy-agents |
| T7 | System prompts, examples, versioned prompts | Supported | Claude best practices; OpenAI migration |
| T8 | Capability, cost, speed; smaller model enough | Supported | models overview; pricing; model guides |
| T9 | Test set first; traces; checking runs | Supported | demystifying-evals; SDK tracing |

## Appendix C: Unread sources, disagreements, Not supported claims

**Seed material.** Seed material prompt-template-seed.md not supplied; course-framework terms used as written, no expansions confirmed.

**Sources left unread or only partly read.**
- Snippets only: Kalai et al. PDF; ReAct HTML; Farquhar et al.; OpenAI function-calling, structured-outputs, reasoning, model-selection and prompt-migration pages; Gemini pages; Agents SDK tracing and result pages; writing-tools; context-engineering; trustworthy-agents; Claude prompt-engineering overview.
- Not read: OpenAI "A practical guide to building agents"; Anthropic "Effective harnesses for long-running agents"; Claude task-budgets, stop-reasons and refusals pages; Claude Agent SDK budgets; Claude Code and Codex setup docs; Gemini pricing; "On the Brittle Foundations of ReAct Prompting".
- Excluded as aggregators or SEO: finout.io, pricepertoken.com, benchlm.ai, geotoolbox.ai, techjacksolutions.com, docs.avalai.ir, tutorial blogs.

**Disagreements and framing conflicts.**
1. On 22 September 2025, Gyana Swain wrote in Computerworld that "OpenAI admits AI hallucinations are mathematically inevitable, not just engineering flaws". OpenAI's own post says hallucinations are not inevitable, because models can abstain. This brief follows the primary source.
2. Anthropic's choosing-a-model page offers both efficiency-first (Haiku 5.5) and "Most workloads start with Claude Opus 5.5". OpenAI's prompt-engineering page calls gpt-6.3-astra "a strong default", while its model-selection page says start with GPT-6.2 Sol. Teach both strategies, gated by evals.
3. demystifying-evals says SWE-bench Verified went "from 40% to >80%" in one year, and elsewhere that scores "started at 30% this year". Neither is used in the body.
4. building-effective-agents still names Claude Haiku 4.5 and Sonnet 4.5 in its routing example; the models page lists both as older models. Use current names.
5. "Accuracy first, then cost" wording appears only in a third-party copy of older OpenAI docs and is not used.
6. The week frames memory as part of what an agent is; Anthropic treats it as an augmentation, and the body follows Anthropic.

**Not supported claims.** The time threshold "in a few minutes" (LO8a) has no source. "Token surface" has no vendor definition.

**Product-window caveat.** Most vendor documentation pages show no visible update date; currency is inferred from content (late-2026 models; OpenAI's pricing page cites a February 2027 promotion end). The Section 4 SDK exception types and the Claude `usage` field names in Section 5 were not confirmed on a retrieved page. No beta or preview features are used in the code excerpts.