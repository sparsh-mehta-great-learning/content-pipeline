"""Bundle a project into ONE self-contained preview.html (no server, works from a double-click).

    python build_preview.py <project_dir> [--out preview.html]

The page contains the player, the project's scenes.js and script.json, and the template background(s).
In the browser you can edit titles / one-line subtitles / speed, then export the MP4 (with a FREE voice-over, no key:
Kokoro in the tab or Edge through scripts/edge_tts_helper.py; or an OpenAI voice-over if you paste an API key; or video
only) and the .srt. The API key is typed in the page; it is never written into the file.
Standard library only, so it also runs in Claude's chat sandbox.
"""
import argparse
import base64
import json
import re
import time
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
PLAYER = SKILL / "player"
BACKGROUNDS = SKILL / "assets" / "backgrounds"


def js_safe(text: str) -> str:
    """Keep inlined code from closing its own <script> tag."""
    return re.sub(r"</(script)", r"<\\/\1", text, flags=re.I)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()

    project = Path(args.project).resolve()
    script_path = project / "script.json"
    scenes_path = project / "scenes.js"
    if not script_path.is_file() or not scenes_path.is_file():
        raise SystemExit(f"{project} needs script.json and scenes.js")
    script = json.loads(script_path.read_text(encoding="utf-8-sig"))

    ids = [s["id"] for s in script["scenes"]]
    if len(ids) != len(set(ids)):
        raise SystemExit("scene ids must be unique")
    scenes_js = scenes_path.read_text(encoding="utf-8-sig")
    for i in ids:
        if f"SCENES.{i}" not in scenes_js and f'SCENES["{i}"]' not in scenes_js:
            raise SystemExit(f'scenes.js has no SCENES.{i} (script.json scene "{i}")')

    bgs = {}
    for name in {s.get("bg", "bg.png") for s in script["scenes"]}:
        f = BACKGROUNDS / name
        if not f.is_file():
            raise SystemExit(f"background not found: {f}")
        bgs[name] = "data:image/png;base64," + base64.b64encode(f.read_bytes()).decode()

    # Embed Montserrat (OFL) so preview AND mp4 export work offline / behind firewalls.
    font_css = ""
    for w in (500, 600, 700):
        f = SKILL / "assets" / "fonts" / f"montserrat-{w}.woff2"
        if f.is_file():
            font_css += (f"@font-face{{font-family:'Montserrat';font-style:normal;font-weight:{w};"
                         f"src:url(data:font/woff2;base64,{base64.b64encode(f.read_bytes()).decode()}) format('woff2');}}")
    # The Edge voice helper travels inside the page (a download link in the free-voice panel), so one file is all anyone needs.
    helper = SKILL / "scripts" / "edge_tts_helper.py"
    helper_src = helper.read_text(encoding="utf-8") if helper.is_file() else ""
    # Pulse: every segment's project folder is called "scenes", so the edit-autosave key uses the video title instead.
    key = f"pulse-animate:{script.get('title', project.name)}:{int(time.time())}"
    boot = (f"window.__STANDALONE__=true;window.__KEY__={json.dumps(key)};"
            f"window.__SCRIPT__={json.dumps(script, ensure_ascii=False)};window.__BG__={json.dumps(bgs)};"
            f"window.__FONT_CSS__={json.dumps(font_css)};window.__EDGE_HELPER__={json.dumps(helper_src)};"
            # Pulse: voice notes join the OpenAI instructions; the pronunciation map rewrites spoken text only.
            f"window.__VOICE_NOTES__={json.dumps(script.get('voice_notes') or [], ensure_ascii=False)};"
            f"window.__PRONOUNCE__={json.dumps(script.get('pronounce') or {}, ensure_ascii=False)};"
            f"window.__EDGE_VOICE__={json.dumps(script.get('edge_voice') or '')};")
    # Pulse: the voice made at build time (scripts/edge_voice.py) travels inside the page.
    vf = project / "voice.json"
    if vf.is_file():
        boot += "window.__VOICE__=" + vf.read_text(encoding="utf-8") + ";"

    html = (PLAYER / "index.html").read_text(encoding="utf-8")
    css = (PLAYER / "player.css").read_text(encoding="utf-8")
    html = html.replace('<link rel="stylesheet" href="/player/player.css">', "<style>\n" + css + "\n</style>")
    css = font_css + css
    html = html.replace("<title>Scene Animator</title>", f"<title>{script.get('title', project.name)} (preview)</title>")

    def inline(tag_src, code):
        nonlocal html
        tag = f'<script src="{tag_src}"></script>'
        if tag not in html:
            raise SystemExit(f"template changed, missing {tag}")
        html = html.replace(tag, "<script>\n" + js_safe(code) + "\n</script>")

    inline("/player/lib.js", boot + "\n" + (PLAYER / "lib.js").read_text(encoding="utf-8"))
    # scenes.js must run after lib.js (defines SCENES/GL) and before player.js
    inline("/player/mp4.js", (PLAYER / "mp4.js").read_text(encoding="utf-8") + "\n" + scenes_js)
    inline("/player/voiceover.js", (PLAYER / "voiceover.js").read_text(encoding="utf-8"))
    inline("/player/player.js", (PLAYER / "player.js").read_text(encoding="utf-8"))

    out = Path(args.out) if args.out else project / "preview.html"
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size / 1024:.0f} KB). Open it in Chrome or Edge.")


if __name__ == "__main__":
    main()
