"""Look at, and machine-check, a built preview.html before handing it over.

    python verify.py check  preview.html segment/scenes/script.json [--step 0.1]
    python verify.py sheets preview.html segment/scenes/script.json outdir [scene_id ...]
    python verify.py at     preview.html segment/scenes/script.json out.png  scene:line:offset [scene:line:offset ...]

check   Samples the whole video every --step seconds (default 0.1) and reports, once per problem:
          OUT OF AREA    a visible shape or text outside GL.AREA (x 84-1836, y 190-1020)
          TEXT OVERLAP   two visible texts whose boxes overlap (e.g. a label sliding across another label)
          SCENE ERROR    an exception thrown by a scene's build()/update()
        Exit code 1 if anything is found. Run it after every change to scenes.js.
sheets  Writes one contact sheet per scene (the middle and the end of every line, 2 columns) so you can LOOK at them.
at      Grabs chosen moments, e.g. numbers:5:0.35 = scene "numbers", line 5, 0.35 s after that line starts.
        Use it for mid-motion checks: cross-fades, swaps, things that fly or slide.

Needs:  pip install playwright pillow  &&  playwright install chromium   (the same Chromium as render_mp4.py)
Timings are read from the page (window.getTimeline): on a voiced page each line is timed by its voice; script.json `dur` is the fallback.
"""
import argparse
import asyncio
import json
import sys
from pathlib import Path

PAD_BEFORE, PAD_AFTER, GAP, WPS = 0.5, 1.0, 0.3, 2.4

CHECK_JS = """() => {
  const A = {x: 84, y: 190, w: 1752, h: 830}, res = {out: [], ov: []};
  const g = [...document.querySelectorAll('#svg > g')].find(e => e.style.display !== 'none');
  if (!g) return res;
  const op = el => { let o = 1; for (let n = el; n && n !== g.parentNode; n = n.parentNode) { if (n.nodeType !== 1) break; const v = parseFloat(getComputedStyle(n).opacity); if (!isNaN(v)) o *= v; } return o; };
  const texts = [];
  for (const el of g.querySelectorAll('rect,circle,ellipse,path,line,text,polygon')) {
    if (el.closest('[data-pip]')) continue;              // the avatar PIP placeholder sits in the corner on purpose
    const o = op(el); if (o < 0.15) continue;
    const cs = getComputedStyle(el);
    if (cs.fill === 'none' && (cs.stroke === 'none' || parseFloat(cs.strokeWidth) === 0)) continue;
    const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue;
    if (r.left < A.x - 3 || r.right > A.x + A.w + 3 || r.top < A.y - 3 || r.bottom > A.y + A.h + 3)
      res.out.push(el.tagName + ' ' + (el.textContent || '').slice(0, 20) + ' [' + [r.left, r.top, r.right, r.bottom].map(Math.round) + ']');
    if (el.tagName === 'text' && o > 0.3 && (el.textContent || '').trim())
      texts.push({t: el.textContent, l: r.left, r: r.right, tp: r.top + r.height * 0.2, b: r.bottom - r.height * 0.2});
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.tp, b.tp);
    if (w > 4 && h > 4) res.ov.push('"' + a.t + '" x "' + b.t + '"');
  }
  return res;
}"""
ERR_JS = "document.getElementById('err').hidden ? '' : document.getElementById('err').textContent"


def timeline(script):
    """Same layout as player.js layout(): per scene start, length and (start, end) of every line."""
    at, out = 0.0, []
    for s in script["scenes"]:
        c, cues = PAD_BEFORE, []
        for q in s.get("cues", []):
            txt = q.get("text", "")
            d = q.get("dur") or max(1.2, len(txt.split()) / WPS + 0.3)
            cues.append((c, c + d))
            c += d + GAP
        last = cues[-1][1] if cues else PAD_BEFORE
        dur = max(s.get("minDuration", 0), last + PAD_AFTER)
        out.append({"id": s["id"], "start": at, "dur": dur, "cues": cues})
        at += dur
    return out


def _deps():
    try:
        from playwright.async_api import async_playwright
        from PIL import Image, ImageDraw
    except ImportError:
        raise SystemExit("needs:  pip install playwright pillow  &&  playwright install chromium")
    return async_playwright, Image, ImageDraw


async def _open(p, html):
    browser = await p.chromium.launch()
    page = await browser.new_page(viewport={"width": 1920, "height": 1080})
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    await page.goto(Path(html).resolve().as_uri() + "?export")
    try:
        await page.wait_for_function("window.__ready === true", timeout=120000)
    except Exception:
        await page.wait_for_timeout(1500)
    return browser, page, errs


async def page_timeline(page, script_path):
    """The page's own layout: on a voiced page every line is timed by its voice, not by `dur`."""
    try:
        tl = await page.evaluate("window.getTimeline && window.getTimeline()")
    except Exception:
        tl = None
    if not tl:
        return timeline(json.loads(Path(script_path).read_text(encoding="utf-8-sig")))
    return [{"id": s["id"], "start": s["start"], "dur": s["dur"],
             "cues": [(c["start"] - s["start"], c["end"] - s["start"]) for c in s["cues"]]} for s in tl["scenes"]]


async def cmd_check(html, script_path, step):
    async_playwright, _, _ = _deps()
    seen, frames = {}, 0
    async with async_playwright() as p:
        browser, page, errs = await _open(p, html)
        tl = await page_timeline(page, script_path)
        for sc in tl:
            t = 0.0
            while t < sc["dur"] - 0.01:
                await page.evaluate(f"window.renderAt({sc['start'] + t})")
                r = await page.evaluate(CHECK_JS)
                frames += 1
                found = [("OUT OF AREA", x) for x in r["out"]] + [("TEXT OVERLAP", x) for x in r["ov"]]
                err = await page.evaluate(ERR_JS)
                if err:
                    found.append(("SCENE ERROR", err[:200]))
                for kind, item in found:
                    seen.setdefault((sc["id"], kind, item), round(t, 2))
                t += step
        await browser.close()
    print(f"frames checked: {frames}")
    for (sid, kind, item), t in seen.items():
        print(f"{kind:12s} scene {sid}, first at {t}s: {item}")
    for e in errs[:3]:
        print("PAGE ERROR", e)
    if not seen and not errs:
        print("no overlaps, nothing outside GL.AREA, no scene errors")
    return 1 if (seen or errs) else 0


async def cmd_sheets(html, script_path, outdir, only):
    async_playwright, Image, ImageDraw = _deps()
    out = Path(outdir)
    out.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser, page, errs = await _open(p, html)
        tl = await page_timeline(page, script_path)
        for sc in tl:
            if only and sc["id"] not in only:
                continue
            shots = []
            for i, (a, z) in enumerate(sc["cues"]):
                for tag, t in (("mid", a + (z - a) * 0.45), ("end", z - 0.02)):
                    await page.evaluate(f"window.renderAt({sc['start'] + t})")
                    await page.wait_for_timeout(60)
                    f = out / f"{sc['id']}_c{i + 1}_{tag}.png"
                    await page.screenshot(path=str(f), clip={"x": 0, "y": 0, "width": 1920, "height": 1080})
                    shots.append((f, f"{i + 1} {tag}"))
            W, H, cols = 960, 540, 2
            rows = (len(shots) + cols - 1) // cols
            sheet = Image.new("RGB", (W * cols, H * rows), "white")
            for k, (f, lab) in enumerate(shots):
                im = Image.open(f).resize((W, H))
                ImageDraw.Draw(im).text((10, H - 22), f"{sc['id']} line {lab}", fill=(200, 0, 0))
                sheet.paste(im, ((k % cols) * W, (k // cols) * H))
            sheet.save(out / f"sheet_{sc['id']}.png")
            print("sheet", sc["id"], len(shots), "frames ->", out / f"sheet_{sc['id']}.png")
        await browser.close()
    return 0


async def cmd_at(html, script_path, out_png, specs):
    async_playwright, Image, ImageDraw = _deps()
    ims = []
    async with async_playwright() as p:
        browser, page, errs = await _open(p, html)
        tl = {s["id"]: s for s in await page_timeline(page, script_path)}
        for spec in specs:
            sid, ln, off = spec.split(":")
            sc = tl[sid]
            a = sc["cues"][int(ln) - 1][0] if int(ln) else 0.0   # line 0 = the scene start (the blank intro has no lines)
            await page.evaluate(f"window.renderAt({sc['start'] + a + float(off)})")
            await page.wait_for_timeout(60)
            tmp = Path(out_png).with_suffix(f".{sid}_{ln}_{off}.tmp.png")
            await page.screenshot(path=str(tmp), clip={"x": 0, "y": 0, "width": 1920, "height": 1080})
            im = Image.open(tmp).resize((960, 540))
            ImageDraw.Draw(im).text((10, 520), spec, fill=(200, 0, 0))
            ims.append(im)
            tmp.unlink()
        await browser.close()
    cols = 2
    rows = (len(ims) + 1) // 2
    sheet = Image.new("RGB", (960 * cols, 540 * rows), "white")
    for k, im in enumerate(ims):
        sheet.paste(im, ((k % cols) * 960, (k // cols) * 540))
    sheet.save(out_png)
    print("wrote", out_png)
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check"); c.add_argument("html"); c.add_argument("script"); c.add_argument("--step", type=float, default=0.1)
    s = sub.add_parser("sheets"); s.add_argument("html"); s.add_argument("script"); s.add_argument("outdir"); s.add_argument("scenes", nargs="*")
    a = sub.add_parser("at"); a.add_argument("html"); a.add_argument("script"); a.add_argument("out"); a.add_argument("specs", nargs="+")
    args = ap.parse_args()
    if args.cmd == "check":
        sys.exit(asyncio.run(cmd_check(args.html, args.script, args.step)))
    if args.cmd == "sheets":
        sys.exit(asyncio.run(cmd_sheets(args.html, args.script, args.outdir, set(args.scenes))))
    sys.exit(asyncio.run(cmd_at(args.html, args.script, args.out, args.specs)))


if __name__ == "__main__":
    main()
