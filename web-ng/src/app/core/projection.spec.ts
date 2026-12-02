import story from '../../../public/data/story.json';
import { projectAt } from './projection';
import { Story } from './story.model';

// The slider recomputes the scenario in TypeScript. These tests pin it to the numbers the Python
// pipeline wrote, so the two implementations of the model can't silently drift apart.
describe('projectAt', () => {
  const P = (story as unknown as Story).projection;

  it('matches the pipeline exactly for m = 1 (the decade repeats) and m = 0 (no migration)', () => {
    for (const r of P.regions) {
      expect(projectAt(r, 1, P.years_ahead)).toBe(r.pop_2040_m1);
      expect(projectAt(r, 0, P.years_ahead)).toBe(r.pop_2040_m0);
    }
  });

  it('adds up to the national scenario totals', () => {
    const total = (m: number) => P.regions.reduce((a, r) => a + projectAt(r, m, P.years_ahead), 0);
    expect(total(1)).toBe(P.national.pop_2040_m1);
    expect(total(0)).toBe(P.national.pop_2040_m0);
  });
});
