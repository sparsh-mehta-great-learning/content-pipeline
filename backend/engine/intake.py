#!/usr/bin/env python3
"""
intake.py: the one input every run starts from, {unit}/module-inputs.md.

    python intake.py sheet --profile ainp_sample --unit 5 --out module5/module-inputs.md [--root .] [--force]
        Write module-inputs.md from the unit's row in the program's master sheet (profile `sheet`).
    python intake.py check --profile ainp_sample module5/module-inputs.md
        Check a module-inputs.md (written from the sheet or by hand) and print what planning reads, as JSON.
        Exit 1 when a required section is missing or empty.

The profile maps each section heading of module-inputs.md to one sheet column, so any program whose sheet has a row
per unit works without code. A program with no sheet writes module-inputs.md by hand from
knowledge/templates/module-inputs-template.md; `check` reads both the same way. Needs openpyxl for `sheet`.
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from program_profile import ProfileError, load  # noqa: E402


def cell_text(v):
    if v is None:
        return ""
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v).strip()


def norm(h):
    return " ".join(str(h or "").split()).casefold()


def read_row(prof, root, unit):
    try:
        import openpyxl
    except ImportError:
        sys.exit("openpyxl is needed to read the master sheet: pip install openpyxl")
    sh = prof["sheet"]
    if not sh:
        sys.exit(f"profile '{prof['name']}' has no master sheet: write module-inputs.md by hand from "
                 f"backend/knowledge/templates/module-inputs-template.md")
    path = (Path(root) / sh["path"]).resolve()
    if not path.is_file():
        sys.exit(f"master sheet not found: {path}")
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    try:                                   # read-only workbooks hold the file open until closed (Windows locks it)
        if sh.get("tab") and sh["tab"] not in wb.sheetnames:
            sys.exit(f"tab '{sh['tab']}' not found in {path.name}. Tabs: {', '.join(wb.sheetnames)}")
        ws = wb[sh["tab"]] if sh.get("tab") else wb.worksheets[0]
        rows = list(ws.iter_rows(values_only=True))
    finally:
        wb.close()
    hdr_i = int(sh.get("header_row", 1)) - 1
    if not 0 <= hdr_i < len(rows):
        sys.exit(f"header_row {hdr_i + 1} is outside '{ws.title}', which has {len(rows)} rows")
    header = [norm(h) for h in rows[hdr_i]]

    def col(name):
        try:
            return header.index(norm(name))
        except ValueError:
            sys.exit(f"column '{name}' not found in row {hdr_i + 1} of '{ws.title}'. Columns: "
                     f"{', '.join(cell_text(h) for h in rows[hdr_i] if h)}")

    key = col(sh["key"])
    cols = {sec: col(c) for sec, c in sh["sections"].items()}
    for r in rows[hdr_i + 1:]:
        if key < len(r) and cell_text(r[key]) == str(unit).strip():
            return {sec: cell_text(r[i]) if i < len(r) else "" for sec, i in cols.items()}, path
    found = [cell_text(r[key]) for r in rows[hdr_i + 1:] if key < len(r) and cell_text(r[key])]
    sys.exit(f"no row with {sh['key']} = {unit}. Found: {', '.join(found)}")


def write_inputs(prof, values, sheet_path, out):
    unit, name_key = prof["unit"], f"{prof['unit']} name"
    title = f"{values.get(unit, '')}, {values.get(name_key, '')}".strip(", ")
    L = [f"# Module inputs: {unit} {title}", "",
         f"Profile: {prof['name']}. Written by intake.py from `{sheet_path.name}`; edit by hand if the sheet is wrong, "
         f"and the plan follows this file, never the sheet.", ""]
    for sec, text in values.items():
        if sec == "Tools":
            text = ", ".join(t.strip() for t in re.split(r"[\n,]+", text) if t.strip())
        L += [f"## {sec}", "", text or "none", ""]
    out.write_text("\n".join(L), encoding="utf-8")


def parse(path):
    secs, cur = {}, None
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        m = re.match(r"^##\s+(.+?)\s*$", line)
        if m:
            cur = m.group(1)
            secs[cur] = []
        elif cur is not None:
            secs[cur].append(line)
    return {k: "\n".join(v).strip() for k, v in secs.items()}


def numbered(text, pat=r"^\s*(\d+(?:\.\d+)?)\s*[-.)]\s+(.+)$"):
    return [m.group(2).strip() for m in (re.match(pat, l) for l in text.splitlines()) if m]


def check(prof, path):
    secs = parse(path)
    found = {norm(k): k for k in secs}
    errors, info = [], {"profile": prof["name"], "file": str(path)}
    for req in prof["inputs"]["required"]:
        k = found.get(norm(req))
        if not k or not secs[k] or secs[k].lower() == "none" or "{" in secs[k]:
            errors.append(f"section '## {req}' is missing, empty or still holds template braces")
    get = lambda s: secs.get(found.get(norm(s), ""), "")  # noqa: E731
    info["unit"] = get(prof["unit"])
    info["name"] = get(f"{prof['unit']} name")
    info["learning_outcomes"] = numbered(get("Learning outcomes"))
    info["topics"] = numbered(get("Conceptual topics"))
    if get("Conceptual topics") and not info["topics"]:
        errors.append("no numbered topics found under '## Conceptual topics' (write them as '1 - Topic: subtopic; subtopic')")
    if get("Learning outcomes") and not info["learning_outcomes"]:
        errors.append("no numbered outcomes found under '## Learning outcomes' (write them as '1 - outcome')")
    info["tools"] = [t.strip() for t in re.split(r"[\n,]+", get("Tools")) if t.strip() and t.strip().lower() != "none"]
    info["deferred"] = {}
    for d in prof["inputs"]["deferred"]:
        titles = numbered(get(d), r"^\s*(\d+)\.\s+(.+)$")
        info["deferred"][d] = titles
    return errors, info


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("sheet")
    s.add_argument("--profile", required=True)
    s.add_argument("--unit", required=True)
    s.add_argument("--out", required=True)
    s.add_argument("--root", default=".")
    s.add_argument("--force", action="store_true")
    c = sub.add_parser("check")
    c.add_argument("--profile", required=True)
    c.add_argument("file")
    a = ap.parse_args()
    try:
        prof = load(a.profile)
    except ProfileError as e:
        sys.exit(f"PROFILE ERROR: {e}")
    if a.cmd == "sheet":
        out = Path(a.out)
        if out.exists() and not a.force:
            sys.exit(f"{out} exists; it is the source of truth once written. Pass --force to overwrite it from the sheet")
        values, sheet_path = read_row(prof, a.root, a.unit)
        out.parent.mkdir(parents=True, exist_ok=True)
        write_inputs(prof, values, sheet_path, out)
        print(f"wrote {out} from {sheet_path.name}, {prof['sheet']['key']} = {a.unit}")
        a.file = out
    errors, info = check(prof, Path(a.file))
    print(json.dumps({"errors": errors, **info}, indent=2, ensure_ascii=False))
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
