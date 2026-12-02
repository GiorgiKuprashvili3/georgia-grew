/* One view per story chapter. etl/export_from_sql.py (or SSMS → Save results as CSV)
   reads these; the Python pipeline produces the same numbers from the CSVs. */
USE GeorgiaGrew;
GO

/* Chapter 1–2: change by region */
CREATE OR ALTER VIEW story.v_region_change AS
SELECT r.region_id, r.region_en, r.tile_col, r.tile_row,
       p14.total AS pop_2014, p24.total AS pop_2024,
       p24.total - p14.total AS change_abs,
       CAST(ROUND(100.0 * (p24.total - p14.total) / p14.total, 1) AS DECIMAL(5,1)) AS change_pct,
       CAST(ROUND(100.0 * p24.total / SUM(p24.total) OVER (), 1) AS DECIMAL(4,1)) AS share_2024_pct,
       CAST(ROUND(100.0 * p14.urban / p14.total, 1) AS DECIMAL(4,1)) AS urban_share_2014_pct,
       RANK() OVER (ORDER BY 1.0 * (p24.total - p14.total) / p14.total DESC) AS rank_change_pct
FROM core.dim_region r
JOIN core.fact_population p14 ON p14.region_id = r.region_id AND p14.census_year = 2014
JOIN core.fact_population p24 ON p24.region_id = r.region_id AND p24.census_year = 2024;
GO

/* Chapter 1: the bridge — growing regions individually, shrinking ones pooled */
CREATE OR ALTER VIEW story.v_bridge AS
WITH c AS (SELECT region_en, change_abs FROM story.v_region_change)
SELECT region_en AS label, change_abs AS value, 'delta' AS kind, 1 AS sort_group, -change_abs AS sort_key
FROM c WHERE change_abs > 0
UNION ALL
SELECT CONCAT(COUNT(*), ' other regions'), SUM(change_abs), 'delta', 2, 0 FROM c WHERE change_abs <= 0
UNION ALL
SELECT 'Georgia', SUM(change_abs), 'total', 3, 0 FROM c;
GO

/* Chapter 4: urban vs rural */
CREATE OR ALTER VIEW story.v_urban_rural AS
SELECT n14.urban AS urban_2014, n24.urban AS urban_2024, n14.rural AS rural_2014, n24.rural AS rural_2024,
       n24.urban - n14.urban AS urban_change, n24.rural - n14.rural AS rural_change,
       CAST(ROUND(100.0 * (n24.urban - n14.urban) / n14.urban, 1) AS DECIMAL(5,1)) AS urban_change_pct,
       CAST(ROUND(100.0 * (n24.rural - n14.rural) / n14.rural, 1) AS DECIMAL(5,1)) AS rural_change_pct
FROM stg.national_totals n14 CROSS JOIN stg.national_totals n24
WHERE n14.year = 2014 AND n24.year = 2024;
GO

/* Chapter 4: Tbilisi's share of the country at each census with a national total */
CREATE OR ALTER VIEW story.v_tbilisi_share AS
SELECT u.year, u.tbilisi_pop, n.total,
       CAST(ROUND(100.0 * u.tbilisi_pop / n.total, 1) AS DECIMAL(4,1)) AS tbilisi_share_pct
FROM stg.urban_share_census u JOIN stg.national_totals n ON n.year = u.year;
GO

/* Chapter 3: municipal extremes (replace with full table + crosswalk when available) */
CREATE OR ALTER VIEW story.v_municipal_extremes AS
SELECT m.municipality_en, r.region_en, m.change_pct_2014_2024, m.pop_2024, m.note
FROM stg.municipalities_highlights m JOIN core.dim_region r ON r.region_id = m.region_id;
GO

/* Components of change: births minus deaths 2015-2024, and the residual ("moving in and out") */
CREATE OR ALTER VIEW story.v_components AS
SELECT rc.region_id, rc.region_en, rc.change_abs,
       SUM(v.births) - SUM(v.deaths) AS natural_2015_2024,
       rc.change_abs - (SUM(v.births) - SUM(v.deaths)) AS residual_2015_2024
FROM story.v_region_change rc
JOIN stg.vital_stats_by_region v ON v.region_id = rc.region_id
GROUP BY rc.region_id, rc.region_en, rc.change_abs;
GO
