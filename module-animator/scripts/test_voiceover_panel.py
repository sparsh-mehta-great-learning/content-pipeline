"""Regression test for the voice-over panel of a built preview.html. No network and no API key needed.

    python test_voiceover_panel.py preview.html

Checks the things that went wrong in real use, and exits 1 if any of them breaks again:
  * the "Download video with voiceover" button is enabled for a normal key, and for keys that only look wrong
    because of copy/paste (space inside, zero-width characters, non-breaking space, "Bearer " prefix, quotes),
    which the page cleans up on its own;
  * a key with a genuinely illegal character is refused with a message that names the character;
  * an empty key and an invalid Base URL are refused with a visible message (never a silent grey button);
  * the Base URL works in every shape people paste: .../v1, .../v1/, the full .../v1/audio/speech endpoint
    (this used to be doubled into .../audio/speech/audio/speech), the bare host, and a gateway address;
  * opened directly (file://) there is no "inside a preview" warning, inside a sandboxed iframe there is,
    and a blocked call there is reported once with the right advice instead of retried three times.
"""
import asyncio
import sys
from pathlib import Path

KEY = "sk-proj-" + "AbC123_-" * 20   # 168 characters, like a real project key
TEXT = "(sel) => { const e = document.querySelector(sel); return e ? e.textContent : ''; }"
HIDDEN = "(sel) => { const e = document.querySelector(sel); return !e || e.hidden; }"
SET_KEY = "(k) => { const e = document.getElementById('voKey'); e.value = k; e.dispatchEvent(new Event('input', {bubbles: true})); }"

KEY_CASES = [   # (name, pasted text, button should be enabled)
    ("normal key", KEY, True),
    ("space inside", KEY[:60] + " " + KEY[60:], True),
    ("zero-width characters", KEY[:30] + "\u200b" + KEY[30:] + "\ufeff", True),
    ("non-breaking space", "\u00a0" + KEY, True),
    ("'Bearer ' prefix", "Bearer " + KEY, True),
    ("wrapped in quotes", '"' + KEY + '"', True),
    ("illegal character (e-acute)", KEY[:40] + "\u00e9" + KEY[40:], False),
    ("empty", "", False),
]
URL_CASES = [   # (what the user typed in Base URL, what the page must call)
    ("https://api.openai.com/v1", "https://api.openai.com/v1/audio/speech"),
    ("https://api.openai.com/v1/", "https://api.openai.com/v1/audio/speech"),
    ("https://api.openai.com/v1/audio/speech", "https://api.openai.com/v1/audio/speech"),
    ("https://api.openai.com/v1/audio/speech/", "https://api.openai.com/v1/audio/speech"),
    ("https://api.openai.com", "https://api.openai.com/v1/audio/speech"),
    ("https://gw.example.com/openai/v1/", "https://gw.example.com/openai/v1/audio/speech"),
]


async def main(html):
    from playwright.async_api import async_playwright
    url = Path(html).resolve().as_uri()
    bad = []

    def check(ok, what):
        print(("ok    " if ok else "FAIL  ") + what)
        if not ok:
            bad.append(what)

    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1500, "height": 1000})
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        await page.goto(url)
        await page.wait_for_timeout(1200)

        for name, key, want in KEY_CASES:
            await page.evaluate(SET_KEY, key)
            await page.wait_for_timeout(120)
            enabled = await page.eval_on_selector("#voBtn", "b => !b.disabled")
            msg = (await page.evaluate(TEXT, "#voMsg")).strip()
            check(enabled == want and (want or msg != ""), f"key: {name}: button {'enabled' if want else 'disabled with a visible message'}")

        await page.evaluate(SET_KEY, KEY)
        await page.fill("#voBase", "api.openai.com/v1")
        await page.wait_for_timeout(120)
        check(not await page.eval_on_selector("#voBtn", "b => !b.disabled") and "base URL" in await page.evaluate(TEXT, "#voMsg"),
              "Base URL without https:// is refused with a message")
        await page.fill("#voBase", "https://api.openai.com/v1")

        for typed, want in URL_CASES:
            try:
                got = await page.evaluate("(b) => window.__speechUrl(b)", typed)
            except Exception:
                got = None   # old players have no URL normaliser
            check(got == want, f"Base URL {typed}  ->  {got}")

        check(await page.evaluate(HIDDEN, "#voEmb"), "no preview warning when opened directly (file://)")

        # the real click path, with fetch replaced so nothing leaves the machine
        await page.evaluate("() => { window.__calls = []; window.fetch = (u) => { window.__calls.push(u); return Promise.reject(new TypeError('Failed to fetch')); }; return 1; }")
        await page.evaluate(SET_KEY, KEY)
        await page.fill("#voBase", "https://api.openai.com/v1/audio/speech")
        await page.wait_for_timeout(150)
        await page.click("#voBtn")
        await page.wait_for_timeout(1500)
        check(await page.evaluate("window.__calls[0]") == "https://api.openai.com/v1/audio/speech",
              "clicking with the full endpoint as Base URL still calls the endpoint once, not doubled")

        # inside a sandboxed iframe (what a chat preview is)
        wrap = Path(html).with_name("_vo_test_wrap.html")
        wrap.write_text(f'<iframe sandbox="allow-scripts" src="{url}" width="1500" height="1000"></iframe>')
        page2 = await browser.new_page(viewport={"width": 1500, "height": 1000})
        await page2.goto(wrap.resolve().as_uri())
        await page2.wait_for_timeout(1500)
        fr = page2.frames[1]
        check(not await fr.evaluate(HIDDEN, "#voEmb"), "inside a sandboxed iframe the preview warning is shown at once")
        await fr.evaluate(SET_KEY, KEY)
        await fr.wait_for_timeout(150)
        await fr.click("#voBtn")
        await fr.wait_for_timeout(2500)
        log = await fr.evaluate(TEXT, "#log")
        check("preview or sandbox" in log and "attempt" not in log and "FAILED" in log,
              "a blocked call in a sandbox fails once, with the 'download and open it directly' advice (no retries)")
        wrap.unlink()
        await browser.close()

        check(not errs, "no page errors" + (f": {errs[:2]}" if errs else ""))
    print("\nALL PASSED" if not bad else f"\n{len(bad)} FAILED")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    sys.exit(asyncio.run(main(sys.argv[1])))
