# Brand: how every video looks

Everything about the look of the videos is in this folder. Change it here and nowhere else.

| File | What it is |
|---|---|
| `brand.yaml` | Colours, font, title and tagline style, logo position, footer text, accent bars, slide backgrounds |
| `logo.png` | The logo drawn top right on every teaching scene (transparent background) |
| `fonts/` | The font files (Montserrat, SIL Open Font License: `fonts/LICENSE-OFL.txt`) |

## Common changes

**Change a colour.** Edit its hex value under `colors:` in `brand.yaml`. The names (`navy`, `blue`, `ink`, ...) stay
the same, because the animations refer to them by name (`h.C.navy`); only the values change. The title, tagline,
footer and accent bars name a colour (`color: navy`) or give a hex value directly.

**Change the logo.** Replace `logo.png` (a PNG with a transparent background), then set `logo.x`, `logo.y` and
`logo.height` so it sits top right. Keep it above y = 160 and to the right of x = 1600: the title and the animations
use the rest of the slide. No logo: set `file: ""`.

**Change the footer.** Edit `footer.text`. No footer: `text: ""`.

**Change the font.** Put the font files in `fonts/` (.woff2, .ttf or .otf; one per weight: 500, 600, 700), then set
`font.family` and `font.files`. Long titles: check that a 38-character title still fits on one line.

**Use a designed background.** Save a 1920 x 1080 picture here and set `slides.bg.png.image` to its file name. The
accent bars, logo and footer are still drawn on top (`frame: true`); set `frame: false` if the picture already has them.

## Check the result

```
py -3 backend/engine/brand.py check      # validates brand.yaml and every file it names
py -3 backend/engine/brand.py preview    # writes backend/brand/_preview.png: the slide every scene sits on
```

Then rebuild a video (`py -3 backend/engine/build_scenes.py <segment folder>`) and watch it. Videos built before a
change keep the old look until they are rebuilt: the brand is baked into each video file, so the file works offline.

## What reads this

- `backend/engine/brand.py` reads `brand.yaml`, draws the slide backgrounds and embeds the font.
- `backend/engine/build_preview.py` puts all of it into each video page (`window.__BRAND__`).
- `backend/player/lib.js` (animation colours `h.C`, label font), `player.css` (title and tagline) and `player.js`
  (the exported MP4 frames) read it from there.
- The studio (`frontend/studio/`) takes the same colours from `GET /api/brand`.
