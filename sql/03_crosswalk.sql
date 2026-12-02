/* =====================================================================
   2014 → 2024 unit crosswalk
   Why: between censuses some self-governing cities were split from, or
   merged back into, their surrounding municipality. Comparing raw names
   across years silently double-counts or drops people.

   Method:
   1. Exact name match inside the same region.
   2. Everything left over goes to core.crosswalk_review for a human decision,
      with a weight (share of the 2014 unit's people that belongs to the 2024 unit).
   3. Test: every 2014 unit's weights sum to 1, and regional totals are unchanged.
   ===================================================================== */
USE GeorgiaGrew;
GO
DROP TABLE IF EXISTS core.crosswalk;
CREATE TABLE core.crosswalk (
    unit_2014_en  NVARCHAR(80) NOT NULL,
    region_id     CHAR(2)      NOT NULL,
    unit_id_2024  VARCHAR(12)  NOT NULL,
    weight        DECIMAL(6,5) NOT NULL CHECK (weight > 0 AND weight <= 1),
    method        VARCHAR(20)  NOT NULL CHECK (method IN ('exact','manual')),
    note          NVARCHAR(300) NULL,
    CONSTRAINT pk_crosswalk PRIMARY KEY (unit_2014_en, region_id, unit_id_2024)
);
GO

/* Step 1: exact matches */
INSERT core.crosswalk (unit_2014_en, region_id, unit_id_2024, weight, method)
SELECT m14.unit_name_en, m14.region_id, u.unit_id, 1.0, 'exact'
FROM stg.municipalities_census m14
JOIN core.dim_unit u ON u.region_id = m14.region_id AND u.unit_en = m14.unit_name_en
WHERE m14.census_year = 2014;
GO

/* Step 2: what still needs a decision */
CREATE OR ALTER VIEW core.crosswalk_review AS
SELECT m14.region_id, m14.unit_name_en AS unit_2014_en, m14.total AS pop_2014
FROM stg.municipalities_census m14
WHERE m14.census_year = 2014
  AND NOT EXISTS (SELECT 1 FROM core.crosswalk c WHERE c.unit_2014_en = m14.unit_name_en AND c.region_id = m14.region_id);
GO

/* Step 3 example of a manual row (fill after reviewing core.crosswalk_review):
INSERT core.crosswalk VALUES (N'Example City', 'IM', 'IM-EXAMPLE', 1.0, 'manual', N'Renamed between censuses');
*/
