"""Bundle web/index.template.html + vendored D3 + web-ng/public/data/story.json into dist/index.html.

The result is one self-contained file: no network requests except Google Fonts.
Run:  python etl/build_page.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
template = (ROOT / "web" / "index.template.html").read_text(encoding="utf-8")
d3 = (ROOT / "web" / "vendor" / "d3.min.js").read_text(encoding="utf-8")
data = json.loads((ROOT / "web-ng" / "public" / "data" / "story.json").read_text(encoding="utf-8"))

# '</' inside inline JSON could close the <script> tag early, so escape it.
data_js = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
for marker in ("/*__D3__*/", "/*__DATA__*/null"):
    assert template.count(marker) == 1, f"marker {marker} must appear exactly once"
html = template.replace("/*__D3__*/", d3).replace("/*__DATA__*/null", data_js)

out = ROOT / "dist" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"OK  wrote {out.relative_to(ROOT)} ({len(html) / 1024:.0f} KB)")
