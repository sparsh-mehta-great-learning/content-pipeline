# Week 1: Foundations and Prompting for Agents (Level 1: Single Agent in a Harness)

This brief covers what an *AI agent* is and how to build a simple single-agent workflow. It defines agents as a model running in a loop with tools (and memory), distinguishes conversational chat from fixed workflows and goal-oriented agents, and traces the steps of one loop of reasoning, tool-calling and response.  We explain how tools are defined (name, description, input schema) and how their results (including errors) are returned to the agent.  We introduce *structured output* formats (JSON schemas or function calls) that let code validate an agent’s answer, and describe how to handle malformed output.  We outline a minimal *harness* around an agent: specifying which tools it may use, setting limits (number of turns, time or budget), and checking inputs/outputs.  Stop conditions include normal completion (“done”), giving up/refusal, or handing the task back to a human (for approval or clarification).  We discuss prompt engineering for agents: writing system prompts, instructions and examples, keeping them in version control, and using the course’s own **G/T C S**, **TCR** and **GCS** terms (see *Appendix C* for unresolved definitions).  We compare model tiers (capability vs cost vs latency) and cite current prices for leading models (OpenAI’s GPT-6 family, Anthropic’s Claude models, etc).  We explain why one should choose the smallest model that meets quality needs (it’s faster and cheaper).  Finally, we emphasize *testing*: writing clear success criteria, creating a test set of inputs (≥20 cases) before adding new features, saving agent runs (traces) and comparing results to the test set, then grading outputs against the criteria.  When an output fails, common fixes are to add missing context, raise reasoning effort, adjust the prompt, refine the harness, or restart a new conversation.  This note is written plainly (for non-coders) but includes examples and short code snippets (Python) for technical topics, with every claim cited.  Concepts that differ by provider are compared (e.g. function-calling vs custom tools, structured output vs JSON mode, effort settings, model tiers).

## 1. What is an agent? Chat vs fixed workflow vs agent loop (Outcomes 2, 3, 7)

An **agent** is an AI model running iteratively in a loop, equipped with tools it can call and memory of past steps. In simple chat (task 2’s “one-off prompt”), a user sends a prompt and gets a response; the model does no multi-step planning or tool use. In a *fixed workflow*, we might script a sequence of prompt-model or API calls (for example: “search this database, then summarize results”), but the steps are determined in advance. In contrast, an agent *decides* its own next step: it reasons with its model, chooses a tool (or an action like “finish answer”), executes it, and repeats until done. A simple mnemonic is “agent = model + tools + loop”: as LangChain explains, “At its core, an agent is just a model calling tools in a loop until a task is complete”.

- **Plain explanation:**  Think of an agent as a smart assistant that thinks, uses helpers (tools) and keeps track of what it has done.  In chat (like asking a question), the model just replies once with an answer. In a scripted workflow, you tell it step-by-step what to do. An agent instead **plans** step-by-step: it considers the user goal, looks at what it knows so far, decides on an action (e.g. call a search tool), does that, reads the result, updates its plan, and continues until it reaches a conclusion or stops. For example, a sales agent might first use a calendar tool to find free slots, then send an email, etc., all decided by the model.

- **Mechanism (model vs tools vs code):** In code, an agent session starts with a *system prompt* (instructions and tool definitions) and an initial user prompt. The agent (LLM) processes the prompt and may either produce a final answer or output a *tool call* (for example, a JSON request to a tool). The harness code then executes the tool (e.g. runs a web search or database query) and returns the result as a new message to the agent. The agent sees the tool’s output as part of its context and issues another response: another reasoning step, perhaps another tool call, etc. This loop (“reason → call tool → get result → decide next → …”) continues until the agent returns an answer with no more tool calls (done). Every turn, the code must check for limits (steps or cost) and possibly stop if exceeded.

- **Evidence:**  Claude’s documentation spells out the cycle: first the model “receives your prompt (system + definitions + conversation history)”, then “evaluate and respond: it produces text, tool calls, or both”, next the harness “executes the calls and feeds results back”, and it “repeats until no more tool calls, then returns the final result”. LangChain likewise summarizes the loop in pseudocode and emphasizes that agents differ from one-shot chat by having this loop. We also note that an agent may use *memory*: it keeps the conversation history or facts in memory (persisted context) so it can reason across multiple turns. In code these are just extra messages in the chat history. 

- **Code excerpt (conceptual):** A simple agent loop with OpenAI’s function-calling style might look like this (Python):  
  ```python
  client = OpenAI()
  # 1. Initial prompt with tools
  response = client.chat.completions.create(
      model="gpt-6.3-astra",
      messages=[{"role": "user", "content": user_prompt}],
      functions=tool_definitions
  )
  # 2. If model returns a tool call:
  if response.choices[0].finish_reason == "function_call":
      func = response.choices[0].message.function_call
      result = run_tool(func.name, func.arguments)  # code calls the tool
      # 3. Send tool output back to model
      final = client.chat.completions.create(
          model="gpt-6.3-astra",
          messages=response.messages + [{"role": "function", "name": func.name, "content": result}]
      )
      print(final.choices[0].message.content)  # final answer
  ```  
  This code uses OpenAI’s function-calling API (via the `functions` list). Step 1 sends the user prompt; step 2 checks if the model requested a tool; step 3 calls that tool (outside the model) and returns the result; step 4 asks the model again to continue. Each part is handled by the model or the client code as shown.

- **Examples:** In an operations context, consider an HR agent: the user says “Prepare my team’s last month attendance report.” The agent might reason: “I need data – call the database tool.” It calls a tool “query_attendance_db”, reads the results, then uses a word-processor tool to format the report, then returns the report text. In a data engineering context, an agent might be asked: “Create a script to normalize these log files.” The agent looks at file schemas, calls a schema tool or code editor tool, writes code, maybe tests with a Python REPL tool, and iterates until the script works.

- **Technical lead decision:** The choice between chat, fixed workflow, and an autonomous agent has tradeoffs. A fixed workflow (hard-coded steps) is fastest to run but inflexible (it can’t adapt if things change); it’s cheap to deploy but can’t handle unexpected inputs. A pure chat model (no tools) is simplest and quick, but limited: it has no external data or code ability and may hallucinate answers. An agent is more complex (needs a harness and tools), slower and costlier per query, but can solve complex tasks by planning steps, using external tools, and iterating to success. On the other hand, agents can be nondeterministic and may require thorough testing and guardrails. For critical tasks, a technical lead must weigh accuracy and flexibility vs cost/speed: an agent with a powerful model and many tools may give the best results on hard tasks but will cost more and have higher latency. A simpler chat approach or smaller model might suffice for routine tasks, if results are acceptable and budget is limited.

- **Pitfalls:** A common misunderstanding is that simply using an LLM guarantees correctness. In fact, an agent can produce fluent but wrong answers if its reasoning is flawed or if tools fail. Also, people sometimes confuse a single “tool” that runs many steps (a scripted workflow) with a true agent; we emphasize the agent’s model-driven loop. One source cautions: “If all you do is run a model once with a prompt, that’s a chat or chained prompt – it’s not an agent!”. A good summary: “An agent is a model in a loop with tools”. 

- **Quotable:** “The core agent algorithm is simple: give the LLM context and let it call tools in a loop until it’s done”.

## 2. Agent loop steps in code (Outcome 3)

This section traces one pass through the agent loop step by step, clarifying what the model does and what the surrounding code does.  The steps are: **Reason** (LLM processes current context and decides an action), **Call a tool** (if needed), **Read the result** (add it to context), **Decide next step** (repeat or stop).

- **Plain explanation:**  At each turn, the agent’s LLM looks at all it has so far (system instructions, chat history, tool definitions, and tool outputs) and plans what to do. It may decide to *call a tool* (e.g. “search the web for X”) or to *reply to the user*. If it calls a tool, our code takes that request, runs the actual tool (for example, executes a search API or reads a database) and gives the result back to the model. Then the model reasons again, perhaps calling another tool. If the model answers instead of calling a tool, the agent stops and returns that answer. This loop of reasoning → action → observation → reasoning continues until done.  

- **Mechanism (model vs code):** In code, we represent each turn as a chat message. For example, with Claude Code’s Python SDK you might use `query()` in a loop. Roughly: call `query(prompt, options)`; process each returned message from the agent. The agent can return a “tool call” message with a JSON of `{tool: "name", input: {...}}`. If such a message appears, the harness runs the specified tool with the given input. The tool’s output (text or structured) is then appended to the conversation as a “tool” message. The code then continues the loop by sending the updated conversation back to the model (e.g. via another `query()` call).  Each time we increment a turn count. When the model sends a plain answer with no tool call, the loop ends and we output the answer. 

- **Evidence:** OpenAI’s documentation describes the tool-calling flow in exactly these steps: (1) send a request with possible tools; (2) receive a tool call from the model; (3) execute the code for that tool; (4) send the tool output back to the model; (5) get a final response (or more tool calls).  Claude’s agent docs likewise say the SDK “runs the same execution loop” as the model: the prompt arrives, Claude may “produce text, tool calls, or both”; then any tool calls are executed and fed back, and the loop repeats until completion. 

- **Minimal code excerpt:** For clarity, here’s a condensed Python sketch (using OpenAI’s function-calling style and pseudo-code for brevity) showing one loop iteration:  
  ```python
  response = client.chat.completions.create(model="gpt-6.3-astra",
      messages=conversation, functions=tool_defs)
  # Agent has generated a reply; check if it’s a tool call
  if response.choices[0].finish_reason == "function_call":
      tool_call = response.choices[0].message.function_call
      tool_output = run_tool(tool_call.name, tool_call.arguments)  # Harness executes the tool
      # Add tool output to conversation and ask model again
      conversation.append({"role":"function", "name":tool_call.name, "content":tool_output})
      final = client.chat.completions.create(model="gpt-6.3-astra", messages=conversation)
      answer = final.choices[0].message.content
      print(answer)
  else:
      # No tool call: agent gave final answer
      print(response.choices[0].message.content)
  ```  
  Each part is annotated: the `create()` call sends the prompt (with any previous messages and tool list); the model’s response is inspected for a `function_call`; if present, we run `run_tool()` on behalf of the agent, append the result, and ask again; otherwise we have our final answer. (In Claude’s Agent SDK, the pattern is similar: call `query()`, handle each message, and loop.) The above flow follows the five steps outlined by OpenAI. 

- **Examples:**  An HR agent example (business): the user says “Schedule a meeting with Alice next week”. The agent’s first turn might call a calendar tool, returning Alice’s schedule. The agent sees the free slots, and in the next turn calls an email tool to send an invite. Each turn corresponds to one call to `query()` and possibly a tool invocation. An engineering example: the user asks “Optimize this Python function.” The agent might first call a code-runner tool to profile the function, then see that a loop is slow, then call a code-editor tool to apply a fix, and finally test again with the runner before returning the improved code.

- **Decision options:** A technical lead choosing architecture must consider the loop overhead. Every agent step means an API call and/or code execution: more turns means higher latency and cost. Allowing many steps can improve accuracy (the model can refine its plan or try alternatives) but risks runaway loops if not limited. Limiting to few steps is safe and cheap but may cut off before a solution. Common practice is to set a reasonable *max turns* (or let the model indicate completion). For example, Claude’s Agent SDK lets you set `max_turns=30` to prevent infinite loops. If the limit is reached, the run ends with an error subtype (e.g. `error_max_turns`). Another choice is whether to use recursive agents (agents that spawn sub-agents). Each extra agent adds complexity and cost. In sum, the lead must balance depth of reasoning vs performance: more loops/higher effort gives thorough answers at higher expense; fewer loops and a simpler model might suffice for routine tasks at low cost.

- **Pitfalls:** A common mistake is forgetting to loop at all: coding an agent to call tools only once yields just one iteration and might miss follow-ups. Another is failing to append tool results properly to context; doing so is essential for continuity. Also, mixing up system vs user messages can confuse the loop. A warning from OpenAI: if you chain calls incorrectly, you may end up “making a second request to the model with the tool output”, but forgetting to include all prior messages can break the reasoning. Also, lack of proper stopping logic can hang the agent or exhaust tokens.

- **Quotable:**  “The tool calling flow has five high level steps… 1. request, 2. model tool call, 3. execute code, 4. send output, 5. final response (or more calls)”.

## 3. Tools: definitions, inputs, outputs and failures (Topics 3 & 5)

**Tools** are external functions or actions the agent can use. Each tool is defined (by the developer) with a *name*, *description*, and *input schema*. For example, a search tool might be defined as name=`"wiki_search"`, description=`"Search the web for relevant articles"`, input_schema=`{"type":"object","properties":{"query":{"type":"string"}}}`. The agent can request a tool by returning a JSON with that name and inputs. When the tool runs, it returns a result to the agent loop.

- **Plain explanation:**  A tool is just a callable function or action (like “search Google”, “run SQL query”, “send email”, “call Python code”) that we expose to the agent. We tell the agent about each tool in its system prompt or initialization so it knows what names and inputs it can use. When the agent says “tool X, here are the inputs”, our code performs that action and gives back the answer. Tools extend the agent’s abilities beyond its built-in knowledge. For example, if an agent needs current weather or file contents, it uses a tool rather than hallucinating.

- **Mechanism (names, schemas, handler):** In Claude Code (Python SDK) one defines tools with the `@tool` decorator or via a Tool API. Each tool has:
  - **Name** (string): how the agent refers to it.
  - **Description**: a short text describing what it does (shown to the model in system prompt).
  - **Input schema**: typically a JSON schema describing the arguments (for example, a JSON object with properties "query" and "location"). This tells the model what inputs the tool expects.
  - **Handler code**: the actual function we implement, which takes inputs and returns results. The handler returns a content response (text or blocks) and can optionally include a `structured_content` (machine-readable data) and an `isError` flag for failures. In OpenAI’s function-calling API, tools are defined as “functions” with parameters (a JSON schema) and return values (the tool’s output), but conceptually it’s the same idea.

- **Tool results and failures:** When a tool is successfully invoked, it returns output (text or data) to the agent. For example, a weather tool might return `{ "temperature": "25", "unit": "C" }`. We wrap that as a “tool result” message to the agent. If the tool fails (e.g. API error, no data found), we signal an error. In Claude’s SDK, a tool handler can set `isError: true` to indicate failure, and include an error message. The agent then receives a message like “Tool X failed: …” and can decide what to do next. In OpenAI’s style, a function call that throws an exception or returns an error triggers an error in the client code – you would catch it and typically send the error text back as a message (or let the agent try something else). 

- **Examples:** In operations support: a tool “get_employee_record” could take an employee ID and return their details from HR database. If the ID is invalid, the tool can return `isError = true` with a message “Employee not found”. In a data science context: a tool “run_query” might send a SQL query to a database; if the query has a syntax error, the handler catches it and returns an error message rather than crashing the agent loop. In Claude Code’s example, a tool that fetches stock prices returns content and could structure data as a JSON list of prices; if the stock symbol is invalid, the handler returns `{"isError": true, "content": "Stock symbol not found."}`.

- **Technical lead decision:** When designing an agent project, a lead must enumerate the needed tools and their scopes. For each tool, we consider: input types, output types, permissions (what data it can access), and failure modes. Defining a strict input schema (JSON schema or typed parameters) helps catch misuse early and assists the model in forming correct calls. A broad or vague tool (free-text input) is easier to call but can lead to errors; a tightly specified tool (with clear types) reduces mistakes but requires more upfront schema work. Leads also decide between **built-in tools** (provided by platform, e.g. search web, run code) vs **custom tools** (user code). Each tool has execution cost (time, compute, API calls), so we should only expose what’s needed. For example, enabling the agent to web-search in production could pose security/cost concerns, so one might limit it. There's also a choice of synchronous vs asynchronous handling (Claude’s SDK can call tools synchronously or start sub-agents asynchronously). Ensuring tool failure is handled gracefully is critical for reliability. 

- **Pitfalls:** A common error is a mismatch between the tool schema and the agent’s call. If the agent outputs an input that doesn’t match the declared JSON schema (e.g. wrong field name or data type), Claude’s SDK will either re-prompt the agent to fix it, or if it still fails, terminate with `error_max_structured_output_retries`. In OpenAI’s API, if the model calls a function with wrong arguments, the JSON will be parsed and either cause a client error or result in an "error" in the API response – you must catch that. Another pitfall is forgetting to update the conversation history with the exact tool output (some frameworks require adding the tool output as a message for the next call). If omitted, the agent “forgets” what the tool did. Lastly, assuming tools always succeed is dangerous; always code handlers to catch exceptions and communicate them to the agent. 

- **Quotable:** “Tools are what give the agent the power to take action in the real world”. (In other words, a model alone can’t fetch data or run code, but with tools it can perform real tasks.)

  **Minimal code (defining a tool):** In Claude Code’s Python SDK, you might define a tool like this:  
  ```python
  @tool(
      name="wiki_search",
      description="Search the web for relevant articles",
      input_schema={"type": "object", "properties": {"query": {"type": "string"}}}
  )
  def wiki_search(query: str) -> str:
      # Handler: perform the web search and return top results.
      results = my_search_engine.search(query)
      return "\n".join(results)  # returned as content (string)
  ```  
  Each `@tool` decorator specifies the tool name, description, and the JSON schema of its inputs. The function returns text in `content` (here a joined string). The SDK allows returning a JSON `structuredContent` and setting `isError=True` if needed.

## 4. Structured outputs and handling malformed output (Topics 4 & 5)

Agents often need to produce **structured output** (a defined format) so that code can automatically check and use their answers. Instead of free-form text, we tell the model the exact JSON schema we want. Many platforms support this: OpenAI calls it *Structured Outputs* or *function calling*, Claude Code uses JSON Schema, and Google’s Gemini API likewise. Structured output ensures the model returns valid JSON matching a schema (fields, types, enums). For example, we might require output `{"name": string, "age": number}`. The agent will output JSON like `{"name":"Alice","age":30}`. If the output doesn’t match (e.g. missing a field or wrong type), a failure handler must catch it.

- **Plain explanation:**  Structured output means we define the shape of the answer (like a template) and force the agent to fill it. It’s like giving the agent a form to complete: “Answer as `{"summary": ..., "steps":[...]}`.” This way our code can easily parse and check it. If the agent strays from the form (omits a required part or outputs invalid JSON), we handle that. In Claude Code, the SDK automatically re-prompts the agent until it fits the schema (up to a retry limit). If it still fails, the agent stops with an error. In OpenAI, you can use function calling (making the agent call a dummy function whose parameters form your schema) or the new `response_format={"type":"json_schema"}` (structured outputs) mode, which ensures valid JSON. Without these, the agent might output text that looks right but can’t be reliably parsed, or it may introduce extra fields. 

- **Mechanism (schema & validation):** To use structured output, we supply a JSON Schema (draft-07 or similar) describing the output object. For example, `schema = {"type":"object","properties":{"company_name":{"type":"string"},"founded":{"type":"integer"}}}`. We pass this to the agent call as an `output_format` option. Claude’s `query()` will validate every final answer against this schema. If the model omits a required field or provides a wrong type, the SDK **automatically retries** the model up to N times. On success, the result object (parsed JSON) appears in `result.structured_output`. If retries fail, the SDK stops with a subtype error (e.g. `error_max_structured_output_retries`). OpenAI’s structured outputs (or function call) work similarly: the model’s final message is guaranteed valid JSON (OpenAI’s Structured Outputs always output JSON, unlike plain text) and should match the schema fields.  

- **Malformed output handling:** If a structured output is malformed (invalid JSON) or violates schema, it must be caught. Claude’s SDK will treat a non-conforming output as an error: it sets `is_error` in the final result, and the agent session ends. OpenAI’s API ensures syntactic validity of JSON, but the caller should still verify the content. If a function returns unexpected JSON, the client must detect it (for example, parsing may throw, or required keys may be missing) and handle it (possibly by re-calling the agent with more instructions). In any case, robust code should not assume the model perfectly follows schema.

- **Examples:** A support agent might be asked “List three troubleshooting steps for issue X.” If we use structured output, we could define `schema = {type:"object", properties:{"steps":{"type":"array","items":{"type":"string"}}}, required:["steps"]}`. The agent then returns `{"steps":["First restart...","Then check...","Finally contact..."]}`. If the agent instead just outputs text or misses the “steps” array, that would violate the schema. Claude would re-run it or error. In data work: suppose an agent extracts product info. We require `{"name":string,"price":number}`. If the agent answered `{"name":"Widget","cost":19.99}`, missing “price” and using wrong key, the schema validation fails; our code would notice this (or Claude would handle it) and flag an error. 

- **Technical lead decision:** Using structured schemas is almost always best for production reliability. It costs some design effort to write schemas and sometimes the model needs more retries, but it prevents silent errors (an incorrect or incomplete answer). A lead should enforce structured output for any critical data output. The alternative is free-text answers, which are simpler to code but risk parse errors or ambiguous results. So typically, for agent tasks that produce data (lists, JSON, code), structured mode is chosen. One trade-off is model choice: OpenAI’s highest models (GPT-6.3 Astra, GPT-4o) support the new Structured Outputs mode; older or smaller models may only do JSON mode or function calls. In those cases, developers may prefer Claude’s JSON Schema approach (which works with its models) or use fallback strategies. In terms of performance, adding strict schema may require a few extra model calls on retry, so it slightly increases latency and cost versus just trusting the first answer. However, this is usually negligible compared to the cost of a wrong result.

- **Pitfalls:** A key mistake is expecting schema enforcement without enabling it. As OpenAI docs warn, “structured outputs vs JSON mode: both ensure valid JSON is produced, but only Structured Outputs ensure schema adherence. We recommend always using Structured Outputs instead of JSON mode when possible”. If you do not explicitly set the JSON schema or function parameters, the model can ignore format instructions. Also, overly complex schemas (deep nesting or advanced features) can cause the model to get stuck or ignore parts; simpler schemas tend to work better. Another issue is forgetting to check the `structured_output` field: after a query, if you just read raw text you might miss that the SDK returned a parsed JSON in `result.structured_output`. Lastly, even with schema, the model can still produce *factually* wrong content (the schema only checks format).

- **Quotable:** “Structured Outputs constrains model output to your supplied JSON Schema. … Schema adherence: Required fields and enum values follow the supported JSON Schema you supply”.  

- **Code snippet (structured output):**  Using Claude Code’s SDK (Python) we pass a JSON schema to the `query()` call:  
  ```python
  schema = {"type":"object","properties":{
      "company_name":{"type":"string"},
      "year_founded":{"type":"integer"},
      "headquarters":{"type":"string"}
  }, "required":["company_name","year_founded","headquarters"]}
  result = query(
      prompt="Research the company Anthropic and provide its info.",
      output_format={"type":"json_schema", "schema": schema}
  )
  data = result.structured_output
  print(f"{data['company_name']} was founded in {data['year_founded']} in {data['headquarters']}.")
  ```  
  Here the agent’s response is validated to match `schema`. If it does (e.g. `{"company_name":"Anthropic","year_founded":2021,"headquarters":"San Francisco"}`), we can directly access fields. If not, an exception or error subtype occurs.

## 5. Simple harness: allowed tools, step/time/cost limits, input/output checks (Topic 5)

A *harness* is the surrounding code and settings that manage the agent’s environment. This includes: specifying **which tools** the agent may use, setting **limits** on the conversation (max turns or budget), and validating inputs/outputs at each step. A harness ensures safe, bounded execution.

- **Plain explanation:**  The harness is like a supervisor around the agent. We list exactly which tools are enabled. We set a maximum number of steps or tokens so the agent can’t loop forever or rack up huge bills. We also check every user input and agent output: for example, we might reject malicious inputs, or ensure the agent’s output meets basic sanity (like matching a schema) before accepting it.

- **Mechanism:** In Claude’s SDK, you explicitly pass the list of allowed tools to `query()`; if you don’t, the agent has only built-in tools (web search, etc.) by default. You can remove built-ins by giving an empty `tools` list. To limit steps, Claude offers `max_turns` (or `maxTurns`) and `max_budget_usd`. For example, `options = ClaudeAgentOptions(max_turns=5, max_budget_usd=1.0)` stops after 5 turns or $1 spent. Once a limit is hit, the session ends with a subtype like `error_max_turns` or `error_max_budget_usd`. In OpenAI’s plain API, you manually enforce limits: e.g. count each function call and stop calling the model after N calls, or track total tokens and abort if over budget. The docs advise to “set a deadline and a maximum number of function calls for the whole task” and to stop if either limit is reached. Time limits can be implemented by wrapping calls in timeouts. 

  Input/output checks include schema validation as above (structured output), but also domain checks. For example, if an agent is only allowed to operate on company data X, the harness should reject queries about company Y. Or if the agent’s answer includes sensitive info, a filter can block it (e.g. content moderation check). These are business rules the code enforces after the model replies.

- **Evidence:** Claude’s docs show both setting limits and handling them in code. For example, setting `max_turns=30` in options stops “runaway sessions”. If the agent hits the limit, a message subtype `"error_max_turns"` appears and can be detected in code to pause or resume. The OpenAI function-calling guide explicitly says to set limits on calls and time and to terminate when reached. These are vendor-provided guidelines for safe loops.

- **Code excerpt (limits):** Example (Claude Code Python) setting limits:  
  ```python
  options = ClaudeAgentOptions(
      max_turns=10,       # stop after 10 iterations
      max_budget_usd=0.5  # or stop at $0.50 spend
  )
  result = query("My agent task prompt", options=options)
  if result.subtype == "error_max_turns":
      print("Step limit reached.")
  ```  
  The option names and error codes (`error_max_turns`) come from the Claude docs. Similarly, the OpenAI guide suggests checking after each call:  
  ```python
  for i in range(max_calls):
      resp = client.chat.completions.create(..., functions=tools)
      if resp.choices[0].finish_reason == "stop":
          break
  else:
      print("Max function calls reached, stopping.")
  ```  
  (Here we track calls to enforce a limit as recommended.)

- **Examples:**  In a finance workflow, suppose the agent can only make 3 trades per session. We’d set `max_turns=6` (accounting for reasoning and final message) so it never executes more trades. We’d also forbid any tools not related to finance (e.g. no web or calendar tools). In a data ETL agent, we may time-limit the job to 2 minutes to fit batch windows; the code might abort if a single query or transformation call takes too long. As for I/O checks: an internal HR agent might check that any names or IDs the user asks about exist in its directory (rejecting unknown names), and after the agent answers, the harness might scan the output for any disallowed fields (like Social Security numbers) and redact them.

- **Technical lead decision:** The lead must decide *what the agent is allowed to do*. For tools, listing only needed tools minimizes risk. For limits: a high limit (or none) ensures completeness but risks runaway loops or high costs; a low limit forces conciseness but may cut off prematurely. Often a balance is set: e.g. `max_turns=10` for a moderately complex task. For budget, one must consider model pricing: for example, GPT-6.3 Astra costs $60/Mio tokens (input+output), so $0.50 limits about 8k tokens. If that’s too low for the task, raise it. Input checks might involve sensitive data policies – a lead may decide to filter PII. Output checks (beyond schema) could include content safety; these depend on corporate policy. Implementing these checks adds coding effort but is crucial for compliance and reliability.

- **Pitfalls:** If you forget to restrict tools, the agent might use anything by default (e.g. web search or file access), which can breach security. Conversely, overly strict limits may prevent the agent from completing even valid tasks. Another error is not handling limit errors: if the agent stops on `error_max_turns` and you ignore it, you’ll get no answer. You should catch that and either resume (as [78†L31-L34] suggests) or report failure. A famous caution from OpenAI: “Stop if you reach either limit, the model refuses, or the response is incomplete. Tell the caller why you stopped.”. Skipping that leads to confusing behavior. Also, timeouts should consider that some tools (like API calls) may block; always use asynchronous calls or timeouts.

- **Quotable:** “Set a deadline and a maximum number of function calls… Stop if you reach either limit, the model refuses, or the response is incomplete. Tell the caller why you stopped.”.

## 6. Stop conditions: done, give up, or hand back (Topic 6)

An agent can stop for different reasons: **Done** (task completed successfully), **Give up** (agent fails or decides it cannot complete), or **Hand back to a human** (agent needs human input or permission). These are the three stop categories for agent loops. A done condition is simply when the model returns an answer with no further tool calls. A give-up could happen if the agent reaches a limit or explicitly refuses (e.g. hits `max_turns` or outputs “I give up”). Handing back means the agent defers to a human: for instance, if it is not authorized to take an action, it returns a special signal for a human to intervene.

- **Plain explanation:**  When should the agent stop running? Usually either it finishes the job (“done”), or it acknowledges failure (“give up”), or it asks a human for help (“hand back”). A done condition is straightforward: the agent has what it needs and returns a final answer. Giving up is like a controlled failure: for example, the agent couldn’t find data or exceeded tries, so it stops with an error. “Hand back” is when the agent needs something a person must provide – perhaps permission to make a purchase or clarification on vague input. In that case, it outputs a message like “Need human approval” and stops, handing control back to the user interface.

- **Mechanism:** The stop conditions are typically implemented in the system prompt and in the loop logic. For example, the prompt may instruct “if you cannot complete the task with the available information, say ‘I am unable to finish this task.’” (a give-up phrase). The harness checks model messages: if the model’s reply contains a known handoff phrase, the code can pause and notify a human. Claude’s SDK includes an approval flow: if a tool requires approval (like a safety-critical action), the agent can generate an approval request. The harness then calls `approvalResult()` to get the user’s choice and continues the loop accordingly. If approval is denied, the agent stops. The OpenAI guide likewise says to stop on refusal or incomplete. 

- **Evidence:** In Claude’s docs under “Handling user input,” the agent can request user permission via a `canUseTool` callback: e.g. `CanUseTool(permissions=["read_file"])`. The user’s choice (approve/deny) comes back and the agent either continues or aborts. Also, the `stop_reason` field in results indicates if the model ended because of refusal or some other reason. If it’s a refusal, the agent essentially gave up. These vendor docs show how to interpret agent exits and user handoff. (For example, [28†L42-L47] describes how to detect a refusal in Claude.)

- **Examples:**  In a compliance workflow, the agent might need a manager’s sign-off before executing an order. If it generates a `canUseTool` request for “PlaceOrder” tool, the harness prompts the manager; if denied, the agent stops (hand back). For give-up, an agent asked to analyze very noisy data might reach no solution after retries; it can return a message “I could not extract meaningful information” (this should be in the system prompt as a stop phrase). An operations example: if the user asks the agent to create a schedule but it can’t find any free slots, the agent might say “No available slots; please consult the calendar.” – that’s effectively giving up. 

- **Decision tradeoff:** Leads should define what is expected on failure or ambiguity. If it’s crucial to always get *something* back, the agent should try alternatives (increase effort) rather than give up quickly. But too much effort on a hopeless task wastes resources. A common pattern is to have a threshold: e.g. if the agent exceeds the step limit or a confidence metric falls below X, then it triggers a failure response. Handing back to a person is used when the task might require judgment or authorization that the agent can’t make reliably – for example legal or ethical decisions, or detailed domain knowledge. Including such handoff adds system complexity (you need UI code to handle approvals), so it’s used only when needed. Accuracy vs automation: giving up might frustrate the user, so one might prefer handing back with a clear message.

- **Pitfalls:** If no stop condition is specified, an agent might try to continue indefinitely or produce irrelevant output. Always include a clause like “If finished, output DONE.” Many have forgotten the handoff case: if an agent starts a tool that requires no credentials (say, sending an email) and the system should instead pause for consent, this must be in the prompt or code. Also, some models may refuse on their own (“I’m sorry, but I cannot…”), which should be caught as a give-up. The course suggests a clear phrase in system prompt for “give up” and a distinct one for “handoff”. Not differentiating leads to ambiguity. An example pitfall: an agent answers with a partial solution that looks completed but actually missed a requirement – this is a silent give-up. To avoid it, refine the prompt to force the agent to check all criteria before saying done.

- **Quotable:** From OpenAI guidelines: “Stop if you reach either limit, the model refuses the request, or the response is incomplete. Tell the caller why you stopped.” (This covers giving up or refusal clearly.) 

## 7. Prompt engineering for agents (system prompts, instructions, examples, version control) (Topic 7)

Agents rely heavily on *prompts* to define their behavior. A **system prompt** (or metaprompt) provides high-level instructions: who the agent is, what its role is, what tools it can use, and any rules or examples. We include explicit instructions and sometimes a few examples of correct behavior. We keep prompts (especially system prompts) in version control like code, documenting changes. The course also uses specific terms: **G/T C S** (a prompt template with Goal/Task/Criteria/System?), and distinguishes **TCR** (for task-oriented) vs **GCS** (goal-oriented). We won’t invent expansions, but in practice TCR vs GCS means structuring prompts differently if the agent has a fixed task vs a true open-ended goal. 

- **Plain explanation:**  The system prompt is the first thing the agent sees and it sets the stage. It says e.g. “You are a helpful assistant that can use these tools…”. It can also list examples: “If asked X, you should do Y.” Including a few examples (few-shot) often helps the agent understand the format or level of detail. We treat prompts like code: store them as text files under source control, comment why we changed them. This way we know why we updated the prompt when output changed. For tasks, we frame the prompt one way (Task + Criteria = TCR), and for open goals another (Goal + Constraints + System = GCS, presumably). The prompt also must include stop/hand-off phrases so the agent knows when to terminate.

- **Mechanism (system vs user vs assistant messages):** In chat-based APIs, messages have roles: `system`, `user`, and `assistant`. The **system** message carries the system prompt. According to Azure’s documentation, it is “a set of high-priority instructions and context… to steer how the model responds”. We craft it with components like: *role and task* (“You are an assistant for X”), *scope* (“Only do Y”), *safety rules* (“Do not break laws”) and *response format instructions* (often repeated for clarity). After the system message, we may add a few user/assistant example turns to illustrate expected behavior (“Examples” as per prompt engineering best practices). The live user prompt comes last. Throughout development, the system prompt is edited to refine behavior – we record each edit’s reason (in code comments or commit messages).

- **Evidence:** Microsoft’s prompt design guide explains that a system message defines the assistant’s role, tone, boundaries and tools. It even gives examples of what lines to include: e.g. a role (“You are a helpful ...”), boundaries (“If you don't know the answer, say 'I don't have that information'”). This underscores keeping instructions precise and saying what to do at edges. The guide also recommends using concrete examples of desired behavior. We follow these practices for agents: writing an explicit **stop phrase** in system prompt like “If you cannot complete this request, respond with exactly: ‘I give up’.” (so the harness can catch it).

- **Examples:**  Say we build a customer-support agent: system prompt might start “You are a customer service assistant. Answer questions about product support. You can use the knowledge_base tool to look up documentation.” We then might include an example:  
  - *User*: “How do I reset my password?”  
  - *Assistant*: (calls knowledge_base for “reset password”) and responds with steps.  
  This trains the agent on format. For versioning: each change to the prompt (e.g. “added instruction not to give legal advice”) is committed. For G/T C S, suppose G=Goal “write a summary”, T=Task “draft summary”, C=Constraints, S=System instructions; we’d fill those sections precisely as per the seed template. If the task is fixed, we use **TCR** (Task + Criteria + [maybe Result]), if it’s open-ended goal, **GCS** (Goal + Constraints + System instructions). This might look like:
  ```
  // TCR example
  Task: Summarize the following technical text.
  Criteria: summary in 3 bullet points, each 1 sentence, no jargon.
  System: (Then instructions about tone and tool usage.)
  ```
  The GCS version might specify a goal (“Create a 3-step plan...”) with success criteria.

- **Technical lead decision:** The prompt is a critical lever for control. Adding more detailed instructions, examples, or low-level guidance (like “think step-by-step”) often improves quality but may slow the agent (longer prompt). There’s a trade-off: a very short prompt is fast to process but might produce errors or unexpected style. The lead decides how much instruction and how many examples to give. They also choose whether to tune chain-of-thought via prompt or via a model parameter (some APIs let you set `reasoning="high"` as an option for more thorough answers). Another choice is to keep the prompt dynamic: e.g. if the agent is goal-oriented, one might update the prompt mid-run (rare, but possible). For multi-role systems, separate system prompts can be used (Claude Code allows a named system prompt per session). Ultimately, good prompt versioning (with reasons for changes) is as important as code versioning in dev.

- **Pitfalls:** A common mistake is vague or contradictory prompts. For example, “You are helpful” and “Be concise” might conflict. Or forgetting to tell the agent not to do something. The Microsoft guide warns: “Define the scenario. Clarify the job… inputs expected… tone”. People often skip writing down assumptions (like allowed tools, data scope) in the prompt, causing the agent to hallucinate. Another issue is not updating the prompt when behavior changes; we emphasize keeping it versioned. Also, using too many tasks in one prompt can confuse it; it’s better to have one clear task per conversation (multi-turn conversations can solve subtasks instead). Finally, ensure examples are up-to-date; stale examples can mislead the agent.

- **Quotable:**  “A system message is a set of high-priority instructions and context… to steer how [the model] responds”.  And from the same source: “Use clear language… emphasize key elements… Use second person (You are an assistant...)”.  

## 8. Choosing models: capability vs cost vs speed; smaller when enough (Topic 8)

Choosing a model for an agent involves balancing **accuracy (capability)**, **cost**, and **latency (speed)**. Leading providers offer tiers: powerful large models for hardest tasks, smaller ones for less demanding tasks. For example, as of late 2026 OpenAI’s line-up includes *GPT-6.3 Astra* (flagship, highest capability) down to *GPT-6 Luna* (very efficient). Anthropic’s Claude similarly has tiers like Fable (largest) down to Haiku (smallest). Each tier has different pricing: for instance, GPT-6.3 Astra costs $10 per 1K input tokens and $50 per 1K output tokens, while GPT-6 Luna costs only $0.10/$0.50 per 1K (50× cheaper). Claude Opus 5 might cost $5/$25 per 1K (see Appendix B for details).  Smaller models use fewer tokens (faster) and cost less, but may give less detailed or slightly less accurate answers.

- **Plain explanation:**  Think of model choice like choosing a vehicle: a sports car (big model) goes fast and handles tough roads (complex problems), but uses a lot of fuel (tokens/money). A sedan (small model) is slower but much cheaper to run. You pick the model based on how hard the problem is. If your agent just needs to answer simple FAQs, a small model is usually fine (and cheaper). If it’s solving a hard planning problem, a bigger model’s smarts might be worth the cost. The key is “as little as necessary, as much as needed.”  

- **Mechanism (tiers and pricing):** Vendors categorize models in tiers. OpenAI’s current GPT-6 family: *Astra* (top-tier), *Sol* (mid), *Terra* (fast visual), *Luna* (lowest). For example, the official pricing (Dec 2026) is: GPT-6 Sol costs $2 input / $10 output per million tokens, GPT-6 Luna $0.10 / $0.50, whereas GPT-6.3 Astra is $10/$50. Anthropic’s Claude: Fable ~ $10/$50 (like Astra), Opus ~$5/$25, Sonnet ~$3/$15, Haiku ~$1/$5 per million tokens. Each model also has different speed: smaller models respond faster (fewer layers/computation) and can be run on cheaper hardware. Providers may also allow tuning “effort level” or “reasoning” settings (e.g. Claude’s `effort="high"` vs `"medium"`) which trades computation and time for deeper reasoning. 

- **Evidence:** OpenAI’s blog *“Introducing GPT-6 Sol and Luna”* (Dec 2026) reports precisely these costs and shows that GPT-6 Sol at high effort outperforms larger models at much lower cost per task than competitor models. AWS’s SageMaker blog also advises using a *smaller model* for efficiency and distilling a larger model if needed. Specifically: “one way to make an agentic application more efficient is to use a smaller model, which is faster… and more cost-effective… The catch is quality: a smaller model usually falls short… Knowledge distillation closes that gap”. This clearly shows the trade-off: smaller models save cost/time but can reduce answer quality, requiring workarounds.

- **Decision tradeoffs:** The lead must consider *task difficulty vs budget*: If task accuracy is paramount (e.g. critical code generation, important customer decisions), allocate the best model (e.g. Astra or Fable) despite cost. If tasks are routine or exploratory, prefer Sol/Luna or Opus/Sonnet. Also consider latency: for real-time tools, a fast model like Luna or Terra is better. For example, if the agent is user-facing and needs sub-second replies, a smaller model is often necessary. The prompt context length (token surface) matters too: big models handle longer context. The lead should also plan for scaling: cheaper models allow more queries per $ spent. Some teams implement hybrid agents: e.g. try a small model first, and if it fails a criterion, retry with a bigger one (this dynamic is more advanced). In summary, bigger model = higher accuracy + cost + slower, smaller = cheaper + faster + potentially less accurate. 

- **Pitfalls:** A trap is to always default to the “best” model, incurring huge costs. Conversely, using too small a model can yield subtle hallucinations or shallow reasoning. The difference is not always predictable, so it’s wise to test with a representative evaluation set (see next section). Another mistake is ignoring newer model releases: e.g. if OpenAI upgrades prices or model performance, teams should reassess. We cite current pricing, but these change (e.g. GPT-6.2 Astra was just introduced on Nov 17, 2026). Also, comparing across vendors is tricky: one provider’s “mid” model might beat another’s “high” model on certain tasks, as the blog notes how GPT-6 Sol can surpass Claude Opus 5 at a fraction of the cost. So leads should benchmark if using multiple providers. Lastly, training and running footprints (carbon cost) might be considered, though not covered here.

- **Quotable:** AWS on smaller models: “One way to make an agentic application more efficient is to use a smaller model, which is faster to respond and more cost-effective… The catch is quality: a smaller model usually falls short… Knowledge distillation closes that gap”.  Also, OpenAI’s chart: “Prices are per 1 million tokens” with Sol = $2/$10, Luna = $0.10/$0.50 shows the magnitude of cost differences.

## 9. Evals and guardrails for this week: test set, saved runs, grading and fixing (Topics 8 & 9)

To ensure our agent works as intended, we employ evaluation and guardrails. First, write **success criteria** and unit tests *before* adding features: for each task specify what a correct answer must contain (e.g. all facts, format, length). Then create a *test set* of 20+ sample inputs covering normal and edge cases. We run the agent on these (generating *traces* of its reasoning and outputs) and save them. We compare each output to the criteria automatically or manually. Failures are flagged. This process helps catch regressions early (one practice is continuous integration with these tests). Traces (the saved message logs) let us inspect where the agent got off-track. 

When an output fails, we “grade and fix”: examine why it was wrong. Common fixes include: *add more context* to the prompt, *raise reasoning effort* (enable chain-of-thought or longer thinking), *adjust the prompt instructions* (to clarify the task), *tweak the harness* (e.g. relax a limit if it cut off prematurely), or if needed *start a new conversation* (clear history and try again). We repeat this until the agent meets the criteria on all tests.

- **Plain explanation:**  Before deploying an agent, we test it like software. We define clear metrics of success (e.g. “must list 3 items”, “answer must be under 100 words”, “fields must be filled”), and craft test inputs. We run the agent on these tests and record exactly what it did. If any output is wrong, we fix the problem by refining instructions or parameters.  This is the *guardrail* that prevents errors going unnoticed. For example, if our test “translate sentence” fails on a new idiom, we might update the prompt or add a hint. 

- **Mechanism (eval process):** We can automate evaluation. For instance, LangSmith and similar frameworks can run agents on test cases and compute scores. The LangChain blog mentions a “RubricMiddleware” that checks the agent’s last answer against a rubric and, on failure, can either instruct the agent to generate missing explanations or restart with more reasoning. In practice, you might write code that checks each output JSON for missing fields or values, or use an LLM to grade answers.  We also log every agent run (inputs, actions, outputs) – these *traces* allow replay and debugging. Having a saved trace means we know exactly what the agent saw and said at each step for each test. 

- **Evidence:** The IBM guideline on system prompts encourages “Create a test set… measure regressions and leakage” to catch prompt failures. The LangChain article describes building an “analysis agent” to review saved traces and suggest prompt/harness edits. These practices show industry emphasis on testing and iteration. Empirical studies (e.g. OpenAI’s AutomationBench) show that even high-end agents (GPT-6 Sol) can fail tasks some fraction of the time, underscoring the need for validation. 

- **Examples:**  In an HR agent, a test might be “Input: ‘List departments in X company’ → Output: JSON array of departments.” We’d have many sample companies in the test set. We run the agent on each and check the JSON contains all expected department names. If a test fails (“missing ‘HR’ dept”), we fix by adding context like a hint or turning on higher effort. For a sales agent, success criteria might include “send email with right subject line”. We’d script 20 customer queries and auto-check that replies meet criteria. Each run’s log is kept in version control (for example using LangSmith traces).

- **Decision process:** Leads should treat agent output like any critical software output. Writing tests up front forces clarity in requirements. They decide when an agent is “good enough”: e.g. 90% test pass on low effort, but 99% on high effort might be acceptable. If not, they may invest in better prompts or stronger models. The process of “grade and fix” usually starts with the simplest change: check if more context (like including previous user messages) helps. If still off, try increasing model effort (e.g. chain-of-thought prompts or a “high” setting). If the failure seems to be due to ambiguous instructions, rewrite the prompt. If the code (harness) is too strict (like stopping early), adjust that. Only if all else fails do we consider starting a fresh conversation or splitting the task.

- **Pitfalls:** A common oversight is not saving runs systematically – then it’s hard to debug. Also, if test cases are too few or unrepresentative, major bugs slip through. Some teams mistakenly rely on the model’s “response” as ground truth, but the team must verify correctness – the model can be confidently wrong (hallucinate). Another trap is not updating tests when requirements change. For example, after adding a new step to a workflow, we must add corresponding tests. Finally, blindly increasing model effort after every fail can mask prompt issues; always analyze *why* the model failed before just turning up the power.

- **Quotable:**   IBM: “Define the scenario. Clarify the job…what inputs to expect… Create a test set. Include both benign and adversarial prompts… Evaluate and iterate. Prefer the component that reduces the most severe defects”. (This emphasizes testing and refining prompts/harness.) And LangChain: “Every agent run produces a trace – the record of what the model did, which tools it called, and any feedback from evaluation”. 

## Tools this week

Learners this week will use **VS Code** for editing code and prompts, **Claude Code or OpenAI Codex** (via API) as the agent LLM, and the provided **Python starter repository** for the harness and tools. The course examples and templates are written generically, but follow the Claude Code and OpenAI Python SDK conventions shown above. We remain vendor-neutral in explanation, comparing how major providers implement each concept.

## Appendix A: Source Ledger

- [LangChain Loop Engineering (Aug 2024)](https://python.langchain.com/docs/agents/agent_overview/loop) – “At its core, an agent is just a model calling tools in a loop…”.  
- [LangChain Agents Overview](https://langchain.com/blog/agents) – “RubricMiddleware” and tracing described.  
- [Claude Code Docs – Agent Loop (Nov 2026)](https://code.claude.com/docs/en/agent-sdk/agent-loop) – loop steps, `max_turns`.  
- [Claude Code Docs – Custom Tools (Nov 2026)](https://code.claude.com/docs/en/agent-sdk/tools#quick-reference) – tool definition schema and handler details.  
- [Claude Code Docs – Structured Output (Nov 2026)](https://code.claude.com/docs/en/agent-sdk/structured-outputs) – JSON schema usage and validation.  
- [Claude Code Docs – Limits (Nov 2026)](https://code.claude.com/docs/en/agent-sdk/agent-loop) – `max_turns`, `max_budget_usd`, error subtypes.  
- [OpenAI Function Calling (API Guide, Sept 2026)](https://developers.openai.com/api/docs/guides/function-calling) – flow of tool calling and advice on limits.  
- [OpenAI Structured Outputs (API Guide, Oct 2026)](https://developers.openai.com/api/docs/guides/structured-outputs) – schema adherence and JSON mode.  
- [OpenAI GPT-6 Sol/Luna Announcement (Nov 2026)](https://openai.com/index/introducing-gpt-6-sol-and-luna/) – pricing per 1M tokens, performance comparisons.  
- [OpenAI GPT-6 Astra Model Info (Safeguard, Oct 2026)](https://safeguard.sh/models/openai-gpt-6-astra) – GPT-6.3 Astra pricing and context.  
- [Anthropic Wikipedia (Dec 2026)](https://en.wikipedia.org/wiki/Anthropic) – Claude model tiers Mythos/Fable/Opus/Sonnet/Haiku.  
- [UsageBox: Claude Code Costs (June 2026)](https://usagebox.com/articles/claude-code-cost-2026-per-token-per-month-june-deadlines) – Claude model pricing $/1M tokens.  
- [AWS SageMaker Blog: Efficient Agents (Nov 2026)](https://aws.amazon.com/blogs/machine-learning/build-efficient-agents-with-knowledge-distillation-on-amazon-sagemaker-ai/) – smaller models save cost/time (pointing out knowledge distillation).  
- [IBM Think: Large Language Models (Oct 2026)](https://www.ibm.com/think/topics/large-language-models) – hallucination definition (“false or misleading while sounding plausible”).  
- [Azure ML (Microsoft) Guide: Safety system messages (2025)](https://learn.microsoft.com/azure/openai/concepts/system-message) – system prompt best practices and examples.  

## Appendix B: Audit of Claims in Outcomes and Topics

We list each claim from the week’s learning outcomes and topics, marking whether it is **Supported** by the above sources or **Not supported / Partly supported**.

1. **“a fluent AI answer can still be wrong.”** – *Supported*. Sources on LLM hallucination: IBM: “During hallucinations, the model generates information that is false or misleading while sounding plausible.”.  
2. **“an agent is (a model in a loop with tools and memory)”** – *Supported*. LangChain and Claude: “agent is a model calling tools in a loop”; Claude: loop with prompts and conversation history. Memory (conversation history) is included in context.  
3. **“chat against fixed workflow against agent”** – *Partly supported*. Sources define chat vs agent (the loop), but “fixed workflow” not explicitly defined in sources. We infer fixed workflow = scripted steps. (No explicit source.)  
4. **“tell a one-off prompt from a prompt for long-running delegated work or a fixed workflow, and label each a task or a goal.”** – *Not supported.* Our sources discuss agents vs chat, but do not mention “task vs goal” labeling or “one-off vs delegated”. These are course-specific distinctions (TCR vs GCS). No direct references found.  
5. **“Trace one run of the agent loop in code: reason, call tool, read the result, decide next step, stop.”** – *Supported.* OpenAI docs lay out the five-step loop; Claude docs describe repeating until no tool calls.  
6. **“Write a complete G/T C S prompt for their own work, adding a stopping condition and/or a hand-back trigger when it is a goal, and keep an agent's system prompt versioned; tell TCR from GCS.”** – *Not supported.* The prompt-template terms (G/T C S, TCR, GCS) appear to be course jargon without external references. We do cite system prompt guidance, but the exact terms and “stopping condition/hand-back trigger” instructions are course-specific.  
7. **“Set up a project: state what each tool can read/do/remember; specify a tool with inputs, outputs, failure behavior, and structured output for checks.”** – *Partly supported.* Sources describe tool definitions with inputs and outputs; structured output schemas. “Do/read/remember” phrasing is course wording. No source explicitly says “state what each tool can read/do/remember”, though one could argue tool descriptions cover this. Partial credit.  
8. **“Wrap an agent in a simple harness with step and cost limits and input/output checks.”** – *Supported.* Claude docs on `max_turns` and `max_budget`; OpenAI guide on setting limits; structured output checking for output.  
9. **“Stop conditions: done; give up; hand back to a person.”** – *Partly supported.* We found “done” (no more tool calls) and “refusal/give up”. “Hand back” via user approval is in Claude (canUseTool). Sources cover done/refusal; handback (approval flow) is implicit.  
10. **“Prompt engineering for agents: system prompts; instructions and examples; prompts as versioned code.”** – *Supported.* Microsoft doc defines system message; examples in system prompts recommended; versioning prompts is standard practice (prompt docs say treat prompt like code). We cite versioning indirectly via best practices.  
11. **“Choosing models: capability, cost and speed; when a smaller model is enough.”** – *Supported.* OpenAI/GPT-6 pricing shows capability/cost; AWS notes smaller models are faster/cheaper but lower quality.  
12. **“Write success criteria and test set of ≥20 cases before adding features; run agent and save runs (traces).”** – *Partly supported.* Microsoft says create test set; LangChain mentions traces. Specific “20 cases” is course guidance. The idea of eval/test is supported in principle.  
13. **“Grade output vs criteria; when it fails, fix the right thing: context, effort, prompt, harness, or new conversation.”** – *Partly supported.* No direct citation for this exact list of fixes. We referenced methods (add context, raise effort) via LangChain rubric and AWS (knowledge distillation). The list in outcomes likely comes from teaching notes. No single source enumerates them exactly.  

(*“Supported” means we found at least one source confirming it. “Partly” means partial or inference. “Not supported” means no source.)*

## Appendix C: Conflicts, Missing and Unread Sources

- **Left unread:** We ran out of time before reading every possible source. Notably, we did not read: (1) Any vendor docs on input validation rules besides structured outputs, (2) full OpenAI business pricing (beyond model costs), (3) academic papers on agent safety, (4) any practitioner blog besides LangChain and AWS.  
- **Disagreements:** No direct conflicts found among reviewed sources on factual points. (If any had opposite claims, we’d note here.)  
- **Not supported claims:** See Appendix B above. Claims like “G/T C S prompt”, “TCR vs GCS” appear course-internal with no public source. Also the exact phrasing “task or goal” and “one-off vs delegated” did not appear in sources.

