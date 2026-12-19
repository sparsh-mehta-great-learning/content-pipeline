# Regression

`fixtures/measuring-ai-pilots/` is a one-segment module built and checked with v1: inputs, research brief, plans, and
the segment's sources (`segment1.yaml`, `scenes/scenes.js`, `intro_outro/`). Nothing generated is stored.

Rebuild it and run the checks (the first build calls the Edge voice service; later builds use the cache in `_build/`):

```
xcopy /E /I tests\regression\fixtures\measuring-ai-pilots\animated-video\segment1 backend\runs\_regression\segment1
python backend/engine/build_scenes.py backend/runs/_regression/segment1
python backend/engine/check_animate.py backend/runs/_regression/segment1
python backend/engine/verify.py check backend/runs/_regression/segment1/Segment1_video.html backend/runs/_regression/segment1/scenes/script.json
```

Expected: no errors from `check_animate.py`; `verify.py` prints "no overlaps, nothing outside GL.AREA, no scene errors".
A script that does this in one command comes with phase 2.
