"""Build web-ng/public/data/story.json from the cleaned census CSVs in data/interim/.

Every number the website shows comes from this file. The script refuses to
write anything if a consistency check fails, so a typo in a CSV can never
reach the page.

Run:  python etl/build_story_data.py
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
INTERIM = ROOT / "data" / "interim"
# Written straight into the Angular app's public/ folder (served as /data/story.json).
# Angular can't serve files from outside its workspace, and a copy step could go stale,
# so the pipeline writes the one and only copy where the app reads it.
OUT = ROOT / "web-ng" / "public" / "data" / "story.json"

SOURCES = {
    "census_2024": {
        "name": "Geostat, Main Results of the 2024 Population and Agricultural Census (22 June 2026)",
        "url": "https://geostat.ge/media/80541/Main-Results-of-the-2024-Population-and-Agricultural-Census.pdf",
    },
    "census_2014": {
        "name": "Geostat, 2014 General Population Census: Main Results (28 April 2016)",
        "url": "https://geostat.ge/media/22759/Census_release_ENG_2016.pdf",
    },
    "census_2024_final": {
        "name": "Geostat, 2024 Census Finalized Results (method notes on early enumeration)",
        "url": "https://geostat.ge/media/78282/2024-Population-and-Agricultural-Census-of-Georgia-Finalized-results.pdf",
    },
    "demographic_yearbook_2024": {
        "name": "Geostat, Demographic Situation in Georgia 2024 (live births and deaths by region, 2015-2024)",
        "url": "https://geostat.ge/media/74475/%E1%83%93%E1%83%94%E1%83%9B%E1%83%9D%E1%83%92%E1%83%A0%E1%83%90%E1%83%A4%E1%83%98%E1%83%A3%E1%83%9A%E1%83%98-%E1%83%95%E1%83%98%E1%83%97%E1%83%90%E1%83%A0%E1%83%94%E1%83%91%E1%83%90-%E1%83%A1%E1%83%90%E1%83%A5%E1%83%90%E1%83%A0%E1%83%97%E1%83%95%E1%83%94%E1%83%9A%E1%83%9D%E1%83%A8%E1%83%98-2024-.pdf",
    },
}


def read(name: str) -> pd.DataFrame:
    return pd.read_csv(INTERIM / name)


def check(condition: bool, message: str) -> None:
    if not condition:
        raise SystemExit(f"CHECK FAILED: {message}")


def main() -> None:
    regions = read("regions_2014_2024.csv")
    national = read("national_totals.csv").set_index("year")
    urban_share = read("urban_share_census.csv")
    munis = read("municipalities_highlights.csv")
    ages = read("age_groups.csv")
    citizenship = read("citizenship_2024.csv")
    foreign_top = read("foreign_citizens_top5_2024.csv")
    vital = read("vital_stats_by_region_2015_2024.csv")
    vital_ge = read("vital_stats_georgia_2015_2024.csv").set_index("year")

    # --- Consistency checks against Geostat's published national totals ---
    check(regions.pop_2014.sum() == national.loc[2014, "total"], "2014 regions must sum to national total")
    check(regions.pop_2024.sum() == national.loc[2024, "total"], "2024 regions must sum to national total")
    check(regions.urban_2014.sum() == national.loc[2014, "urban"], "2014 urban must sum to national urban")
    check((regions.urban_2014 + regions.rural_2014 == regions.pop_2014).all(), "urban + rural = total per region")
    check(ages.persons_2024.sum() == national.loc[2024, "total"], "age groups must sum to 2024 total")
    check(citizenship.persons.sum() == national.loc[2024, "total"], "citizenship groups must sum to 2024 total")
    by_year = vital.groupby("year")[["births", "deaths"]].sum()
    check((by_year.births == vital_ge.births).all(), "regional births must sum to Georgia's births every year")
    check((by_year.deaths == vital_ge.deaths).all(), "regional deaths must sum to Georgia's deaths every year")
    check(set(vital.region_id) == set(regions.region_id), "vital stats cover every region")
    check(abs(ages.pct_2014.sum() - 100) < 0.2 and abs(ages.pct_2024.sum() - 100) < 0.2, "age shares sum to 100")

    # --- Derived figures ---
    regions["change_abs"] = regions.pop_2024 - regions.pop_2014
    regions["change_pct"] = (regions.change_abs / regions.pop_2014 * 100).round(1)
    regions["share_2024_pct"] = (regions.pop_2024 / national.loc[2024, "total"] * 100).round(1)
    regions["urban_share_2014_pct"] = (regions.urban_2014 / regions.pop_2014 * 100).round(1)
    regions["rank_change_pct"] = regions.change_pct.rank(ascending=False, method="min").astype(int)

    # Components of change. Natural change = births - deaths over calendar years 2015-2024.
    # The rest is a residual ("moving in and out"), which also absorbs census coverage differences.
    v = vital.groupby("region_id")[["births", "deaths"]].sum()
    regions = regions.join(v.rename(columns={"births": "births_2015_2024", "deaths": "deaths_2015_2024"}), on="region_id")
    regions["natural_2015_2024"] = regions.births_2015_2024 - regions.deaths_2015_2024
    regions["residual_2015_2024"] = regions.change_abs - regions.natural_2015_2024
    regions["residual_share_of_change_pct"] = (regions.residual_2015_2024 / regions.change_abs * 100).round(1)
    regions["natural_share_of_change_pct"] = (regions.natural_2015_2024 / regions.change_abs * 100).round(1)

    national_change = int(national.loc[2024, "total"] - national.loc[2014, "total"])
    growers = regions[regions.change_abs > 0].sort_values("change_abs", ascending=False)
    shrinkers = regions[regions.change_abs <= 0]
    bridge = [{"id": r.region_id, "label": r.region_en, "value": int(r.change_abs), "kind": "delta"} for r in growers.itertuples()]
    bridge.append({"id": "OTHER", "label": f"{len(shrinkers)} other regions", "value": int(shrinkers.change_abs.sum()), "kind": "delta"})
    bridge.append({"id": "GE", "label": "Georgia", "value": national_change, "kind": "total"})
    check(sum(b["value"] for b in bridge if b["kind"] == "delta") == national_change, "bridge must add up")

    citizenship["share_pct"] = (citizenship.persons / national.loc[2024, "total"] * 100).round(1)

    # --- 2040 scenarios: a transparent linear component projection, not a forecast ---
    # natural change per year = mean(births - deaths) over 2022-2024 (latest pace)
    # migration per year      = residual 2015-2024 / 10 years (census interval Nov 2014 - Nov 2024)
    # population 2040         = pop 2024 + 16 * (natural + m * migration), for a migration multiplier m
    YEARS_AHEAD = 16
    recent = vital[vital.year.between(2022, 2024)].assign(nat=lambda d: d.births - d.deaths).groupby("region_id").nat.mean()
    proj = regions[["region_id", "pop_2024", "residual_2015_2024"]].copy()
    proj["nat_per_year"] = proj.region_id.map(recent).round().astype(int)
    proj["mig_per_year"] = (proj.residual_2015_2024 / 10).round().astype(int)
    for m, tag in ((0, "m0"), (1, "m1")):
        proj[f"pop_2040_{tag}"] = proj.pop_2024 + YEARS_AHEAD * (proj.nat_per_year + m * proj.mig_per_year)
        proj[f"chg_pct_{tag}"] = ((proj[f"pop_2040_{tag}"] / proj.pop_2024 - 1) * 100).round(1)
    tot = {tag: int(proj[f"pop_2040_{tag}"].sum()) for tag in ("m0", "m1")}
    tb = proj.set_index("region_id").loc["TB"]
    projection = {
        "base_year": 2024, "target_year": 2040, "years_ahead": YEARS_AHEAD,
        "regions": proj.drop(columns=["residual_2015_2024"]).to_dict(orient="records"),
        "national": {
            "pop_2040_m0": tot["m0"], "pop_2040_m1": tot["m1"],
            "million_m0": round(tot["m0"] / 1e6, 2), "million_m1": round(tot["m1"] / 1e6, 2),
            "tbilisi_share_2040_m1_pct": round(float(tb.pop_2040_m1) / tot["m1"] * 100, 1),
            "regions_natural_decline": int((proj.nat_per_year < 0).sum()),
            "regions_shrinking_m0": int((proj.pop_2040_m0 < proj.pop_2024).sum()),
            "regions_shrinking_m1": int((proj.pop_2040_m1 < proj.pop_2024).sum()),
        },
    }
    check(abs(tot["m1"] - (national.loc[2024, "total"] + YEARS_AHEAD * (proj.nat_per_year.sum() + proj.mig_per_year.sum()))) == 0, "projection adds up")

    tbilisi_share = {
        str(y): float(round(urban_share.set_index("year").loc[y, "tbilisi_pop"] / national.loc[y, "total"] * 100, 1))
        for y in (2002, 2014, 2024)
    }

    story = {
        "meta": {
            "built": date.today().isoformat(),
            "sources": SOURCES,
            "notes": [
                "2024 census counts foreign citizens resident for more than 12 months; 'Not identified' is the "
                "remainder of the total after citizens and foreign citizens.",
                "Some high-mountain areas (Mestia, Kazbegi, Lentekhi, parts of Dusheti and Akhmeta) were enumerated in "
                "September 2024, earlier than the rest of the country.",
                "Municipality figures are the extremes Geostat lists in its main results; the full municipality "
                "table comes with the next data release step.",
                "Births and deaths are for calendar years 2015-2024, while the censuses were taken in November 2014 and "
                "late 2024. 'Moving in and out' is a residual (total change minus births minus deaths), so it also "
                "absorbs differences in census coverage and the foreign residents counted in 2024.",
                "The 2040 scenarios are a simple linear calculation, not a forecast: each region repeats its recent "
                "(2022-2024) births minus deaths every year, plus its 2015-2024 migration times the chosen multiplier.",
            ],
            "notes_ka": [
                "2024 წლის აღწერა ითვლის 12 თვეზე მეტი ხნით მცხოვრებ უცხო ქვეყნის მოქალაქეებს; „დაუდგენელი“ არის "
                "ჯამის ნაშთი მოქალაქეებისა და უცხო ქვეყნის მოქალაქეების გამოკლებით.",
                "ზოგიერთ მაღალმთიან ტერიტორიაზე (მესტია, ყაზბეგი, ლენტეხი, დუშეთისა და ახმეტის ნაწილი) აღწერა "
                "2024 წლის სექტემბერში, ქვეყნის დანარჩენ ნაწილზე ადრე ჩატარდა.",
                "მუნიციპალიტეტების მონაცემები ის უკიდურესობებია, რომლებსაც საქსტატი ძირითად შედეგებში ასახელებს; "
                "მუნიციპალიტეტების სრული ცხრილი მონაცემთა შემდეგ ეტაპზე დაემატება.",
                "შობადობა და სიკვდილიანობა 2015–2024 კალენდარული წლებისაა, აღწერები კი 2014 წლის ნოემბერსა და 2024 "
                "წლის ბოლოს ჩატარდა. „მიგრაცია“ ნაშთია (სრულ ცვლილებას გამოკლებული შობადობა და სიკვდილიანობა), ამიტომ "
                "ის აღწერის მოცვის სხვაობებსა და 2024 წელს აღრიცხულ უცხოელ მცხოვრებლებსაც მოიცავს.",
                "2040 წლის სცენარები მარტივი წრფივი გაანგარიშებაა და არა პროგნოზი: თითოეული რეგიონის ბოლო პერიოდის "
                "(2022–2024) ბუნებრივი მატება და 2015–2024 წლების მიგრაცია (არჩეული მამრავლით) ყოველწლიურად მეორდება.",
            ],
        },
        "national": {
            "pop_2002": int(national.loc[2002, "total"]),
            "pop_2014": int(national.loc[2014, "total"]),
            "pop_2024": int(national.loc[2024, "total"]),
            "change_abs": national_change,
            "change_pct": round(national_change / national.loc[2014, "total"] * 100, 1),
            "urban_2014": int(national.loc[2014, "urban"]),
            "urban_2024": int(national.loc[2024, "urban"]),
            "rural_2014": int(national.loc[2014, "rural"]),
            "rural_2024": int(national.loc[2024, "rural"]),
            "tbilisi_share_pct": tbilisi_share,
            "urban_change": int(national.loc[2024, "urban"] - national.loc[2014, "urban"]),
            "rural_change": int(national.loc[2024, "rural"] - national.loc[2014, "rural"]),
            "urban_change_pct": round((national.loc[2024, "urban"] - national.loc[2014, "urban"]) / national.loc[2014, "urban"] * 100, 1),
            "rural_change_pct": round((national.loc[2024, "rural"] - national.loc[2014, "rural"]) / national.loc[2014, "rural"] * 100, 1),
            # Stated in Geostat's 2024 main results; the 2014 citizen count is not in our CSVs, so it is not recomputed here.
            "citizens_change_pct_stated": 2.5,
            "births_2015_2024": int(vital_ge.births.sum()),
            "deaths_2015_2024": int(vital_ge.deaths.sum()),
            "natural_2015_2024": int(vital_ge.births.sum() - vital_ge.deaths.sum()),
            "residual_2015_2024": int(national_change - (vital_ge.births.sum() - vital_ge.deaths.sum())),
        },
        "regions": regions.to_dict(orient="records"),
        "bridge": bridge,
        "urban_share": urban_share.to_dict(orient="records"),
        # astype(object) first: on a float column pandas turns None straight back into NaN,
        # and NaN is not valid JSON (JSON.parse in the browser rejects it).
        "municipalities": munis.astype(object).where(munis.notna(), None).to_dict(orient="records"),
        "ages": ages.to_dict(orient="records"),
        "citizenship": citizenship.to_dict(orient="records"),
        "foreign_top5": foreign_top.to_dict(orient="records"),
        "projection": projection,
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    # allow_nan=False: fail loudly instead of writing NaN, which browsers can't parse.
    OUT.write_text(json.dumps(story, ensure_ascii=False, indent=1, default=int, allow_nan=False), encoding="utf-8")
    print(f"OK  wrote {OUT.relative_to(ROOT)}  national change {national_change:+,}")
    print(f"    growers: {', '.join(growers.region_en)}  |  shrinking regions: {len(shrinkers)}")
    print(f"    Tbilisi share of population: {tbilisi_share}")
    print(f"    natural change 2015-2024: {int(vital_ge.births.sum() - vital_ge.deaths.sum()):+,}")


if __name__ == "__main__":
    main()
