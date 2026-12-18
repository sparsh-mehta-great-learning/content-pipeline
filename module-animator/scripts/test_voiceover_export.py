"""End-to-end test of "Download video with voiceover", with a FAKE voice (no API key, no network).

    python test_voiceover_export.py project_dir [--scene scene_id]

Builds a one-scene copy of the project (the first scene unless --scene is given; a full video takes minutes), opens the page,
replaces fetch() with a synthetic speech generator (speech-like bursts with pauses between the lines), clicks the voice-over
button and waits for the real export (voice splitting, loudness, 1080p 60 fps render, encode, mux). Then it checks what a
user would actually get:
  * the export did not fail, and ONE video file was saved automatically (not just audio),
  * the page offers that same video as a blue "Download video" button, first in the list, with a "File check" line that
    names a video track AND an audio track, and the .wav is labelled as the voice only,
  * ffprobe: the saved MP4 has exactly one video (H.264) and one audio stream, durations agree, frame count = 60 x seconds,
  * ffmpeg decodes the whole file without errors.
Needs: pip install playwright && playwright install chromium; ffmpeg + ffprobe. Takes about 1.5 minutes for a 20 s scene.
(The browser used here can encode Opus but not AAC; the AAC path is covered by test_mux.py.)
"""
import argparse
import asyncio
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
KEY = "sk-proj-" + "AbC123_-" * 20
MOCK = r"""() => {
  const SR = 24000;
  window.fetch = async (url, opts) => {
    const paras = JSON.parse(opts.body).input.split('\n\n'), parts = [];
    const sil = s => new Float32Array(Math.round(s * SR));
    parts.push(sil(0.25));
    paras.forEach((p, i) => {
      const words = p.trim().split(/\s+/).length, n = Math.round(words / 2.7 * SR), b = new Float32Array(n);
      for (let k = 0; k < n; k++) {
        const t = k / SR, env = 0.5 + 0.5 * Math.sin(2 * Math.PI * 4.2 * t);
        b[k] = 0.25 * env * (Math.sin(2 * Math.PI * 140 * t) + 0.5 * Math.sin(2 * Math.PI * 420 * t) + 0.25 * Math.sin(2 * Math.PI * 910 * t));
      }
      parts.push(b); parts.push(sil(i < paras.length - 1 ? 1.1 : 0.3));
    });
    let tot = 0; parts.forEach(a => tot += a.length);
    const buf = new ArrayBuffer(44 + tot * 2), dv = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + tot * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true); dv.setUint32(24, SR, true); dv.setUint32(28, SR * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    w(36, 'data'); dv.setUint32(40, tot * 2, true);
    let o = 44; parts.forEach(a => a.forEach(v => { dv.setInt16(o, Math.max(-1, Math.min(1, v)) * 32767, true); o += 2; }));
    return new Response(buf, { status: 200, headers: { 'Content-Type': 'audio/wav' } });
  };
  return 1; }"""
SET_KEY = "(k) => { const e = document.getElementById('voKey'); e.value = k; e.dispatchEvent(new Event('input', {bubbles: true})); }"


async def main(project, scene):
    from playwright.async_api import async_playwright
    for tool in ("ffmpeg", "ffprobe"):
        if shutil.which(tool) is None:
            raise SystemExit(f"needs {tool} on the PATH")
    project = Path(project)
    script = json.loads((project / "script.json").read_text(encoding="utf-8-sig"))
    keep = [s for s in script["scenes"] if (scene is None or s["id"] == scene)][:1]
    if not keep:
        raise SystemExit(f"no scene {scene!r}")
    script["scenes"] = keep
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
        r = subprocess.run([sys.executable, str(HERE / "build_preview.py"), str(t / "p"), "--out", str(t / "preview.html")],
                           capture_output=True, text=True)
        if r.returncode:
            raise SystemExit(r.stderr)
        downloads = []
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            ctx = await browser.new_context(viewport={"width": 1500, "height": 1000}, accept_downloads=True)
            page = await ctx.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.on("download", lambda d: downloads.append(d))
            await page.goto((t / "preview.html").resolve().as_uri())
            await page.wait_for_timeout(1200)
            await page.evaluate(MOCK)
            await page.evaluate(SET_KEY, KEY)
            t0 = time.time()
            await page.click("#voBtn")
            log = ""
            while time.time() - t0 < 900:
                await page.wait_for_timeout(4000)
                log = await page.inner_text("#log")
                if "Done in" in log or "FAILED" in log:
                    break
            await page.wait_for_timeout(1500)
            links = await page.eval_on_selector_all("#links a", "els => els.map(e => ({cls: e.className, name: e.download, text: e.textContent}))")
            chk = await page.evaluate("(document.querySelector('#links .check') || {}).textContent || ''")
            saved = []
            for d in downloads:
                f = t / d.suggested_filename
                await d.save_as(str(f))
                saved.append(f)
            await browser.close()

        print(log.strip().splitlines()[-1] if log.strip() else "(no log)")
        check("FAILED" not in log and "Done in" in log, "the export finished without an error")
        check(len(saved) == 1 and saved[0].name.endswith("_narrated.mp4"),
              f"exactly ONE video file is saved automatically, with the voice inside: {[f.name for f in saved]}")
        check(bool(links) and links[0]["cls"] == "big" and links[0]["text"].startswith("Download video"),
              "the first thing on the page is a big 'Download video ...' button" + (f": {links[0]}" if links else ""))
        check(bool(saved) and bool(links) and links[0]["name"] == saved[0].name, "that button downloads the same file name as the automatic save")
        check("video track" in chk and "audio track" in chk, f"the page's file check names a video track AND an audio track: {chk!r}")
        check(any("not the video" in l["text"] for l in links), "the .wav link says it is the voice only, not the video")
        if saved:
            pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,duration,nb_frames",
                                            "-of", "json", str(saved[0])], capture_output=True, text=True).stdout)
            v = [s for s in pr["streams"] if s["codec_type"] == "video"]
            a = [s for s in pr["streams"] if s["codec_type"] == "audio"]
            check(len(v) == 1 and v[0]["codec_name"] == "h264" and len(a) == 1,
                  f"ffprobe: one H.264 video stream and one audio stream ({[s['codec_name'] for s in pr['streams']]})")
            if v and a:
                dv_, da_ = float(v[0]["duration"]), float(a[0]["duration"])
                check(abs(dv_ - da_) < 0.2, f"video and audio are the same length ({dv_:.2f} s / {da_:.2f} s)")
                check(abs(int(v[0]["nb_frames"]) - round(dv_ * 60)) <= 2, f"{v[0]['nb_frames']} frames for {dv_:.2f} s at 60 fps")
            d = subprocess.run(["ffmpeg", "-v", "error", "-i", str(saved[0]), "-map", "0:v:0", "-f", "null", "-"], capture_output=True, text=True)
            check(d.returncode == 0 and not d.stderr.strip(), "the video track decodes end to end with no errors")
        check(not errs, "no page errors" + (f": {errs[:2]}" if errs else ""))
    print("\nALL PASSED" if not bad else f"\n{len(bad)} FAILED")
    return 1 if bad else 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--scene")
    a = ap.parse_args()
    sys.exit(asyncio.run(main(a.project, a.scene)))
