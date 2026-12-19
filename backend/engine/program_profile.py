"""program_profile.py: load a program profile (profiles/<name>/profile.yaml) with the defaults filled in.

    python program_profile.py                 # list the profiles
    python program_profile.py ainp_sample     # print one profile, defaults filled in, as JSON

A profile holds everything that differs between programs: how the master sheet maps onto module-inputs.md, the
audience, the readers the module close addresses, what gets no scene, the narration rule packs, runtime limits and
the voice. Everything else (the narration style, the arc, scene design, the engine, the GL brand) is shared.
"""
import copy
import json
import sys
from pathlib import Path

import yaml

import sys as _sys; _sys.path.insert(0, str(Path(__file__).resolve().parent))
import engine_paths as EP  # noqa: E402
from tts_common import rate_problem  # noqa: E402
SKILL = EP.BACKEND
PROFILES = EP.PROFILES

DEFAULTS = {
    "name": None,
    "program": None,
    "unit": "Unit",                       # what one module is called; inputs headings use it ("## Week", "## Week name")
    "sheet": None,                        # {path, tab, header_row, key, sections: {inputs heading: sheet column}}
    "inputs": {"required": [], "deferred": []},
    "audience": "",
    "prerequisites": "",                  # what every learner has completed before this programme's units: never re-taught
    "module_close_readers": [],
    "limits": {
        "wpm": 170,
        "segment_minutes": [0, 8],          # ceilings only: no minimum length
        "content_scene_seconds": [0, 90],
        "short_scene_seconds": {"agenda": [0, 60], "summary": [0, 60], "landing": [0, 60], "list": [0, 60], "close": [0, 60]},
        "content_scenes_max": 6,
    },
    "voice": {"edge_voice": "en-US-AndrewMultilingualNeural", "edge_rate": "+0%"},
    "rule_packs": [],
    "writing_additions": None,            # file in the profile folder, read after references/writing.md
    "research_prompt": None,              # file in the profile folder for the research stage (default research-prompt.md)
    "intro_outro": False,
}
KNOWN_PACKS = {"course_label", "dev_format", "evergreen"}
# v1 keys the v2 pipeline does not read (the run folder fixes the briefs' and outputs' paths). Older profiles
# that still carry them load; the values are dropped.
RETIRED = {"research_glob", "output_folder", "seed_material"}


class ProfileError(Exception):
    pass


def names():
    return sorted(p.parent.name for p in PROFILES.glob("*/profile.yaml") if not p.parent.name.startswith("_"))


def _merge(base, over):
    out = copy.deepcopy(base)
    for k, v in (over or {}).items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = _merge(out[k], v)
        else:
            out[k] = v
    return out


def load(name):
    if not name:
        raise ProfileError(f"no profile named. Profiles: {', '.join(names()) or 'none'}")
    path = PROFILES / name / "profile.yaml"
    if not path.is_file():
        raise ProfileError(f"profile '{name}' not found ({path}). Profiles: {', '.join(names()) or 'none'}")
    try:
        raw = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    except yaml.YAMLError as e:
        raise ProfileError(f"{path}: YAML does not parse: {e}") from None
    raw = {k: v for k, v in raw.items() if k not in RETIRED}
    unknown = set(raw) - set(DEFAULTS)
    if unknown:
        raise ProfileError(f"{path}: unknown key(s) {', '.join(sorted(unknown))}")
    prof = _merge(DEFAULTS, raw)
    prof["name"] = prof["name"] or name
    bad = set(prof["rule_packs"]) - KNOWN_PACKS
    if bad:
        raise ProfileError(f"{path}: unknown rule pack(s) {', '.join(sorted(bad))}. Known: {', '.join(sorted(KNOWN_PACKS))}")
    if not prof["module_close_readers"] or len(prof["module_close_readers"]) != 3:
        raise ProfileError(f"{path}: module_close_readers needs exactly three lines")
    if rate_problem(prof["voice"]["edge_rate"]):
        raise ProfileError(f"{path}: voice.{rate_problem(prof['voice']['edge_rate'])}")
    prof["folder"] = str(path.parent)
    return prof


if __name__ == "__main__":
    if len(sys.argv) == 1:
        print("\n".join(names()))
    else:
        try:
            print(json.dumps(load(sys.argv[1]), indent=2, ensure_ascii=False))
        except ProfileError as e:
            sys.exit(f"PROFILE ERROR: {e}")
