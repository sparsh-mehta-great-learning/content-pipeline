"""Render the MP4 (video only) and SRT from a built preview.html, headless, using the page's own exporter.

    python render_mp4.py preview.html [--out out]

Fallback for when the user's browser cannot export. Needs:  pip install playwright && playwright install chromium
Takes about 4 seconds of wall time per 1 second of video at 60 fps, so run it detached and poll its output:
    setsid nohup python render_mp4.py preview.html --out out > render.log 2>&1 &
Edits the user made in their own browser are NOT included (those live in their localStorage): rebuild with their script.json first.
"""
import argparse
import asyncio
import time
from pathlib import Path

from playwright.async_api import async_playwright


async def main(html: Path, out: Path, timeout_s: int):
    out.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = await ctx.new_page()
        await page.goto(html.resolve().as_uri())
        await page.wait_for_timeout(1500)

        async with page.expect_download() as d:
            await page.click("#srtBtn")
        dl = await d.value
        await dl.save_as(str(out / dl.suggested_filename))
        print("srt:", dl.suggested_filename, flush=True)

        async with page.expect_download(timeout=timeout_s * 1000) as d:
            await page.click("#mp4Btn")
            t0 = time.time()
            while time.time() - t0 < timeout_s:
                await page.wait_for_timeout(15000)
                log = (await page.inner_text("#log")).replace("\n", " | ")
                print(round(time.time() - t0), log[:240], flush=True)
                if "FAILED" in log or "Done" in log:
                    break
        try:
            dl = await d.value
            await dl.save_as(str(out / dl.suggested_filename))
            print("mp4:", dl.suggested_filename, flush=True)
        except Exception as e:
            print("no mp4 produced:", e, flush=True)
            raise SystemExit(1)
        await browser.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("html")
    ap.add_argument("--out", default="out")
    ap.add_argument("--timeout", type=int, default=1500, help="seconds to wait for the export")
    a = ap.parse_args()
    asyncio.run(main(Path(a.html), Path(a.out), a.timeout))
