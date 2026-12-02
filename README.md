# Georgia Grew. Most of Georgia Didn't.

A scrollytelling data story on Georgia's 2014 and 2024 censuses.
Between the two censuses the country gained **215,777** people (+5.8%), but **Tbilisi alone added 222,768**, and **8 of 11 regional units shrank**.

**Live:** https://giorgikuprashvili3.github.io/georgia-grew/ · English and Georgian (`#ka`)

![Scrolling through the story](docs/preview.gif)

## Findings

| Finding | Number |
| --- | --- |
| Tbilisi grew more than the whole country | +222,768 vs +215,777 |
| Only three regional units grew: Tbilisi, Adjara, Kvemo Kartli | the other 8 lost 93,611 together |
| Adjara holds both extremes | Batumi +54.2%, Khulo −29.9% |
| Rural settlements shrank as the country grew | −117,044 (−7.4%) |
| One in three residents now lives in Tbilisi | 33.9% (29.9% in 2014) |
| Georgia's whole gain came from movement: deaths outnumbered births 2015–2024 | natural change −4,158 |
| Tbilisi's growth is 90% people moving in; Imereti's loss is 89% deaths exceeding births | +201,210 / −20,616 |
| Working-age share fell | 67.1% → 62.8% |
| If the last decade repeats, Tbilisi holds almost 4 in 10 residents by 2040 | 39.7% (scenario, not a forecast) |

## How it works

```
data/interim/*.csv ──► etl/build_story_data.py ──► web-ng/public/data/story.json ──► Angular app (web-ng/) ──► GitHub Pages
   (Geostat tables)      (checks + derived figures)        ▲                            (fetches story.json)
                                                           │
web-ng/src/content/{en,ka}.json ──► etl/check_story_text.py (every number in the text must be in story.json)
                         sql/  ── same model in SQL Server for analysis and tests
```

- **SQL at build time, static files at runtime.** No backend, so it's free to host and fast to load.
- **Every number is checked.** `build_story_data.py` stops if regions don't add up to Geostat's national totals, and `check_story_text.py` fails if the story text contains a number that isn't in the data file.
- **Bilingual:** English and Georgian (toggle, or open the link with `#ka`), with Georgian number formatting.
- **Front end:** Angular 22 (standalone components, signals, zoneless) + D3 v7: one sticky chart that transitions per scroll step, a data-table toggle on every chart, reduced-motion support, light and dark themes, mobile layout. See `web-ng/README.md`.
- **Prototype:** the original vanilla-JS page (`web/index.template.html`, bundled by `etl/build_page.py` into `dist/index.html`) is kept as a frozen reference. It is no longer deployed, and its text is no longer checked.

## Rebuild in one command

```bash
pip install pandas
python etl/build_story_data.py && python etl/check_story_text.py
cd web-ng && npm ci && npm start    # http://localhost:4200
```

SQL Server (optional, for the analysis layer): run `sql/01_schema.sql` → `02_load.sql` (set `@root`) → `03_crosswalk.sql` → `04_views.sql` → `tests/test_totals.sql`.

## Data and caveats

- The CSVs in `data/interim/` were transcribed from Geostat's published census reports ([2024 main results](https://geostat.ge/media/80541/Main-Results-of-the-2024-Population-and-Agricultural-Census.pdf), [2014 main results](https://geostat.ge/media/22759/Census_release_ENG_2016.pdf)) and verified by the totals checks. **Next step:** replace them with Geostat's Excel/PC-Axis downloads in `data/raw/` plus an extract script.
- The 2024 census includes foreign citizens resident over 12 months (133,857). Georgian citizens grew 2.5%, not 5.8%.
- Some high-mountain areas (incl. Kazbegi, Lentekhi) were enumerated in September 2024, earlier than the rest.
- Births and deaths are calendar years 2015–2024; the census interval is Nov 2014 – late 2024. "Moving in and out" is a residual, so it also absorbs census coverage differences and the foreign residents counted in 2024.
- Municipality figures are the extremes Geostat highlights. The full municipal table and the 2014↔2024 crosswalk (`sql/03_crosswalk.sql`) come next.
- The SQL files are written for SQL Server but haven't been run yet: run `tests/test_totals.sql` first.

## Roadmap

- [ ] Raw Geostat downloads + extract script (replace transcribed CSVs). Municipal table: https://geostat.ge/media/78288/01-population-by-self-governed-units-settlement-type-and-sex.xlsx
- [ ] Full municipality table, crosswalk, real ADM2 map
- [x] Natural change vs migration by region (Geostat vital statistics 2015–2024)
- [x] Georgian edition
- [x] GitHub Actions deploy to Pages (`.github/workflows/deploy.yml`)
- [ ] Settlement-level "villages" chapter when the 2024 tables are released
- [x] 2040 scenarios with a migration slider (simple linear component model)
- [x] Port to Angular (standalone components + signals)
- [ ] Lighthouse CI

Built by Giorgi Kuprashvili.
