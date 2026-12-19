# Worked example: Agentic RAG (US bank mortgage assistant)

9 scenes, 42 lines, about 4.6 minutes silent. Audience: people who know LLMs, RAG and agents. Region: US (dollars, mortgage,
W-2 paperwork, 28 percent housing-payment guideline). Story: vanilla RAG fails, Self-RAG patches it, Agentic RAG fixes it,
with one question (Emily, 8,000 dollars a month, 400,000 dollar mortgage) followed end to end.

* `make_script.py` writes `script.json`; `dur` is computed there from words and per-line visual seconds.
* `scenes.js` is a complete set of scenes built from the helper kit; copy patterns from it, not the content.
* To reuse for another region, change the names, money, rule and paperwork **together** and recompute the numbers
  (see references/animation-patterns.md section 4).

The script follows `references/WRITING.md` and the connector-variety rule (varied scene openers; `Yes:` only after a yes/no
question), so `check_script.py` reports no ERROR and no WARN (including the logic-flow check: each `Yes:` follows a yes/no question).

Build and check:

    python scripts/check_script.py assets/examples/agentic-rag --review
    python scripts/build_preview.py assets/examples/agentic-rag --out preview.html
    python scripts/verify.py check preview.html assets/examples/agentic-rag/script.json
