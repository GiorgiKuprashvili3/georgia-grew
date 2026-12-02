/* Load the cleaned CSVs from data/interim into staging, then into core.
   Set @root to your local clone path before running. */
USE GeorgiaGrew;
GO
DECLARE @root NVARCHAR(400) = N'C:\projects\georgia-grew\data\interim\';
DECLARE @sql NVARCHAR(MAX);

DECLARE @files TABLE (tbl SYSNAME, f NVARCHAR(200));
INSERT @files VALUES
 (N'stg.regions_2014_2024',          N'regions_2014_2024.csv'),
 (N'stg.national_totals',            N'national_totals.csv'),
 (N'stg.urban_share_census',         N'urban_share_census.csv'),
 (N'stg.municipalities_highlights',  N'municipalities_highlights.csv'),
 (N'stg.vital_stats_by_region',      N'vital_stats_by_region_2015_2024.csv');

DECLARE @tbl SYSNAME, @f NVARCHAR(200);
DECLARE c CURSOR LOCAL FAST_FORWARD FOR SELECT tbl, f FROM @files;
OPEN c; FETCH NEXT FROM c INTO @tbl, @f;
WHILE @@FETCH_STATUS = 0
BEGIN
    SET @sql = N'TRUNCATE TABLE ' + @tbl + N';
      BULK INSERT ' + @tbl + N' FROM ''' + @root + @f + N'''
      WITH (FORMAT = ''CSV'', FIRSTROW = 2, CODEPAGE = ''65001'', KEEPNULLS);';
    EXEC sp_executesql @sql;
    FETCH NEXT FROM c INTO @tbl, @f;
END
CLOSE c; DEALLOCATE c;
GO

/* ---------- staging → core ---------- */
DELETE FROM core.fact_population;
DELETE FROM core.dim_region;

INSERT core.dim_region (region_id, region_en, region_ka, tile_col, tile_row)
SELECT region_id, region_en, region_ka, tile_col, tile_row FROM stg.regions_2014_2024;

/* Unpivot the two census years into one row per region-year */
INSERT core.fact_population (region_id, census_year, total, urban, rural)
SELECT region_id, 2014, pop_2014, urban_2014, rural_2014 FROM stg.regions_2014_2024
UNION ALL
SELECT region_id, 2024, pop_2024, NULL, NULL FROM stg.regions_2014_2024;   -- regional urban/rural for 2024: next release
GO
