"""The brand: colours, font, logo, footer and slide frame, read from backend/brand/brand.yaml.

    py -3 backend/engine/brand.py check                 validate brand.yaml and the files it names
    py -3 backend/engine/brand.py preview [--out FILE]  draw the slide every scene sits on (backend/brand/_preview.png)

build_preview.py calls this to put the brand into every video page: the slide backgrounds (drawn here as PNGs, so
the live preview and the exported MP4 show the same pixels), the embedded font and the colours the animations use.
"""
from __future__ import annotations

import argparse
import base64
import io
import re
import sys
from functools import lru_cache
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import engine_paths as EP  # noqa: E402

W, H = 1920, 1080
HEX = re.compile(r"^#[0-9A-Fa-f]{6}$")
FONT_MIME = {".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf"}


class BrandError(SystemExit):
    def __init__(self, msg: str):
        super().__init__(f"backend/brand/brand.yaml: {msg}")


@lru_cache(maxsize=1)
def load() -> dict:
    """brand.yaml with every colour resolved to hex and every file checked."""
    path = EP.BRAND / "brand.yaml"
    if not path.is_file():
        raise BrandError(f"not found at {path}")
    b = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    colors = b.get("colors") or {}
    for name, value in colors.items():
        if not isinstance(value, str) or not HEX.match(value):
            raise BrandError(f"colors.{name} must be a hex colour like \"#0E39A9\", got {value!r}")

    def color(value, where):
        if isinstance(value, str) and HEX.match(value):
            return value
        if value in colors:
            return colors[value]
        raise BrandError(f"{where}: {value!r} is neither a hex colour nor one of colors: {sorted(colors)}")

    font = b.get("font") or {}
    if not font.get("family") or not font.get("files"):
        raise BrandError("font needs a family and at least one file")
    font["files"] = {int(w): _file(f, f"font.files.{w}") for w, f in font["files"].items()}
    for key in ("title", "tagline"):
        b[key] = dict(b.get(key) or {})
        b[key]["color"] = color(b[key].get("color", "ink"), f"{key}.color")
    logo = b.get("logo") or {}
    if logo.get("file"):
        logo["file"] = _file(logo["file"], "logo.file")
    footer = b.get("footer") or {}
    if footer.get("text"):
        footer["color"] = color(footer.get("color", "ink"), "footer.color")
    bars = [dict(bar, color=color(bar.get("color"), f"accent_bars[{i}].color")) for i, bar in enumerate(b.get("accent_bars") or [])]
    slides = {}
    for name, s in (b.get("slides") or {}).items():
        s = dict(s or {})
        s["color"] = color(s.get("color", "#FFFFFF"), f"slides.{name}.color")
        s["image"] = _file(s["image"], f"slides.{name}.image") if s.get("image") else None
        slides[name] = s
    if not slides:
        raise BrandError("slides needs at least one entry (bg.png)")
    return {**b, "colors": colors, "font": font, "logo": logo, "footer": footer, "accent_bars": bars, "slides": slides}


def _file(rel: str, where: str) -> Path:
    p = (EP.BRAND / rel).resolve()
    if not p.is_file():
        raise BrandError(f"{where}: file not found: {p}")
    return p


# ---------------------------------------------------------------- what the video page gets
def browser_config() -> dict:
    """window.__BRAND__: what lib.js, player.js and player.css read."""
    b = load()
    return {"colors": b["colors"], "font": b["font"]["family"],
            "title": {k: b["title"].get(k) for k in ("color", "size", "weight")},
            "tagline": {k: b["tagline"].get(k) for k in ("color", "size", "weight")}}


def font_css() -> str:
    """@font-face rules with the font files embedded, so preview and export work offline."""
    f = load()["font"]
    rules = []
    for weight, path in sorted(f["files"].items()):
        mime = FONT_MIME.get(path.suffix.lower(), "font/woff2")
        data = base64.b64encode(path.read_bytes()).decode()
        rules.append(f"@font-face{{font-family:'{f['family']}';font-style:normal;font-weight:{weight};"
                     f"src:url(data:{mime};base64,{data});}}")
    return "".join(rules)


def _font_file(weight: int) -> Path:
    files = load()["font"]["files"]
    return files[min(files, key=lambda w: abs(w - weight))]


def slide_png(name: str) -> bytes:
    """One slide background as PNG bytes: colour, optional picture, then the frame (bars, logo, footer)."""
    from PIL import Image, ImageDraw, ImageFont
    b = load()
    if name not in b["slides"]:
        raise BrandError(f"a scene uses background {name!r}, but slides only has {sorted(b['slides'])}")
    s = b["slides"][name]
    im = Image.new("RGBA", (W, H), s["color"])
    if s["image"]:
        im.alpha_composite(Image.open(s["image"]).convert("RGBA").resize((W, H)))
    if s.get("frame"):
        draw = ImageDraw.Draw(im)
        for bar in b["accent_bars"]:
            x, y = int(bar.get("x", 0)), int(bar.get("y", 0))
            draw.rectangle((x, y, x + int(bar["width"]) - 1, y + int(bar["height"]) - 1), fill=bar["color"])
        logo = b["logo"]
        if logo.get("file"):
            img = Image.open(logo["file"]).convert("RGBA")
            hgt = int(logo.get("height") or img.height)
            if hgt != img.height:
                img = img.resize((round(img.width * hgt / img.height), hgt), Image.LANCZOS)
            im.alpha_composite(img, (int(logo.get("x", 0)), int(logo.get("y", 0))))
        foot = b["footer"]
        if foot.get("text"):
            font = ImageFont.truetype(str(_font_file(int(foot.get("weight", 600)))), foot.get("size", 18))
            left, top, right, _ = font.getbbox(foot["text"])
            draw.text((W / 2 - (right - left) / 2 - left, int(foot.get("y", 1054)) - top), foot["text"],
                      font=font, fill=foot["color"])
    buf = io.BytesIO()
    im.convert("RGB").save(buf, "PNG", optimize=True)
    return buf.getvalue()


def slide_data_url(name: str) -> str:
    return "data:image/png;base64," + base64.b64encode(slide_png(name)).decode()


# ---------------------------------------------------------------- command line
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=["check", "preview"])
    ap.add_argument("--slide", default="bg.png", help="which slide to draw (default bg.png)")
    ap.add_argument("--out", default=str(EP.BRAND / "_preview.png"))
    a = ap.parse_args()
    b = load()
    if a.command == "check":
        for name in b["slides"]:
            slide_png(name)
        print(f"brand OK: {len(b['colors'])} colours, font {b['font']['family']} ({sorted(b['font']['files'])}), "
              f"slides {sorted(b['slides'])}, logo {'yes' if b['logo'].get('file') else 'none'}, "
              f"footer {'yes' if b['footer'].get('text') else 'none'}")
        return
    Path(a.out).write_bytes(slide_png(a.slide))
    print(f"wrote {a.out}: the {a.slide} slide every scene sits on (title and animation are drawn on top).")


if __name__ == "__main__":
    main()
