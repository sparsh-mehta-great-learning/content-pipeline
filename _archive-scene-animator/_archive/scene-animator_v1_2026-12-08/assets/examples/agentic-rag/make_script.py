import json, math

WPS = 2.4
# (scene id, title, tagline, multiplier, [(text, visual_seconds, beat)])
S = [
 ("question", "One question, three needs",
  "Emily’s loan question, and the loop it needs", 1.0, [
   ("Emily earns 8,000 dollars a month and wants a 400,000 dollar mortgage.", 4.0,
    "Emily appears with two fact tags: her income and the mortgage she wants"),
   ("She asks the assistant three things: eligibility, rate and documents.", 4.6,
    "The loan assistant appears, her question bubble pops up and three chips drop out: Eligibility, Rate, Documents"),
   ("Can one straight pass, with no loop, answer all three parts?", 4.2,
    "A single straight arrow draws toward the assistant; a dashed return path appears with a stop badge and the label no loop"),
 ]),
 ("vanilla", "Vanilla RAG: one straight pass",
  "Retrieve once, generate once, with no loop to check", 1.0, [
   ("So vanilla RAG tries it: retrieve once, generate once, no going back.", 4.0,
    "Question, Retrieve (vector store) and Generate (model) appear in a row joined by arrows"),
   ("Retrieve: it fetches the top three chunks closest to the question.", 3.6,
    "Three chunks stack under Retrieve: mortgage brochure, last year’s rates, FAQ"),
   ("Generate: the model writes from those chunks, whatever they contain.", 4.4,
    "Chunks travel into the model; a confident answer card pops up"),
   ("The answer sounds sure, yet its yes and its rate are both wrong.", 3.0,
    "A red stop badge lands on the answer card"),
 ]),
 ("fails", "Why vanilla RAG fails",
  "No loop means one search, no check and no tools", 1.0, [
   ("That is why nothing catches a mistake: the loop is missing.", 3.2,
    "A banner shows a straight arrow with a broken return path: no loop"),
   ("One search: three questions become one query, so parts get lost.", 4.6,
    "Card 1: three chips funnel into one query; the Eligibility chip is lost"),
   ("No check: it uses last year’s rate sheet because it looks similar.", 4.0,
    "Card 2: last year’s rates with a high similarity bar and a warning badge"),
   ("No tools: it cannot fetch a live rate, do the math or ask Emily.", 4.4,
    "Card 3: three rows (live rate, the math, ask Emily) each get a red stop badge"),
   ("Can the model itself be taught to check its own work?", 3.0,
    "Cards dim; the model appears with a question mark"),
 ]),
 ("selfrag", "Self-RAG: the model checks itself",
  "A small loop of verdicts on chunks and on its own draft", 1.3, [
   ("Yes: Self-RAG teaches the model to emit tokens that judge its work.", 4.2,
    "The model appears and four dim verdict slots connect to it"),
   ("Retrieve: the model decides whether to search, and when.", 4.4,
    "Card 1 lights up: Say hello gets skip, Today’s rate gets search"),
   ("Relevant: it grades each chunk, so it drops last year’s rate sheet.", 5.2,
    "Card 2 lights up: last year’s rates are rejected, this year’s rates are kept"),
   ("Supported: it checks each claim in its draft against the kept chunks.", 5.2,
    "Card 3 lights up: the claim You qualify for $400,000 finds no source and fails"),
   ("Useful: it scores the answer, and rewrites it if the score is low.", 5.0,
    "Card 4 lights up: a score of 2 out of 5 triggers a rewrite"),
   ("But this loop is small: it retries one search and plans nothing.", 5.0,
    "A small dotted loop circles the four cards, labelled one store, one search"),
 ]),
 ("agentic", "Agentic RAG: an agent runs the loop",
  "Plan, act, observe, decide, with a toolbox instead of one search", 1.3, [
   ("Now Agentic RAG lets an agent run the job, using tools and searches.", 5.0,
    "The agent appears; four tools slide in on the right"),
   ("Plan: split the question into parts, so each gets the right tool.", 3.6,
    "The Plan node appears on the loop"),
   ("Act: call one tool, because each part lives in a different source.", 4.4,
    "The Act node appears; dotted links join it to the four tools"),
   ("Observe: judge the result as Self-RAG does, so weak ones are caught.", 4.4,
    "The Observe node appears with a Self-RAG check tag"),
   ("Decide: stop, or loop again with a new tool or a better query.", 4.4,
    "The Decide node appears; the loop closes and a dot circles it"),
   ("Does this loop fix Emily’s answer, where one pass failed?", 3.4,
    "Emily’s question tile drops into the Plan node"),
 ]),
 ("plan", "Emily’s loan: plan and rule",
  "Eligibility needs a rule, and the rule needs a payment", 1.3, [
   ("Yes: Plan splits her question into eligibility, rate and documents.", 4.6,
    "Emily’s question tile; three numbered chips slide out of it"),
   ("Act: Policy search caps the monthly payment at 28 percent of income.", 4.6,
    "Policy search lights up and a rule card appears: at most $2,240 a month"),
   ("Observe: the rule needs a payment, and a payment needs a rate.", 4.6,
    "Payment and Rate tiles appear, joined by a needs arrow with a warning badge"),
   ("Decide: loop again, and call the Rate API before the calculator.", 5.0,
    "Rate API lights up; the Rate chip swaps above the Eligibility chip"),
 ]),
 ("numbers", "Emily’s loan: rate and payment",
  "The loop turns until the numbers fit her limit", 1.3, [
   ("Then act: the Rate API returns 6.5 percent for her score of 760.", 4.2,
    "The Rate API tile pops up and its rate flows into the calculator"),
   ("Act: for 400,000 dollars over 30 years, the calculator gives 2,528.", 4.6,
    "The calculator shows loan, rate, term and a monthly payment of $2,528"),
   ("Observe: 2,528 is over her limit of 2,240, so 400,000 dollars fails.", 4.6,
    "Two bars appear: her limit and the payment; the payment bar overshoots with a red stop badge"),
   ("Decide: loop again, and solve for the largest loan that fits.", 4.0,
    "A dotted loop travels around the calculator"),
   ("Act: for 350,000 dollars the calculator gives 2,212, inside her limit.", 5.2,
    "Loan and payment values change; the payment bar turns green and shrinks inside the limit"),
   ("Observe: 350,000 dollars fits, but her documents are still unanswered.", 4.0,
    "A warning tile appears: Documents still open"),
 ]),
 ("answer", "Emily’s loan: documents and answer",
  "Observe every part, then decide and answer with sources", 1.0, [
   ("Next, the loop runs again: Policy search finds the W-2 checklist.", 4.0,
    "The Documents chip is active; a checklist card pops up headed W-2 employee"),
   ("Observe: W-2 employees need ID, pay stubs and bank statements.", 5.0,
    "Three checklist rows tick in one by one"),
   ("Observe: all three parts have answers, and each answer has a source.", 4.6,
    "All three chips get green ticks and a source tag each"),
   ("Decide: stop. Up to 350,000 dollars, 6.5 percent, three documents.", 5.2,
    "The Answer pill and three result tiles pop up: eligibility, rate, documents"),
 ]),
 ("recap", "Three systems, one question",
  "Each one adds a bigger loop around Emily’s answer", 1.0, [
   ("So compare all three on Emily’s question by how much loop each has.", 4.6,
    "Three columns appear with icons: a straight arrow, a small loop, a full loop"),
   ("Vanilla RAG: no loop, so last year’s rate becomes a confident yes.", 4.0,
    "Column 1 result tile appears with a red stop badge"),
   ("Self-RAG: a small loop, so it checks chunks and claims, but not tools.", 4.4,
    "Column 2 result tile appears with a warning badge"),
   ("Agentic RAG: a full loop that plans, uses tools and stops when done.", 4.4,
    "Column 3 result tile appears with a green tick"),
 ]),
]

scenes = []
for sid, title, tag, mult, cues in S:
    cs = []
    for i, (text, vis, beat) in enumerate(cues, 1):
        words = len(text.split())
        floor = words / WPS + 0.3
        dur = math.ceil(max(floor, vis) * mult * 10 - 1e-9) / 10
        cs.append({"id": f"{sid[:3]}{i}", "text": text, "dur": dur, "beat": beat})
    scenes.append({"id": sid, "title": title, "tagline": tag, "bg": "bg.png", "cues": cs})

out = {"title": "Agentic RAG", "motif": "loop", "scenes": scenes}
json.dump(out, open("script.json", "w"), ensure_ascii=False, indent=2)
tot = 0
for s in scenes:
    d = 0.5 + sum(c["dur"] for c in s["cues"]) + 0.3 * (len(s["cues"]) - 1) + 0.5
    tot += d
    print(f'{s["id"]:10s} {len(s["cues"])} lines  {d:5.1f}s')
print("total", round(tot, 1), "s")
