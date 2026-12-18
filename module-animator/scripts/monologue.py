#!/usr/bin/env python3
"""
monologue.py: print a segment's narration as one continuous talk, for the read-aloud pass.

    python monologue.py module5/animated-video/segment2            # or the path to segment2.yaml
    python monologue.py module5/animated-video/segment2 --joins    # only the last and first sentence of each join

The narration is written scene by scene but heard as one talk (references/narration-style.md, "One talk, cut into
scenes"). Read this aloud from start to finish. Fix every join that sounds like a new paragraph of a report, a caption or
a list; the same word three times running; the same idea closing one scene and opening the next; two scenes opening on
the same word; any sentence nobody would say to a class. A scene boundary is marked with a rule so you can find it;
it is not spoken.
"""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_scenes as B  # noqa: E402

SENT = re.compile(r"[^.!?]+[.!?]+[\"\u201d')]*")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("segment")
    ap.add_argument("--joins", action="store_true", help="print only the sentence ending each scene and the one opening the next")
    a = ap.parse_args()
    spec, _ = B.load_spec(a.segment)
    spec = B.validate(spec)
    wpm = spec["_profile"]["limits"]["wpm"]
    slides = spec["slides"]
    words = 0
    if a.joins:
        for i in range(len(slides) - 1):
            last = (SENT.findall(slides[i]["narration"].strip()) or [slides[i]["narration"]])[-1].strip()
            first = (SENT.findall(slides[i + 1]["narration"].strip()) or [slides[i + 1]["narration"]])[0].strip()
            print(f"scene {i + 1} ends:    {last}\nscene {i + 2} begins:  {first}\n")
        return
    for i, s in enumerate(slides, 1):
        n = len(s["narration"].split())
        words += n
        print(f"--- scene {i} ({s['layout']}, {n} words) ---")
        print(s["narration"].strip() + "\n")
    print(f"{words} words, about {words / wpm:.1f} minutes at {wpm} words a minute.")


if __name__ == "__main__":
    main()
