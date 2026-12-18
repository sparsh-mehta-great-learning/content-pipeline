"""Test of the LIVE PREVIEW WITH VOICE: speak line by line, play with sound, edit one line, only that line is spoken again.

    python test_live_voice.py project_dir [--scene scene_id] [--no-export]

Opens a one-scene copy of the project with the voice engine replaced by a fake (no model, no network; speech-like bursts whose
length follows the word count) and checks what a person doing the work sees:

  SPEAK     "Speak all lines" asks the engine once per line; every line is flagged voiced; the timeline now follows the voice
            (not the written `dur`), 0.3 s between lines.
  PLAY      Play starts each line's audio at the right moment (recorded from the page's real AudioBufferSource calls), a seek
            into the middle of a line starts that clip at the right offset, mute silences it, pause stops it.
  EDIT      editing ONE line flags it at once; a moment later only that line is spoken again (one engine call), the others keep
            their clips, the later lines move by exactly the change in length.
  UNDO      typing the old text back needs no engine call at all.
  MANUAL    with auto re-speak off, an edit only flags the line; its  voice  button speaks and plays just that line.
  VOICE     another voice invalidates every clip; speaking again asks for every line.
  STOP      "Stop speaking" ends a run after the current line and the page stays usable.
  ERROR     an Edge helper that is not running puts one readable message in the panel; no page error.
  EXPORT    (unless --no-export) "Download video with free voiceover" afterwards speaks NOTHING new, and the .srt lengths equal the
            live timeline's lengths: preview and final video agree.
Takes about 1.5 minutes with the export, 30 seconds without.
"""
import argparse
import asyncio
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent

FAKE = r"""() => {
  const SR = 24000; window.__synthCalls = []; window.__delay = 0;
  VO.freeEngines.kokoro.synth = async (text, cfg) => {
    window.__synthCalls.push({ text, voice: cfg.voice });
    if (window.__delay) await new Promise(r => setTimeout(r, window.__delay));
    const words = text.trim().split(/\s+/).length, n = Math.round(words / 2.7 * SR), lead = Math.round(0.3 * SR), tail = Math.round(0.4 * SR);
    const x = new Float32Array(lead + n + tail);
    for (let k = 0; k < n; k++) {
      const t = k / SR, env = 0.5 + 0.5 * Math.sin(2 * Math.PI * 4.2 * t);
      x[lead + k] = 0.25 * env * (Math.sin(2 * Math.PI * 140 * t) + 0.5 * Math.sin(2 * Math.PI * 420 * t) + 0.25 * Math.sin(2 * Math.PI * 910 * t));
    }
    return { samples: x, rate: SR };
  };
  return 1; }"""

RECORD = r"""
window.__starts = [];
(() => {
  const orig = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (when, offset, dur) {
    window.__starts.push({ offset: offset || 0, secs: this.buffer ? this.buffer.duration : 0, rate: this.playbackRate.value });
    return orig.apply(this, arguments);
  };
})();
"""


def srt_cues(text):
    out = []
    for blk in re.split(r"\r?\n\r?\n", text.strip()):
        ln = blk.strip().splitlines()
        if len(ln) >= 3:
            g = [int(x) for x in re.match(r"(\d+):(\d+):(\d+),(\d+) --> (\d+):(\d+):(\d+),(\d+)", ln[1]).groups()]
            out.append((g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000, g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000))
    return out


async def main(project, scene, do_export):
    from playwright.async_api import async_playwright
    project = Path(project)
    script = json.loads((project / "script.json").read_text(encoding="utf-8-sig"))
    keep = [s for s in script["scenes"] if (scene is None or s["id"] == scene)][:1]
    if not keep:
        raise SystemExit(f"no scene {scene!r}")
    script["scenes"] = keep
    lines = [c["text"] for c in keep[0]["cues"]]
    N = len(lines)
    assert N >= 3, "the test needs a scene with at least 3 lines"
    bad = []

    def check(ok, what):
        print(("ok    " if ok else "FAIL  ") + what)
        if not ok:
            bad.append(what)

    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        (t / "p").mkdir()
        (t / "p" / "script.json").write_text(json.dumps(script, ensure_ascii=False), encoding="utf-8")
        shutil.copy(project / "scenes.js", t / "p" / "scenes.js")
        r = subprocess.run([sys.executable, str(HERE / "build_preview.py"), str(t / "p"), "--out", str(t / "preview.html")], capture_output=True, text=True)
        if r.returncode:
            raise SystemExit(r.stderr)
        downloads, saved = [], []
        async with async_playwright() as p:
            browser = await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
            ctx = await browser.new_context(viewport={"width": 1500, "height": 1000}, accept_downloads=True)
            page = await ctx.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.on("download", lambda d: downloads.append(d))
            await page.add_init_script(RECORD)
            await page.goto((t / "preview.html").resolve().as_uri())
            await page.wait_for_timeout(1200)
            await page.evaluate(FAKE)
            # Pulse: Edge is the page's default engine; this test fakes Kokoro, so it picks Kokoro first.
            await page.select_option("#frEngine", "kokoro")
            await page.wait_for_timeout(150)

            calls = lambda: page.evaluate("window.__synthCalls.length")
            flags = lambda: page.eval_on_selector_all(".cue .flag", "e => e.map(x => x.textContent)")
            durs = lambda: page.evaluate("() => getTimeline().scenes[0].cues.map(c => c.end - c.start)")
            starts = lambda: page.evaluate("() => getTimeline().scenes[0].cues.map(c => c.start)")
            msg = lambda: page.inner_text("#lvMsg")

            async def wait_msg(text, timeout=20000):
                await page.wait_for_function("(t) => document.getElementById('lvMsg').textContent.includes(t)", arg=text, timeout=timeout)

            want = lambda ls: [len(l.split()) / 2.7 + 0.14 for l in ls]

            # ---------------------------------------------------------------- SPEAK
            print("\n-- speak all lines --")
            check(await flags() == ["needs voice"] * N, "before speaking every line is flagged 'needs voice'")
            written = await durs()
            await page.click("#lvBtn")
            await wait_msg(f"All {N} lines have a voice")
            check(await calls() == N, f"one engine call per line ({await calls()} for {N} lines)")
            check(await flags() == ["voiced"] * N, "every line is flagged 'voiced'")
            d1 = await durs()
            check(all(abs(a - b) < 0.2 for a, b in zip(d1, want(lines))), f"the timeline follows the voice: {[round(x, 2) for x in d1]} vs {[round(x, 2) for x in want(lines)]}")
            check(any(abs(a - b) > 0.05 for a, b in zip(d1, written)), f"it replaced the written lengths {[round(x, 2) for x in written]}")
            s1 = await starts()
            check(all(abs((s1[i + 1] - (s1[i] + d1[i])) - 0.3) < 0.01 for i in range(N - 1)), "0.3 s between lines")

            # ---------------------------------------------------------------- PLAY
            print("\n-- play with sound --")
            await page.evaluate("window.__starts.length = 0")
            await page.click("#playBtn")
            await page.wait_for_timeout(1500)
            await page.click("#playBtn")
            st = await page.evaluate("window.__starts")
            check(len(st) == 1 and st[0]["offset"] < 0.3 and abs(st[0]["secs"] - d1[0]) < 0.05,
                  f"Play starts line 1's clip at its beginning ({st})")
            before = len(await page.evaluate("window.__starts"))
            target = s1[1] + 1.0
            total = await page.evaluate("getTimeline().total")
            await page.evaluate("(v) => { const e = document.getElementById('scrub'); e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); }", round(target / total * 10000))
            await page.click("#playBtn")
            await page.wait_for_timeout(500)
            await page.click("#playBtn")
            st = await page.evaluate("window.__starts")
            check(len(st) == before + 1 and abs(st[-1]["offset"] - 1.0) < 0.3 and abs(st[-1]["secs"] - d1[1]) < 0.05,
                  f"seeking into line 2 starts line 2's clip about 1.0 s in ({st[-1]})")
            n_before = len(st)
            await page.click("#muteBtn")
            await page.click("#playBtn")
            await page.wait_for_timeout(500)
            await page.click("#playBtn")
            check(len(await page.evaluate("window.__starts")) == n_before, "muted: nothing is played")
            await page.click("#muteBtn")

            # ---------------------------------------------------------------- EDIT one line
            print("\n-- edit one line --")
            inp = page.locator(".cue input.line")
            old2 = lines[1]
            new2 = "Can one straight pass, with no loop at all, answer all three parts today?"
            await inp.nth(1).fill(new2)
            fl = await flags()
            check(fl == ["voiced", "needs voice", "voiced"] + ["voiced"] * (N - 3), f"editing line 2 flags just that line at once: {fl}")
            await wait_msg(f"All {N} lines have a voice", 20000)
            check(await calls() == N + 1, f"only the edited line was spoken again ({await calls()} calls in total)")
            last = await page.evaluate("window.__synthCalls[window.__synthCalls.length - 1].text")
            check(last.startswith("Can one straight pass, with no loop at all"), "the call was for the new text of line 2")
            d2, s2 = await durs(), await starts()
            check(abs(d2[0] - d1[0]) < 1e-6 and abs(d2[2] - d1[2]) < 1e-6, "lines 1 and 3 kept their clips (same lengths)")
            check(abs(d2[1] - want([new2])[0]) < 0.2 and d2[1] > d1[1] + 0.3, f"line 2 now has the new voice length {d2[1]:.2f} s (was {d1[1]:.2f})")
            check(abs((s2[2] - s1[2]) - (d2[1] - d1[1])) < 0.01, "line 3 moved by exactly the change in line 2's length")

            # ---------------------------------------------------------------- UNDO
            print("\n-- typing the old text back --")
            n_before = await calls()
            await inp.nth(1).fill(old2)
            await wait_msg(f"All {N} lines have a voice", 20000)
            check(await calls() == n_before, "the old text needs no new engine call")
            check(abs((await durs())[1] - d1[1]) < 1e-6, "line 2 is back to its first length")

            # ---------------------------------------------------------------- MANUAL
            print("\n-- auto re-speak off --")
            await page.uncheck("#lvAuto")
            new3 = "Then the loop checks its own answer before it replies to Emily."
            await inp.nth(2).fill(new3)
            await page.wait_for_timeout(2000)
            check(await calls() == n_before, "with auto off, an edit speaks nothing")
            check((await flags())[2] == "needs voice" and "need" in await msg(), f"the line is flagged and the panel says so: {await msg()!r}")
            await page.evaluate("window.__starts.length = 0")
            await page.locator(".cue .spk").nth(2).click()
            await page.wait_for_function("document.querySelectorAll('.cue .flag')[2].textContent === 'voiced'", timeout=20000)
            await page.wait_for_timeout(300)
            st = await page.evaluate("window.__starts")
            check(await calls() == n_before + 1 and len(st) == 1 and abs(st[0]["secs"] - (await durs())[2]) < 0.05,
                  f"its voice button speaks that one line and plays just it ({st})")
            await inp.nth(2).fill(lines[2])
            await page.click("#lvBtn")
            await wait_msg(f"All {N} lines have a voice")
            check(await calls() == n_before + 1, "back to the original text: no new call")
            await page.check("#lvAuto")

            # ---------------------------------------------------------------- VOICE
            print("\n-- another voice --")
            n_before = await calls()
            await page.select_option("#frVoice", "am_michael")
            check(await flags() == ["needs voice"] * N, "a different voice flags every line")
            await page.click("#lvBtn")
            await wait_msg(f"All {N} lines have a voice")
            check(await calls() == n_before + N, "and speaking again asks the engine for every line")

            # ---------------------------------------------------------------- STOP
            print("\n-- stop --")
            n_before = await calls()
            await page.evaluate("window.__delay = 700")
            await page.select_option("#frVoice", "bf_emma")
            await page.click("#lvBtn")
            await page.wait_for_function("document.getElementById('lvBtn').textContent === 'Stop speaking'")
            await page.wait_for_timeout(1000)
            await page.click("#lvBtn")
            await page.wait_for_function("document.getElementById('lvBtn').textContent === 'Speak all lines'", timeout=15000)
            made = await calls() - n_before
            check(0 < made < N, f"Stop ended the run after the current line ({made} of {N} lines spoken)")
            check(await page.eval_on_selector("#frVoice", "e => !e.disabled") and await page.eval_on_selector("#playBtn", "e => !e.disabled"), "the page is usable again")
            await page.evaluate("window.__delay = 0")

            # ---------------------------------------------------------------- ERROR
            print("\n-- helper not running --")
            await page.select_option("#frEngine", "edge")
            await page.fill("#frHelper", "http://127.0.0.1:9")
            await page.click("#lvBtn")
            await page.wait_for_function("document.getElementById('lvMsg').className === 'bad'", timeout=15000)
            check("Edge voice helper" in await msg(), f"one readable message in the panel: {(await msg())[:90]!r}...")
            check(await page.eval_on_selector("#lvBtn", "e => !e.disabled"), "the button is usable again")
            await page.select_option("#frEngine", "kokoro")
            await page.select_option("#frVoice", "af_heart")

            # ---------------------------------------------------------------- EXPORT
            if do_export:
                print("\n-- export afterwards (about 1.5 minutes) --")
                await page.click("#lvBtn")
                await wait_msg(f"All {N} lines have a voice")
                live_d = await durs()
                n_before = await calls()
                downloads.clear()
                t0 = time.time()
                await page.click("#frBtn")
                log = ""
                while time.time() - t0 < 900:
                    await page.wait_for_timeout(4000)
                    log = await page.inner_text("#log")
                    if "Done in" in log or "FAILED" in log:
                        break
                await page.wait_for_timeout(1500)
                check("Done in" in log and "FAILED" not in log, "the export finished")
                check(await calls() == n_before, f"the export spoke NOTHING new ({await calls() - n_before} new calls)")
                links = await page.eval_on_selector_all("#links a", "els => els.map(e => ({name: e.download, href: e.href}))")
                sl = next((l for l in links if l["name"].endswith(".srt")), None)
                srt = await page.evaluate("async (h) => await (await fetch(h)).text()", sl["href"]) if sl else ""
                cues = srt_cues(srt)
                check(len(cues) == N and all(abs((b - a) - d) < 0.002 for (a, b), d in zip(cues, live_d)),
                      f"the video's line lengths equal the live preview's: {[round(b - a, 3) for a, b in cues]} vs {[round(x, 3) for x in live_d]}")
                for d in downloads:
                    f = t / d.suggested_filename
                    await d.save_as(str(f))
                    saved.append(f)
                check(len(saved) == 1, "one MP4 was saved")
            await browser.close()
        if saved:
            pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name", "-of", "json", str(saved[0])], capture_output=True, text=True).stdout)
            check(sorted(s["codec_type"] for s in pr["streams"]) == ["audio", "video"], f"the MP4 has one video and one audio stream: {[s['codec_name'] for s in pr['streams']]}")
        check(not errs, "no page errors" + (f": {errs[:2]}" if errs else ""))
    print("\nALL PASSED" if not bad else f"\n{len(bad)} FAILED")
    return 1 if bad else 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--scene")
    ap.add_argument("--no-export", action="store_true")
    a = ap.parse_args()
    sys.exit(asyncio.run(main(a.project, a.scene, not a.no_export)))
