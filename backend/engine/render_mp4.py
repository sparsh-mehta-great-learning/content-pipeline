"""Render the MP4 (video only) and SRT from a built preview.html, headless, using the page's own exporter.

    python render_mp4.py preview.html [--out out]

Fallback for when the user's browser cannot export. Needs:  pip install playwright && playwright install chromium
Takes about 4 seconds of wall time per 1 second of video at 60 fps, so export runs it in the background (generate_scene_video.py).
Edits the user made in their own browser are NOT included (those live in their localStorage): rebuild with their script.json first.
"""
import argparse
import asyncio
import time
from pathlib import Path

from playwright.async_api import async_playwright


async def main(html: Path, out: Path, timeout_s: int) -> int:
    out.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        try:
            ctx = await browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
            page = await ctx.new_page()
            await page.goto(html.resolve().as_uri())
            await page.wait_for_timeout(1500)

            async with page.expect_download() as d:
                await page.click("#srtBtn")
            dl = await d.value
            await dl.save_as(str(out / dl.suggested_filename))
            print("srt:", dl.suggested_filename, flush=True)

            # Start the export and wait for its download, polling the page log so a failure ends the wait at once
            # (instead of waiting out the whole timeout for a download that will never come).
            download = asyncio.ensure_future(page.wait_for_event("download", timeout=timeout_s * 1000))
            await page.click("#mp4Btn")
            t0 = time.time()
            while not download.done():
                await asyncio.wait([download], timeout=15)
                log = (await page.inner_text("#log")).replace("\n", " | ")
                print(round(time.time() - t0), log[:240], flush=True)
                if "FAILED" in log and not download.done():
                    download.cancel()
                    print("no mp4 produced: the page reported a failure", flush=True)
                    return 1
            try:
                dl = download.result()
            except Exception as e:                       # timed out
                print("no mp4 produced:", e, flush=True)
                return 1
            await dl.save_as(str(out / dl.suggested_filename))
            print("mp4:", dl.suggested_filename, flush=True)
            return 0
        finally:
            await browser.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("html")
    ap.add_argument("--out", default="out")
    ap.add_argument("--timeout", type=int, default=1500, help="seconds to wait for the export")
    a = ap.parse_args()
    raise SystemExit(asyncio.run(main(Path(a.html), Path(a.out), a.timeout)))
