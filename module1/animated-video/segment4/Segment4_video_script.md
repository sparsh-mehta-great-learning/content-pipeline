# Video script: Segment 4

Structured output as data a script can check: the schema, what it removes, what our code still checks, malformed output, and what a schema cannot promise.

Voice notes for TTS:
- Conversational pace, a host thinking aloud. Plain sentences, no rush.
- JSON is read "jay son". Pydantic is read "pie dantic". Tam is read "Tam".
- Numbers are spelled as spoken: one to four, seven, three weeks. No digits in the narration.

Pronunciation map (applied to the spoken text only):
- JSON -> jay son
- Pydantic -> pie dantic

---

## Segment 4: Answers as Data
*Source: `Segment4_video.html`*

### Scene 1

Consider a support team that triages tickets overnight with a model. A script asks a model for the category, the priority and whether a person must look, and an importer routes each ticket on the answer. That runs for three weeks. Then one morning the queue is empty and the importer log is full of errors. The model had replied, “Sure! Here is the JSON you asked for,” and then the data. After the data came a friendly note offering to adjust anything. A person reads that reply and shrugs. The importer reads it and stops at the wording, which is not part of the format. JSON, for anyone who has not met it, is a plain-text format for data, with named fields and values in a fixed shape. Every field we asked for was present, and the wrapping around them was wrong. Nothing downstream could tell until it failed, and by then a night of tickets had gone unrouted. So how does the next step know that an answer is usable before it acts on it?

### Scene 2

So that question has a plain answer, and we take it in the order a careful engineer would ask it. First we name three terms: structured output, schema and malformed output. Then we compare asking for JSON in words with asking for it in a mode that holds the model to a format. Next we read a schema in code, and see what the format removes and what our own code still checks. After that we handle answers that arrive refused, cut off or invalid. Last comes what a schema can never promise, and where in the work the format belongs.

### Scene 3

Now our triage step can show us three things, and each one needs a name before we go further. One reply arrives as data in a fixed shape, with nothing before it and nothing after it. The importer would accept that without complaint. We call that structured output. So structured output is the model’s answer arriving as data in a known shape, which lets a script check it. How does the script know the shape? Somebody wrote it down, as a form that lists every field, the type of each value and which fields are required. That form is a schema. Then there is the reply that broke the import: a bracket missing, a field absent and the priority written as the word urgent where a number belongs. That is what we call malformed output. A reply is malformed when it fails the shape the next step expects, through broken syntax, a missing field or a wrong type. So how do we get the first kind of reply from a model that likes to chat?

### Scene 4

So asking politely for JSON is the quickest fix, and it works about as well as emailing a vendor for invoice details. Picture a finance team that sends that email. Most replies look fine. Some add a note, some skip a field, and one types the total as words. Each of those would stop an importer. That is asking in words, and nothing stops a reply from drifting. The alternative is a locked web form, which refuses to save when the total arrives as words where a number belongs. Structured output works like that form. The model has to follow the schema while it writes, so a reply that breaks the shape never appears. Does that settle it? Almost, because there is a second trap in the name. Many providers offer a JSON mode, which promises valid JSON and nothing about the fields. OpenAI’s documentation says both modes produce valid JSON, but only Structured Outputs keeps to the schema, and it recommends Structured Outputs whenever possible. So when we pick the setting, the name matters.

### Scene 5

Now writing the form for the triage step takes a few lines of Python. A class called Triage lists the three fields we want: a category as text, a priority as a whole number, and a flag for whether a person must look. That class is the contract, and Pydantic, a Python library for describing data, builds the schema from it. Next, one call sends the contract and the ticket to a small Claude model, and it returns an object already filled in. Is the priority safe to use at that point? Not yet, because a limit such as one to four may vanish before the schema reaches the model, so our own code checks the range after the call. And when anything goes wrong, whether a refusal, a truncated reply or a bad value, the function hands back nothing. The caller can then retry once and, if that fails, pass the ticket to a person. That is the whole step, and most of it is checking around the call.

### Scene 6

Next, what exactly does the form remove, and what stays with us? Anthropic lists three failures that structured outputs remove: parsing errors from invalid JSON syntax, missing required fields and inconsistent data types. Those are the three faults in the reply that broke the import, and our script no longer has to look for them. A fourth kind of check stays ours. Providers support only part of what a schema language can say, so the Python library strips a limit such as a minimum value before it sends the schema, notes the limit in the field description and still validates the response against our original. Is a note in a description enough? It asks the model politely, and only our own code can enforce it, so the range check stays in our function. Sales sees the same split. A lead-qualification step outputs the company, a budget band and a next step, and a script rejects any lead that arrives without a next step. The format arrives clean, and the business rule stays with us.

### Scene 7

But even with the form in place, three kinds of reply reach the router that it cannot use. Native strict modes buy reliable parsing, and we still pay for code that handles each of these. A refusal comes first. When the model declines for safety reasons, OpenAI’s Responses API returns that as a separate item, so there is no data to read. The router sees a reply with no fields at all. A cut-off comes next. The reply hits the token limit, the closing brace never arrives, and the data stops mid-field. Last is an invalid value. The reply parses cleanly and every field is present, yet the priority says seven, on a scale of one to four. What does the router do with each? It treats all three alike. It retries once, because a second attempt costs little, and if that fails too, the ticket goes to a person. A loop that retries without limit spends money and never finishes, and a person can at least read the ticket.

### Scene 8

Then this pattern holds when the volume grows from one ticket to a thousand documents. Consider a data team whose extraction step turns a folder of supplier PDFs into rows, each row matching a schema with a supplier, a date and a total. The model fills the rows. A validator in our code then reads every row and passes the ones that fit. A row with a negative total, or a date in the wrong century, goes to a review queue for a person to read. The schema sent to the model could not enforce those ranges, so the validator does. Engineers meet the same shape in log extraction. One pipeline asks the model for an incident record, validates the returned text against that record’s schema, and only then inserts rows into the warehouse, which prevents parsing errors from stopping the run. For a lead, that leaves a choice between three routes: native structured output, output returned through a tool call, or JSON requested in the prompt alone. Native modes buy reliable parsing, and the validator and the review queue stay on the bill whichever route we pick.

### Scene 9

Next, suppose every row passes and the pipeline runs clean. Is the data then right? A schema only guarantees the shape. It guarantees that the total is a number, and that every required field is present. It cannot guarantee that the number matches the invoice. Both checks come back green, and the wrong total goes through. The second trap is quieter. Take an HR team whose screening step reads candidate emails and fills in a start date. If the schema marks the field as required and an email never mentions a date, the model has to produce something to satisfy the format, and what it produces is an invented date. The remedy is to mark the field optional, so the model returns null when the email says nothing. A missing date is then an honest gap that a person can chase. So a grader still has to check truth. A valid reply can still hold the wrong content. Anthropic’s own documentation promises valid, parseable output for downstream processing, and that is all it promises.

### Scene 10

Then there is one more cost, and it appears when the format is strict and the task needs thinking. Picture a finance analyst who asks the model to weigh three contract clauses, and to answer in a rigid schema, all in one call. The model has to follow the format while it is still reasoning. One study of format restrictions, called Let Me Speak Freely, found a significant decline in reasoning ability, and the stricter the format, the larger the drop. That is one study, so a strong hint rather than a rule. So the schema we trusted a few minutes ago can make an answer worse when we apply it while the model is still thinking. The remedy has three steps. The model reasons in free text first, then we apply the format, and then our code checks the result. Strict formats belong at the handover, after the thinking ends. A plain classification like triage can still use one call, which saves time and tokens. Flat schemas with few optional fields also avoid slow compilation and complexity errors.

### Scene 11

That friendly sentence next to the data is what broke the import, and the fix is an answer the next step can check. Asking in words gets a reply, while structured output holds the model to a form. The schema removes broken syntax, missing fields and wrong types, and our own code still checks values such as a priority from one to four. When a reply comes back refused, cut off or invalid, we retry once and then hand the ticket to a person. And a schema checks shape and never truth, so before we trust a batch we open one output and ask which fields the model could have invented. That check belongs to the code around the model, which decides what the model may do and what it may spend, and that is where the next part begins.

---
