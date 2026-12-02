/* =====================================================================
   Georgia Grew — census model (SQL Server)
   Grain: one row per geographic unit per census year.
   Run order: 01_schema.sql → 02_load.sql → 03_crosswalk.sql → 04_views.sql → tests/
   ===================================================================== */
IF DB_ID('GeorgiaGrew') IS NULL CREATE DATABASE GeorgiaGrew;
GO
USE GeorgiaGrew;
GO
IF SCHEMA_ID('stg') IS NULL EXEC('CREATE SCHEMA stg');
IF SCHEMA_ID('core') IS NULL EXEC('CREATE SCHEMA core');
IF SCHEMA_ID('story') IS NULL EXEC('CREATE SCHEMA story');
GO

/* ---------- staging: raw CSV shapes, all text-friendly ---------- */
DROP TABLE IF EXISTS stg.regions_2014_2024;
CREATE TABLE stg.regions_2014_2024 (
    region_id   CHAR(2)       NOT NULL,
    region_en   NVARCHAR(80)  NOT NULL,
    region_ka   NVARCHAR(80)  NOT NULL,
    pop_2014    INT           NOT NULL,
    pop_2024    INT           NOT NULL,
    urban_2014  INT           NOT NULL,
    rural_2014  INT           NOT NULL,
    tile_col    TINYINT       NOT NULL,
    tile_row    TINYINT       NOT NULL
);

DROP TABLE IF EXISTS stg.national_totals;
CREATE TABLE stg.national_totals (year SMALLINT NOT NULL, total INT NOT NULL, urban INT NULL, rural INT NULL);

DROP TABLE IF EXISTS stg.urban_share_census;
CREATE TABLE stg.urban_share_census (year SMALLINT NOT NULL, urban_pct DECIMAL(4,1) NOT NULL, tbilisi_pop INT NOT NULL);

DROP TABLE IF EXISTS stg.municipalities_highlights;
CREATE TABLE stg.municipalities_highlights (
    municipality_en        NVARCHAR(80) NOT NULL,
    municipality_ka        NVARCHAR(80) NOT NULL,
    region_id              CHAR(2)      NOT NULL,
    change_pct_2014_2024   DECIMAL(5,1) NOT NULL,
    pop_2024               INT          NULL,
    note                   NVARCHAR(200) NULL
);

/* Full municipality table: filled once Geostat's municipal Excel is downloaded */
DROP TABLE IF EXISTS stg.vital_stats_by_region;
CREATE TABLE stg.vital_stats_by_region (region_id CHAR(2) NOT NULL, year SMALLINT NOT NULL, births INT NOT NULL, deaths INT NOT NULL);

DROP TABLE IF EXISTS stg.municipalities_census;
CREATE TABLE stg.municipalities_census (
    census_year      SMALLINT     NOT NULL,
    unit_name_en     NVARCHAR(80) NOT NULL,   -- name exactly as printed in that census
    region_id        CHAR(2)      NOT NULL,
    total            INT          NOT NULL,
    urban            INT          NULL,
    rural            INT          NULL
);

/* ---------- core: clean, keyed model ---------- */
DROP TABLE IF EXISTS core.fact_population;
DROP TABLE IF EXISTS core.dim_unit;
DROP TABLE IF EXISTS core.dim_region;

CREATE TABLE core.dim_region (
    region_id  CHAR(2)      NOT NULL PRIMARY KEY,
    region_en  NVARCHAR(80) NOT NULL,
    region_ka  NVARCHAR(80) NULL,
    tile_col   TINYINT      NOT NULL,
    tile_row   TINYINT      NOT NULL
);

/* A "unit" is a 2024 municipality or self-governing city. 2014 units map onto these via core.crosswalk. */
CREATE TABLE core.dim_unit (
    unit_id    VARCHAR(12)  NOT NULL PRIMARY KEY,   -- e.g. 'AJ-BATUMI'
    unit_en    NVARCHAR(80) NOT NULL,
    unit_ka    NVARCHAR(80) NULL,
    region_id  CHAR(2)      NOT NULL REFERENCES core.dim_region(region_id),
    unit_type  VARCHAR(20)  NOT NULL CHECK (unit_type IN ('municipality','city','capital'))
);

CREATE TABLE core.fact_population (
    region_id    CHAR(2)  NOT NULL REFERENCES core.dim_region(region_id),
    census_year  SMALLINT NOT NULL CHECK (census_year IN (2002, 2014, 2024)),
    total        INT      NOT NULL CHECK (total >= 0),
    urban        INT      NULL,
    rural        INT      NULL,
    CONSTRAINT pk_fact_population PRIMARY KEY (region_id, census_year),
    CONSTRAINT ck_urban_rural CHECK (urban IS NULL OR rural IS NULL OR urban + rural = total)
);
GO
