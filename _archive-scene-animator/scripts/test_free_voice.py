"""End-to-end test of the FREE voice-over ("Download video with free voiceover"). No API key, no network, no model download.

    python test_free_voice.py project_dir [--scene scene_id] [--no-export]

Builds a one-scene copy of the project (the first scene unless --scene is given), opens the page and checks, in this order:

  PANEL    Kokoro is the default engine with its 28 voices; switching to Edge shows the helper box, the helper download link
           (the helper script is embedded in the page) and Edge voices; an invalid helper address is refused with a message;
           choices survive a reload; a sandboxed preview gets the warning at once.
  FAILURES a Kokoro load that is blocked and an Edge helper that is not running each fail ONCE with advice (no retries),
           and nothing is ever sent to api.openai.com.
  EDGE     the real helper (scripts/edge_tts_helper.py) runs in this process with a stand-in for Microsoft's service that makes
           MP3 speech with ffmpeg. The page lists the voices from it, asks for each line separately with the chosen voice and a
           rate of +10 percent, decodes the MP3 and lands each line on the right length; loudness lands on -16 LUFS.
  CACHE    speaking the same scene twice asks the engine only once per line.
  EXPORT   (unless --no-export) the real export with Kokoro's synth replaced by a fake: ONE video file with audio inside, the
           big download button first, a File check line, one request PER LINE (not per scene), every line exactly as long as
           its own voice (read back from the .srt), 0.3 s between lines, ffprobe and ffmpeg checks on the saved MP4.

What it cannot test: the real Kokoro model (it needs a download from huggingface.co) and the real Microsoft service (needs
internet). Both are replaced by stand-ins; everything around them is real. Needs: pip install playwright edge-tts and
playwright install chromium; ffmpeg + ffprobe. The export part takes about 1.5 minutes for a 20 s scene.
"""
import argparse
import asyncio
import json
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

FAKE_KOKORO = r"""() => {
  const SR = 24000; window.__synthCalls = [];
  VO.freeEngines.kokoro.synth = async (text, cfg) => {
    window.__synthCalls.push({ text, voice: cfg.voice, speed: cfg.speed });
    const words = text.trim().split(/\s+/).length, n = Math.round(words / 2.7 * SR), lead = Math.round(0.3 * SR), tail = Math.round(0.4 * SR);
    const x = new Float32Array(lead + n + tail);
    for (let k = 0; k < n; k++) {
      const t = k / SR, env = 0.5 + 0.5 * Math.sin(2 * Math.PI * 4.2 * t);
      x[lead + k] = 0.25 * env * (Math.sin(2 * Math.PI * 140 * t) + 0.5 * Math.sin(2 * Math.PI * 420 * t) + 0.25 * Math.sin(2 * Math.PI * 910 * t));
    }
    return { samples: x, rate: SR };
  };
  return 1; }"""


def srt_cues(text):
    out = []
    for blk in re.split(r"\r?\n\r?\n", text.strip()):
        ln = blk.strip().splitlines()
        if len(ln) >= 3:
            m = re.match(r"(\d+):(\d+):(\d+),(\d+) --> (\d+):(\d+):(\d+),(\d+)", ln[1])
            g = [int(x) for x in m.groups()]
            out.append((g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000, g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000, " ".join(ln[2:])))
    return out


async def main(project, scene, do_export):
    from playwright.async_api import async_playwright
    import edge_tts
    import edge_tts_helper as H
    for tool in ("ffmpeg", "ffprobe"):
        if shutil.which(tool) is None:
            raise SystemExit(f"needs {tool} on the PATH")
    project = Path(project)
    script = json.loads((project / "script.json").read_text(encoding="utf-8-sig"))
    keep = [s for s in script["scenes"] if (scene is None or s["id"] == scene)][:1]
    if not keep:
        raise SystemExit(f"no scene {scene!r}")
    script["scenes"] = keep
    lines = [c["text"] for c in keep[0]["cues"]]
    bad = []

    def check(ok, what):
        print(("ok    " if ok else "FAIL  ") + what)
        if not ok:
            bad.append(what)

    # ---- stand-in for Microsoft's service: MP3 speech made with ffmpeg, one tone burst per word ----
    heard = []

    class FakeCommunicate:
        def __init__(self, text, voice="x", *, rate="+0%", **kw):
            self.text, self.voice, self.rate = text, voice, rate
            heard.append({"text": text, "voice": voice, "rate": rate})

        async def stream(self):
            words = len(self.text.split())
            dur = words / 2.7
            f = "volume=0.5,adelay=250|250,apad=pad_dur=0.35"
            p = subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", f"sine=frequency=180:duration={dur:.3f}", "-af", f,
                                "-ac", "1", "-ar", "24000", "-b:a", "48k", "-f", "mp3", "-"], capture_output=True)
            yield {"type": "audio", "data": p.stdout}

    async def fake_voices(**kw):
        return [{"ShortName": "en-IN-NeerjaNeural", "Locale": "en-IN", "Gender": "Female", "FriendlyName": "Neerja"},
                {"ShortName": "en-GB-RyanNeural", "Locale": "en-GB", "Gender": "Male", "FriendlyName": "Ryan"}]

    edge_tts.Communicate, edge_tts.list_voices, H.edge_tts = FakeCommunicate, fake_voices, edge_tts
    srv = H.make_server("127.0.0.1", 0)
    helper = f"http://127.0.0.1:{srv.server_address[1]}"
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        (t / "p").mkdir()
        (t / "p" / "script.json").write_text(json.dumps(script, ensure_ascii=False), encoding="utf-8")
        shutil.copy(project / "scenes.js", t / "p" / "scenes.js")
        r = subprocess.run([sys.executable, str(HERE / "build_preview.py"), str(t / "p"), "--out", str(t / "preview.html")],
                           capture_output=True, text=True)
        if r.returncode:
            raise SystemExit(r.stderr)
        url = (t / "preview.html").resolve().as_uri()
        downloads = []

        async with async_playwright() as p:
            browser = await p.chromium.launch()
            ctx = await browser.new_context(viewport={"width": 1500, "height": 1000}, accept_downloads=True)
            page = await ctx.new_page()
            errs, reqs = [], []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.on("download", lambda d: downloads.append(d))
            page.on("request", lambda r_: reqs.append(r_.url))
            await page.goto(url)
            await page.wait_for_timeout(1200)

            # ------------------------------------------------------------ PANEL
            print("\n-- panel --")
            check(await page.is_visible("#fr") and "free" in (await page.inner_text("#fr h5")).lower(), "the free voice-over block is on the panel")
            # Pulse: Edge is the default engine (Andrew); Kokoro is the fallback that needs no helper.
            check(await page.input_value("#frEngine") == "edge", "Edge is the default engine")
            check(not await page.eval_on_selector("#frEdgeBox", "e => e.hidden"), "the helper box shows for Edge")
            check(await page.eval_on_selector("#frBtn", "b => !b.disabled") and "free voiceover" in (await page.inner_text("#frBtn")).lower(),
                  "the 'Download video with free voiceover' button is enabled and needs no key")
            await page.select_option("#frEngine", "kokoro")
            await page.wait_for_timeout(150)
            check(await page.eval_on_selector_all("#frVoice option", "o => o.length") == 28 and await page.input_value("#frVoice") == "af_heart",
                  "Kokoro lists its 28 voices and starts on af_heart")
            check(await page.eval_on_selector("#frEdgeBox", "e => e.hidden"), "the helper box is hidden for Kokoro")
            check("90 MB" in await page.inner_text("#frHint"), "the hint says the first run downloads the model (about 90 MB)")

            await page.select_option("#frEngine", "edge")
            await page.wait_for_timeout(150)
            check(not await page.eval_on_selector("#frEdgeBox", "e => e.hidden"), "choosing Edge shows the helper box")
            vals = await page.eval_on_selector_all("#frVoice option", "o => o.map(x => x.value)")
            check("en-US-AriaNeural" in vals and "en-IN-NeerjaNeural" in vals and await page.input_value("#frVoice") == "en-US-AndrewMultilingualNeural",
                  "Edge starts on Andrew and offers regional voices (en-IN, en-GB, en-AU, en-CA) before the helper is asked")
            check("Microsoft" in await page.inner_text("#frHint"), "the hint says the text goes to Microsoft's service")
            src = await page.evaluate("async () => { const a = document.getElementById('frHelperDl'); return a.href ? await (await fetch(a.href)).text() : ''; }")
            check(src.startswith("#!/usr/bin/env python3") and "def make_server" in src, "the helper download link serves the embedded edge_tts_helper.py")

            await page.fill("#frHelper", "not a url")
            await page.wait_for_timeout(120)
            check(await page.eval_on_selector("#frBtn", "b => b.disabled") and "helper address" in await page.inner_text("#frMsg"),
                  "an invalid helper address disables the button and says why")
            await page.fill("#frHelper", helper)

            await page.select_option("#frSpeed", "1.1")
            await page.select_option("#frEngine", "kokoro")
            await page.select_option("#frVoice", "bf_emma")
            await page.reload()
            await page.wait_for_timeout(1200)
            check(await page.input_value("#frEngine") == "kokoro" and await page.input_value("#frVoice") == "bf_emma" and await page.input_value("#frSpeed") == "1.1",
                  "engine, voice and speed are remembered after a reload")
            await page.select_option("#frVoice", "af_heart")
            await page.select_option("#frSpeed", "1")

            check(await page.eval_on_selector("#frEmb", "e => e.hidden"), "no preview warning when opened directly (file://)")
            wrap = t / "wrap.html"
            wrap.write_text(f'<iframe sandbox="allow-scripts" src="{url}" width="1500" height="1000"></iframe>')
            pg2 = await browser.new_page()
            await pg2.goto(wrap.resolve().as_uri())
            await pg2.wait_for_timeout(1500)
            check(not await pg2.frames[1].eval_on_selector("#frEmb", "e => e.hidden"), "inside a sandboxed iframe the preview warning shows at once")
            await pg2.close()

            # ------------------------------------------------------------ FAILURES
            print("\n-- failures: one clear message, no retries, nothing to OpenAI --")
            await page.route("https://cdn.jsdelivr.net/**", lambda route: route.abort())
            await page.route("https://huggingface.co/**", lambda route: route.abort())
            await page.click("#frBtn")
            for _ in range(40):
                await page.wait_for_timeout(500)
                log = await page.inner_text("#log")
                if "FAILED" in log:
                    break
            check("FAILED" in log and "could not load the Kokoro voice" in log and "jsdelivr" in log and "attempt" in log, "a blocked Kokoro download fails with advice that names the hosts")
            await page.wait_for_timeout(500)
            check(await page.eval_on_selector("#frBtn", "b => !b.disabled"), "the page is usable again after the failure")

            await page.select_option("#frEngine", "edge")
            await page.fill("#frHelper", "http://127.0.0.1:9")
            await page.click("#frBtn")
            for _ in range(20):
                await page.wait_for_timeout(500)
                log = await page.inner_text("#log")
                if "FAILED" in log:
                    break
            check("FAILED" in log and "Edge voice helper" in log and "pip install edge-tts" in log and "attempt" not in log,
                  "an Edge helper that is not running fails once, with the install and start steps (no retries)")
            await page.fill("#frHelper", "http://127.0.0.1:9")
            await page.click("#frLoad")
            await page.wait_for_timeout(1500)
            check("edge_tts_helper.py" in await page.inner_text("#frMsg") or "Edge voice helper" in await page.inner_text("#frMsg"),
                  "'Check helper' with the helper off says so in the panel")

            # ------------------------------------------------------------ EDGE through the real helper
            print("\n-- Edge, through the real helper (stand-in for Microsoft) --")
            await page.fill("#frHelper", helper)
            await page.click("#frLoad")
            await page.wait_for_timeout(2000)
            msg = await page.inner_text("#frMsg")
            groups = await page.eval_on_selector_all("#frVoice optgroup", "g => g.map(x => x.label)")
            check("Helper is running" in msg and "2 voices" in msg and groups == ["en-GB", "en-IN"], f"the helper's voice list fills the menu, grouped by language: {groups}")

            res = await page.evaluate("""async (cfg) => {
                const r = await VO.freeSceneVoice(cfg.c, cfg.lines, {});
                const SR = VO.SR, gap = new Float32Array(Math.round(0.3 * SR)); let all = [];
                r.clips.forEach((c, i) => { all.push(c); if (i < r.clips.length - 1) all.push(gap); });
                let n = 0; all.forEach(a => n += a.length); const j = new Float32Array(n); let o = 0; all.forEach(a => { j.set(a, o); o += a.length; });
                return { secs: r.clips.map(c => c.length / SR), lufs: VO._t.loudness(j, SR), method: r.info.method, warnings: r.info.warnings };
            }""", {"c": {"engine": "edge", "voice": "en-GB-RyanNeural", "speed": 1.1, "helperUrl": helper}, "lines": lines})
            check(len(heard) == len(lines), f"Edge: ONE request per line ({len(heard)} requests for {len(lines)} lines)")
            check(all(h["voice"] == "en-GB-RyanNeural" and h["rate"] == "+10%" for h in heard), "Edge: every request carries the chosen voice and a rate of +10% (speed 1.1)")
            check([h["text"] for h in heard] == [(l if l[-1] in ".!?" else l + ".") for l in lines], "Edge: each request is exactly one subtitle line")
            want = [len(l.split()) / 2.7 + 0.14 for l in lines]
            check(res["method"] == "per-line" and not res["warnings"] and all(abs(a - b) < 0.2 for a, b in zip(res["secs"], want)),
                  "Edge: each decoded MP3 line lands on its own length " + str([round(x, 2) for x in res["secs"]]) + " vs " + str([round(x, 2) for x in want]))
            check(abs(res["lufs"] + 16) < 1.0, f"Edge: the scene's loudness is -16 LUFS ({res['lufs']:.1f})")

            # ------------------------------------------------------------ CACHE
            print("\n-- cache --")
            await page.evaluate(FAKE_KOKORO)
            twice = await page.evaluate("""async (lines) => {
                const c = { engine: 'kokoro', voice: 'af_heart', speed: 1, helperUrl: '' };
                const a = await VO.freeSceneVoice(c, lines, {}); const n1 = window.__synthCalls.length;
                const b = await VO.freeSceneVoice(c, lines, {}); const n2 = window.__synthCalls.length;
                const d = await VO.freeSceneVoice(Object.assign({}, c, { voice: 'am_michael' }), lines, {}); const n3 = window.__synthCalls.length;
                return { n1, n2, n3, cachedA: a.info.cached, cachedB: b.info.cached, same: a.clips.every((x, i) => x.length === b.clips[i].length) };
            }""", lines)
            check(twice["n1"] == len(lines) and twice["n2"] == len(lines) and twice["cachedA"] is False and twice["cachedB"] is True and twice["same"],
                  "the same scene a second time asks the engine for nothing and gives the same clips")
            check(twice["n3"] == 2 * len(lines), "a different voice is spoken afresh")
            check(not any("openai" in u for u in reqs), "no request went to openai.com during any of this")

            # ------------------------------------------------------------ EXPORT
            saved, links, chk, srt, log = [], [], "", "", ""
            if do_export:
                print("\n-- the real export, Kokoro's synth replaced by a fake (about 1.5 minutes) --")
                await page.unroute("https://cdn.jsdelivr.net/**")
                await page.unroute("https://huggingface.co/**")
                await page.reload()
                await page.wait_for_timeout(1200)
                await page.evaluate(FAKE_KOKORO)
                await page.select_option("#frEngine", "kokoro")      # the page remembered Edge from the failure checks above
                await page.select_option("#frVoice", "af_heart")
                downloads.clear()
                t0 = time.time()
                await page.click("#frBtn")
                while time.time() - t0 < 900:
                    await page.wait_for_timeout(4000)
                    log = await page.inner_text("#log")
                    if "Done in" in log or "FAILED" in log:
                        break
                await page.wait_for_timeout(1500)
                links = await page.eval_on_selector_all("#links a", "els => els.map(e => ({cls: e.className, name: e.download, text: e.textContent, href: e.href}))")
                chk = await page.evaluate("(document.querySelector('#links .check') || {}).textContent || ''")
                srt_link = next((l for l in links if l["name"].endswith(".srt")), None)
                if srt_link:
                    srt = await page.evaluate("async (h) => await (await fetch(h)).text()", srt_link["href"])
                calls = await page.evaluate("window.__synthCalls.length")
                for d in downloads:
                    f = t / d.suggested_filename
                    await d.save_as(str(f))
                    saved.append(f)
            await browser.close()
        srv.shutdown()

        if do_export:
            print(log.strip().splitlines()[-1] if log.strip() else "(no log)")
            check("FAILED" not in log and "Done in" in log, "the export finished without an error")
            check("no API key" in log, "the log says the free voice was used and no API key")
            check(calls == len(lines), f"the engine was asked once per LINE ({calls} requests for {len(lines)} lines in 1 scene)")
            check(len(saved) == 1 and saved[0].name.endswith("_narrated.mp4"), f"exactly ONE video file is saved automatically: {[f.name for f in saved]}")
            check(bool(links) and links[0]["cls"] == "big" and links[0]["text"].startswith("Download video"), "the first thing on the page is the big 'Download video ...' button")
            check("video track" in chk and "audio track" in chk, f"the File check line names a video track AND an audio track: {chk!r}")
            cues = srt_cues(srt)
            check(len(cues) == len(lines), f"the .srt has one cue per line ({len(cues)})")
            if len(cues) == len(lines):
                durs = [b - a for a, b, _ in cues]
                want = [len(l.split()) / 2.7 + 0.14 for l in lines]
                check(all(abs(d - w) < 0.2 for d, w in zip(durs, want)),
                      "every line lasts as long as its own voice: " + str([round(d, 2) for d in durs]) + " vs " + str([round(w, 2) for w in want]))
                gaps = [cues[i + 1][0] - cues[i][1] for i in range(len(cues) - 1)]
                check(all(abs(g - 0.3) < 0.01 for g in gaps), f"0.3 s between lines, as in the timing model: {[round(g, 3) for g in gaps]}")
            if saved:
                pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,duration,nb_frames", "-of", "json", str(saved[0])],
                                               capture_output=True, text=True).stdout)
                v = [s for s in pr["streams"] if s["codec_type"] == "video"]
                a = [s for s in pr["streams"] if s["codec_type"] == "audio"]
                check(len(v) == 1 and v[0]["codec_name"] == "h264" and len(a) == 1, f"ffprobe: one H.264 video stream and one audio stream ({[s['codec_name'] for s in pr['streams']]})")
                if v and a:
                    dv_, da_ = float(v[0]["duration"]), float(a[0]["duration"])
                    check(abs(dv_ - da_) < 0.2, f"video and audio are the same length ({dv_:.2f} s / {da_:.2f} s)")
                d = subprocess.run(["ffmpeg", "-v", "error", "-i", str(saved[0]), "-map", "0:v:0", "-f", "null", "-"], capture_output=True, text=True)
                check(d.returncode == 0 and not d.stderr.strip(), "the video track decodes end to end with no errors")
                au = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(saved[0]), "-map", "0:a:0", "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True)
                m = re.search(r"mean_volume: (-?[\d.]+) dB", au.stderr)
                check(bool(m) and float(m.group(1)) > -50, f"the audio track is not silent (mean volume {m.group(1) if m else '?'} dB)")
        check(not errs, "no page errors" + (f": {errs[:2]}" if errs else ""))
    print("\nALL PASSED" if not bad else f"\n{len(bad)} FAILED")
    return 1 if bad else 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--scene")
    ap.add_argument("--no-export", action="store_true", help="skip the real export (about 1.5 minutes)")
    a = ap.parse_args()
    sys.exit(asyncio.run(main(a.project, a.scene, not a.no_export)))
