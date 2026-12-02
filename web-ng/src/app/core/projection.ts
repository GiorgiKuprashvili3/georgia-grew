import { ProjectionRegion } from './story.model';

/**
 * Population in the target year (2040) under a migration multiplier m.
 * m = 0: nobody moves; 1: the 2015–2024 migration repeats; 1.5: 50% more.
 * Linear: each year adds the region's recent births-minus-deaths plus m × its yearly migration.
 * Inputs come from story.json (the projection block), so no rates are hard-coded here.
 */
export function projectAt(r: ProjectionRegion, m: number, yearsAhead: number): number {
  return r.pop_2024 + yearsAhead * (r.nat_per_year + m * r.mig_per_year);
}
