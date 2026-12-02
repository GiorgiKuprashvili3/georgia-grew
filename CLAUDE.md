# Instructions for AI coding agents working on this repo

You are my senior pair-programmer. I am Giorgi, a frontend developer (Angular, React) moving into data analytics. This project must prove both skills, so I need to understand and be able to explain every line: explain non-obvious decisions in short comments and in your replies.

## What this is
A scrollytelling data story, "Georgia Grew. Most of Georgia Didn't.", on the 2014 and 2024 Georgian censuses. Read README.md first.

## Current state
- Front end: Angular 22 app in `web-ng/` (standalone components, signals, zoneless, D3 inside chart components). Deployed by `.github/workflows/deploy.yml`.
- Frozen reference: the original prototype `web/index.template.html` (+ `etl/build_page.py` → `dist/index.html`). Not deployed, text not checked; delete once the port is accepted.
- Bilingual EN/KA: all copy lives in `web-ng/src/content/en.json` and `ka.json` (`steps.json` maps scroll steps to chart scenes). `check_story_text.py` checks the numbers and that both languages have the same keys.
- Data: `data/interim/*.csv` (transcribed from Geostat PDFs) → `etl/build_story_data.py` → `web-ng/public/data/story.json` (the only copy; Angular fetches it).
- SQL Server model in `sql/` (written, not yet run: run `tests/test_totals.sql` first and fix anything that fails).

## Data rules (critical)
- Never invent, estimate or hard-code a statistic. Every number in the UI comes from `story.json`, which comes from CSVs, which come from Geostat files.
- `python etl/check_story_text.py` must pass after any change to story text.
- If a needed Geostat table is missing, stop and tell me exactly which one to download. Don't fake it.
- Keep these caveats visible: foreign residents are counted in 2024; early enumeration of mountain areas; 2014↔2024 boundary changes (crosswalk).

## Next phases (one at a time: plan first, wait for my OK, then build)
1. **Raw data:** an extract script that reads Geostat Excel/PC-Axis files from `data/raw/` and writes the CSVs in `data/interim/`. The output must match the current CSVs exactly.
2. **Municipalities:** full municipal table for 2014 and 2024 (2024: https://geostat.ge/media/78288/01-population-by-self-governed-units-settlement-type-and-sex.xlsx — download into data/raw/), crosswalk (show me every unmatched unit with a proposed mapping), ADM2 TopoJSON from geoBoundaries simplified to under 200 KB, municipal choropleth chapter.
3. ~~Natural change vs migration~~ done (chapter "Left, or never born?"). ~~2040 scenarios~~ done (chapter + "Choose a future" slider); could later be replaced by the cohort model from the Demographic Crossroads project.
4. ~~Angular port~~ done (`web-ng/`). Parity with the prototype was verified by an automated text + SVG-geometry + screenshot comparison.
5. **Launch:** Georgian edition and Pages workflow are done; remaining: native-speaker review of the Georgian text, Lighthouse 95+ on mobile. README GIF and launch texts (docs/launch-kit.md) are done.

At the end of each phase: run all checks, list what changed, what I should review, and three interview questions about this phase with short answers.
