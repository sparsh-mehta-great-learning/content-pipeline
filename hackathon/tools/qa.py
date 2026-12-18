"""Headless check: load index.html, collect JS errors, screenshot each tab and key states into qa/ (git-ignored)."""
import pathlib, sys
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent.parent
out = H / "qa"; out.mkdir(exist_ok=True)
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1920, "height": 1080})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    url = (H / "index.html").as_uri()
    pg.goto(url); pg.wait_for_timeout(300)
    shots = sys.argv[1:] or ["t1"]
    for s in shots:
        exec(open(H / "tools" / "qa_steps.py", encoding="utf-8").read().split("#" + s + "\n")[1].split("#end")[0])
    b.close()
print("ERRORS:", errs or "none")
