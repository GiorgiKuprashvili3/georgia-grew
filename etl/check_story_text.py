"""Every number written in the story text (English and Georgian) must exist in story.json.

The page copy lives in web-ng/src/content/{en,ka}.json (the Angular app imports the same files).
Checks:
  1. every number in the page copy ("html" block) of both languages is in story.json;
  2. English and Georgian have exactly the same keys (no missing or extra strings anywhere);
  3. every scroll step in steps.json has text in both languages.

Small counts (under 100, e.g. "8 other regions", "12 months", "90%") and years are allowed.
Run after build_story_data.py:  python etl/check_story_text.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "web-ng" / "src" / "content"
data = json.loads((ROOT / "web-ng" / "public" / "data" / "story.json").read_text(encoding="utf-8"))
copy = {lang: json.loads((CONTENT / f"{lang}.json").read_text(encoding="utf-8")) for lang in ("en", "ka")}
steps = json.loads((CONTENT / "steps.json").read_text(encoding="utf-8"))

known = set()


def walk(v):
    if isinstance(v, bool) or v is None:
        return
    if isinstance(v, (int, float)):
        known.add(round(abs(v), 1))
    elif isinstance(v, dict):
        for x in v.values():
            walk(x)
    elif isinstance(v, list):
        for x in v:
            walk(x)


walk(data)


def strip(t: str) -> str:
    return re.sub(r"<[^>]+>", " ", t)


def check(text: str, lang: str) -> list[str]:
    if lang == "ka":
        # Georgian style: "3 929 581" and "5,8"
        text = re.sub(r"(?<=\d)[  ](?=\d{3}\b)", "", text)
        text = re.sub(r"(?<=\d),(?=\d)", ".", text)
    else:
        text = re.sub(r"(?<=\d),(?=\d{3}\b)", "", text)
    bad = []
    for tok in re.findall(r"\d+(?:\.\d+)?", text):
        v = float(tok)
        if (v < 100 and v == int(v)) or (1890 <= v <= 2050 and v == int(v)):
            continue
        if round(v, 1) not in known:
            bad.append(tok)
    return bad


def keys(obj, prefix=""):
    """All key paths in a nested dict, e.g. {'html.b0', 'ui.since', 'names.short.TB'}."""
    out = set()
    for k, v in obj.items():
        path = f"{prefix}{k}"
        out |= keys(v, path + ".") if isinstance(v, dict) else {path}
    return out


problems = {lang: check(strip(" ".join(c["html"].values())), lang) for lang, c in copy.items()}
if any(problems.values()):
    raise SystemExit(f"NUMBERS NOT IN DATA: {problems}")

en_keys, ka_keys = keys(copy["en"]), keys(copy["ka"])
if en_keys != ka_keys:
    raise SystemExit(f"EN/KA KEYS DIFFER  missing in ka: {sorted(en_keys - ka_keys)}  missing in en: {sorted(ka_keys - en_keys)}")
if len(copy["en"]["ui"]["pr"]) != len(copy["ka"]["ui"]["pr"]):
    raise SystemExit("EN/KA slider preset labels differ in length")

missing = [s["key"] for s in steps if s["key"] not in copy["en"]["html"] or s["key"] not in copy["ka"]["html"]]
if missing:
    raise SystemExit(f"STEPS WITHOUT TEXT: {missing}")

print(f"OK  every number in the English and Georgian story text is backed by story.json "
      f"({len(steps)} steps, {len(en_keys)} strings in each language)")
