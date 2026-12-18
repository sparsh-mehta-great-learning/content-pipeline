# Video script: Segment 2

What the model receives about a tool, how to write a description and a schema, what each tool can read, do and remember, and a spec a coding agent can build from.

Voice notes for TTS:
- Conversational pace, a host thinking through a design with colleagues. Plain sentences, no rush.
- JSON is read "jay son". Poka-yoke is read "poe kah yoh kay". SWE-bench is read "swee bench". Tool names such as get_order are read as plain words, "get order".
- Numbers are spoken as words. Order numbers are described, never read out digit by digit.

Pronunciation map (applied to the spoken text only):
- JSON -> jay son
- poka-yoke -> poe kah yoke ay
- SWE-bench -> swee bench
- get_order -> get order
- draft_customer_email -> draft customer email
- lookup_policy -> lookup policy
- github_list_prs -> git hub list P Rs
- slack_send_message -> slack send message
- github_pr -> git hub P R
- additionalProperties -> additional properties
- order_id -> order I D
- ORD- -> O R D
- Anthropic's -> Anthropic's

---

## Segment 2: Defining a Tool
*Source: `Segment2_video.html`*

### Scene 1

Suppose a customer asks a support chat where their order is. There is no order number in it, no email address, nothing a lookup could use. We would expect the agent to ask for one. Instead the model reaches for its lookup tool, get_order, and fills in the one field it needs with a number it made up. Nobody gave it that number. It looks real and has the right shape, so the call goes through to the server. The server finds an order with that number, and the agent starts describing a parcel that belongs to someone else. The answer came with a delivery date, so the customer trusts it. Anthropic's own guidance names this failure: models guess parameters that nobody provided. Its example is a weather lookup that comes back for New York when the user never named a city. Nothing in the model or the server broke. Both followed their instructions. So what does the model actually know about a tool, and who told it?

### Scene 2

Fixing that call takes five steps, in the order we would build a tool. First we define three terms: tool definition, input schema and tool call, so everything after them can lean on those words. Then we look at what the model receives about every tool, since that is all it has to go on. Next comes the description, which has to say when not to use a tool. After that we write a schema that rejects fields nobody should invent. Last, we state what each tool can read, do and remember, since that decides how much damage a wrong call can do.

### Scene 3

So to put names on those parts, think about the form we fill in to request a new laptop from the service desk. It has a name and a plain description of what it is for. It lists the fields we have to complete, and it hands back a receipt. A tool works the same way for a model. The name and the description of when to use it make up the tool definition, and it is all the model knows about the tool. The list of fields, written in JSON, a text format for structured data, is the input schema. It says which fields we must supply and what each one holds. When the model wants the form submitted, it writes out a request, and that request is a tool call. A call is only a request, though. Our own code decides whether it runs, with which values, and what comes back. The model fills in the form and never goes near the desk. So the definition is what the model reads, the schema is what it fills in, and the call is what it asks for.

### Scene 4

Then what does the model actually receive about a tool? Every request we send carries the tool names, descriptions and schemas, written out as text next to the conversation. The model reads all of it again on every turn. That is the whole of its picture of the tool: a name, a description and a list of fields. Each turn means one more trip round the loop. Add a tool and that block grows, and so does the count of tokens, the small pieces of text the model reads and we pay for. A few dozen overlapping tools inflate that cost on every turn, and they give the model more to choose between. Now consider what the model cannot do. It cannot run anything. It asks. Our code decides whether the call runs at all, what the tool may touch, and what comes back. Picture a new hire who can fill in any form but holds no key to the building. That gap is where we manage the risk. The model only asks, and we answer.

### Scene 5

Now back to the customer who gave no order number. The model guessed because nothing in the description told it not to. So we rewrite the description, and Anthropic says this part decides the most. Its guide to defining tools asks for three to four sentences. The first says what the tool does: it fetches the status and delivery date of one order by its exact number. The second says when to use it, which is whenever the customer has given an order number. The third says when not to: do not use it for name searches, and ask the customer for the number. That one sentence would have stopped our invented number. The fourth carries a caveat: the result shows the last scan only, so a parcel can be newer than the screen. Anthropic's advice is to give tool descriptions just as much prompt engineering attention as the overall prompt. And a tool name should carry its service, as in github_list_prs or slack_send_message, so no two tools share a vague name like search.

### Scene 6

But a description only tells the model when to call. The schema tells it what a call may contain, and we write it in JSON. For get_order it is short, and four details do almost all the work. One field, order_id, must be present, so the platform refuses a call without an order number. The field also states its format, ORD- followed by six digits, which gives the model something to check its guess against. Then additionalProperties set to false rejects any field we did not list, so the model cannot invent a customer name and slip it in. Last, strict set to true makes the platform hold every call to that shape. Strictness has a price. Anthropic warns that strict mode across many complex tools can hit compilation limits and slow the first request, so it advises keeping strict mode for the critical tools. And it guarantees shape only. A call can match the schema, carry a well-formed number that belongs to someone else, and still be the wrong call.

### Scene 7

Now that a call is well formed, we ask what the tool may do once it runs. Our shipment agent has three tools, and each gets the same three answers: what it can read, what it can do, and what it remembers. The tool get_order reads the details of one order, changes nothing, and remembers nothing. The tool draft_customer_email writes a draft for a person to review, cannot send it, and remembers nothing either. The tool lookup_policy reads only the policy library, so it can answer a question about refunds and cannot reach a customer file. A finance team sees the same split in an accounts-payable agent: one tool reads an invoice, and a separate tool logs a discrepancy. Reading and writing are different tools, so each gets its own permission. Narrow, read-only tools reduce risk, though they add calls and latency. Can a read-only tool still be wrong? Yes, it can return the wrong order. But it cannot cancel one, refund one or email anyone, so the damage stops at a bad answer that a person can catch.

### Scene 8

And a tool set also has a size, and the technical lead owns that decision. Suppose a repository triage agent starts with five small pull-request tools: one to list requests, one to read one, one to comment, one to label and one to close. Each is safe and easy to describe. But every one adds to the tokens the model reads on every turn, and the model now has five near neighbours to choose between, so it sometimes picks the wrong one. With a few dozen tools, that gets worse. Anthropic's tool guide suggests consolidating related operations. One github_pr tool takes an action field and a request number, and the action says list, read, comment, label or close. The choice shrinks to filling in one field, which lowers the chance of a wrong pick. The price is a wider tool, so its description and its permissions need more care. Which is better? Neither, every time. Narrow tools suit work where a mistake is costly, and a broad tool suits actions that share one permission.

### Scene 9

Once we have designed the tool, someone has to build it, and for most of us that someone is a coding agent. It builds what the spec says, so the spec has to hold everything. The first part is the name and the purpose, in a sentence a stranger would understand. The second is the inputs, with their types and which ones we must supply. The third is the output: the fields that come back, in a shape a script can check. The fourth is the failure behaviour, what the tool returns when the order does not exist and what it returns when the system is down, and those are two different answers. The fifth is what the tool can read, do and remember, which is the permission the coding agent builds in. This is the service-desk form again: a name, when to use it, the fields, the receipt and a plain message when something goes wrong. Each part answers a question the coding agent would otherwise guess, and we have seen what a guess costs.

### Scene 10

But most of us spend our polishing time on the prompt, and the tools get the time that remains. We write a tool description once, in a hurry, and then it sits there. The model reads it on every call, so a weak one is a weak step in every run. Anthropic reports the opposite experience. Building its agent for the SWE-bench coding test, it spent more time on the tools than on the overall prompt. One change stands out. Switching the tool to absolute file paths made the model use it "flawlessly". That change sits in the tool, and the prompt never moved. Anthropic's name for the habit is poka-yoke, a manufacturing term for a design that makes mistakes hard to make. Its advice is to poka-yoke our tools, changing the arguments so that mistakes get harder. A required order format, a rejected extra field and an absolute path are all small changes to the tool, and none of them touches the prompt. So where should the next hour go? Into the tool whose calls we have already seen go wrong.

### Scene 11

So where have we got with tools so far? A tool is a name, a description and a schema of accepted fields, and the model sees all three before it does anything. Every definition rides along on every call, so each extra tool costs tokens on every turn. The description earns its place by saying when not to use the tool, and the schema keeps out fields nobody should invent. Each tool also states what it reads, what it does and what it remembers, so a wrong call stays small. And the hours spent on tools pay back, as Anthropic found. One habit to try is to read a tool's description aloud to a colleague who has never seen the system, and see whether they would call it at the right moment. What comes back when the tool runs or fails is where the next segment starts.

---
