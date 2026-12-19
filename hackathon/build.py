"""Build hackathon/index.html: one self-contained file (fonts, background, trace pack, kit and tracks inlined).
Also writes the Track 1 starter files. Run from anywhere: python hackathon/build.py [--pack] [--starters]
  --pack      regenerate data/trace-pack.json from engine B first
  --starters  write track1/starters/*.md (needs playwright)"""
import base64, json, pathlib, subprocess, sys
H = pathlib.Path(__file__).resolve().parent
A = H.parent / "module-animator" / "assets"
if "--pack" in sys.argv:
    subprocess.run([sys.executable, str(H / "tools" / "gen_trace_pack.py")], check=True)
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
fonts = "\n".join(f"@font-face {{ font-family: 'Montserrat'; font-weight: {w}; src: url(data:font/woff2;base64,{b64(A / 'fonts' / f'montserrat-{w}.woff2')}) format('woff2'); }}" for w in (500, 600, 700))
css = (H / "kit" / "kit.css").read_text(encoding="utf-8")
js = "\n".join((H / p).read_text(encoding="utf-8") for p in ["engine/engine-b.js", "kit/kit.js", "kit/chat.js", "kit/llm.js", "tracks/track1.js", "tracks/track2.js", "tracks/track3.js", "app.js"])
pack = json.dumps(json.loads((H / "data" / "trace-pack.json").read_text(encoding="utf-8")), ensure_ascii=False, separators=(",", ":"))
html = (H / "index.src.html").read_text(encoding="utf-8")
for k, v in {"/*@FONTS@*/": fonts, "/*@BG@*/": "data:image/png;base64," + b64(A / "backgrounds" / "bg.png"), "/*@CSS@*/": css, "/*@PACK@*/": pack, "/*@JS@*/": js}.items():
    html = html.replace(k, v)
for bad in ("\u2014", "\u2013"):
    assert bad not in html, f"dash {bad!r} found in output"
(H / "index.html").write_text(html, encoding="utf-8")
print("index.html", round(len(html) / 1024), "KB")
if "--starters" in sys.argv:
    from playwright.sync_api import sync_playwright
    out = H / "track1" / "starters"; out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(); pg.goto((H / "index.html").as_uri())
        files = pg.evaluate("Track1.starters()"); b.close()
    for f in files:
        (out / f["name"]).write_text(f["text"], encoding="utf-8")
    print(len(files), "starter files")
