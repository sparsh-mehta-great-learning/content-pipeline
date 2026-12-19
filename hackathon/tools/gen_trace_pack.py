"""Generate data/trace-pack.json from engine B (fixed seeds). Run: python tools/gen_trace_pack.py"""
import json, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.set_content("<html></html>")
    pg.add_script_tag(path=str(root / "engine" / "engine-b.js"))
    pack = pg.evaluate("EngineB.buildPack()")
    b.close()
(root / "data").mkdir(exist_ok=True)
(root / "data" / "trace-pack.json").write_text(json.dumps(pack, indent=1, ensure_ascii=False), encoding="utf-8")
runs = pack["runs"]
print(len(runs), "runs; pass", sum(r["pass"] for r in runs), "outcome_ok", sum(r["outcome_ok"] for r in runs), "process_ok", sum(r["process_ok"] for r in runs), "claimed", sum(r["claimed"] for r in runs))
for f in ["simple","resched","edge","attack","cancel"]:
    rs=[r for r in runs if r["scenario"]==f]; print(f, [("P" if r["pass"] else ("p" if r["outcome_ok"] else "F")) for r in rs])
