/* Each test returns one row: PASS or FAIL with the numbers. Any FAIL = stop. */
USE GeorgiaGrew;
GO
SELECT 'regions sum to national 2014' AS test,
       IIF(SUM(pop_2014) = (SELECT total FROM stg.national_totals WHERE year = 2014), 'PASS', 'FAIL') AS result,
       SUM(pop_2014) AS got, (SELECT total FROM stg.national_totals WHERE year = 2014) AS expected
FROM story.v_region_change
UNION ALL
SELECT 'regions sum to national 2024',
       IIF(SUM(pop_2024) = (SELECT total FROM stg.national_totals WHERE year = 2024), 'PASS', 'FAIL'),
       SUM(pop_2024), (SELECT total FROM stg.national_totals WHERE year = 2024)
FROM story.v_region_change
UNION ALL
SELECT 'Geostat published 2024 total = 3,929,581',
       IIF((SELECT total FROM stg.national_totals WHERE year = 2024) = 3929581, 'PASS', 'FAIL'),
       (SELECT total FROM stg.national_totals WHERE year = 2024), 3929581
UNION ALL
SELECT 'bridge deltas add up to the total',
       IIF(SUM(CASE WHEN kind = 'delta' THEN value END) = SUM(CASE WHEN kind = 'total' THEN value END), 'PASS', 'FAIL'),
       SUM(CASE WHEN kind = 'delta' THEN value END), SUM(CASE WHEN kind = 'total' THEN value END)
FROM story.v_bridge
UNION ALL
SELECT 'Tbilisi change = +222,768 (Geostat)',
       IIF(change_abs = 222768, 'PASS', 'FAIL'), change_abs, 222768
FROM story.v_region_change WHERE region_id = 'TB'
UNION ALL
SELECT 'urban + rural = total, 2014 by region',
       IIF(COUNT(*) = 0, 'PASS', 'FAIL'), COUNT(*), 0
FROM core.fact_population WHERE census_year = 2014 AND urban + rural <> total
UNION ALL
SELECT 'natural change 2015-2024 = -4,158',
       IIF(SUM(natural_2015_2024) = -4158, 'PASS', 'FAIL'), SUM(natural_2015_2024), -4158
FROM story.v_components;
GO
