// Types for web/data/story.json, written by etl/build_story_data.py.
// Hand-written to mirror that script: if the Python output changes shape, update this file.
// These are compile-time types only. The JSON is trusted because CI builds and checks it.

export type RegionId = 'TB' | 'AJ' | 'GU' | 'IM' | 'KA' | 'MM' | 'RL' | 'SZ' | 'SJ' | 'KK' | 'SK';

export interface Region {
  region_id: RegionId;
  region_en: string;
  region_ka: string;
  pop_2014: number;
  pop_2024: number;
  urban_2014: number;
  rural_2014: number;
  tile_col: number;
  tile_row: number;
  change_abs: number;
  change_pct: number;
  share_2024_pct: number;
  urban_share_2014_pct: number;
  rank_change_pct: number;
  births_2015_2024: number;
  deaths_2015_2024: number;
  natural_2015_2024: number;
  residual_2015_2024: number;
  residual_share_of_change_pct: number;
  natural_share_of_change_pct: number;
}

export interface National {
  pop_2002: number;
  pop_2014: number;
  pop_2024: number;
  change_abs: number;
  change_pct: number;
  urban_2014: number;
  urban_2024: number;
  rural_2014: number;
  rural_2024: number;
  tbilisi_share_pct: Record<string, number>;
  urban_change: number;
  rural_change: number;
  urban_change_pct: number;
  rural_change_pct: number;
  citizens_change_pct_stated: number;
  births_2015_2024: number;
  deaths_2015_2024: number;
  natural_2015_2024: number;
  residual_2015_2024: number;
}

/** One bar of the "where the gain came from" waterfall. */
export interface BridgeItem {
  id: RegionId | 'OTHER' | 'GE';
  label: string;
  value: number;
  kind: 'delta' | 'total';
}

export interface UrbanShare {
  year: number;
  urban_pct: number;
  tbilisi_pop: number | null;
}

export interface Municipality {
  municipality_en: string;
  municipality_ka: string;
  region_id: RegionId;
  change_pct_2014_2024: number;
  pop_2024: number | null;
  note: string | null;
}

export interface AgeGroup {
  age_group: string;
  pct_2014: number;
  pct_2024: number;
  persons_2024: number;
}

export interface CitizenshipGroup {
  group: string;
  group_ka: string;
  persons: number;
  share_pct: number;
}

export interface ForeignGroup {
  citizenship: string;
  citizenship_ka: string;
  persons: number;
}

export interface ProjectionRegion {
  region_id: RegionId;
  pop_2024: number;
  nat_per_year: number;
  mig_per_year: number;
  pop_2040_m0: number;
  chg_pct_m0: number;
  pop_2040_m1: number;
  chg_pct_m1: number;
}

export interface Projection {
  base_year: number;
  target_year: number;
  years_ahead: number;
  national: {
    pop_2040_m0: number;
    pop_2040_m1: number;
    million_m0: number;
    million_m1: number;
    tbilisi_share_2040_m1_pct: number;
    regions_natural_decline: number;
    regions_shrinking_m0: number;
    regions_shrinking_m1: number;
  };
  regions: ProjectionRegion[];
}

export interface Source {
  name: string;
  url: string;
}

export interface Story {
  meta: { built: string; sources: Record<string, Source>; notes: string[]; notes_ka: string[] };
  national: National;
  regions: Region[];
  bridge: BridgeItem[];
  urban_share: UrbanShare[];
  municipalities: Municipality[];
  ages: AgeGroup[];
  citizenship: CitizenshipGroup[];
  foreign_top5: ForeignGroup[];
  projection: Projection;
}
