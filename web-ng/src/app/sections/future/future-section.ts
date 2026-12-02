import { Component, computed, inject, input, signal } from '@angular/core';
import { sum } from 'd3';
import { LanguageService } from '../../core/language.service';
import { projectAt } from '../../core/projection';
import { Story } from '../../core/story.model';
import { viewportMatches } from '../../core/viewport';

/**
 * "Choose a future": a migration slider and a live 2040 scenario.
 * State is one signal (`mig`, in %). Everything shown is computed from it, so there's no manual
 * re-rendering. The prototype rebuilt the bars with innerHTML on every input. Here Angular keeps the
 * same <i> elements (tracked by region), so the existing CSS width transition actually plays
 * (and is switched off under prefers-reduced-motion by the same CSS rule).
 */
@Component({
  selector: 'section[appFuture]',
  templateUrl: './future-section.html',
})
export class FutureSection {
  readonly story = input.required<Story>();

  protected readonly i18n = inject(LanguageService);
  protected readonly presets = [0, 50, 100, 150];
  protected readonly Math = Math; // templates can't see globals
  /** Migration as % of the 2015–2024 level. */
  protected readonly mig = signal(100);
  private readonly narrow = viewportMatches('(max-width: 599px)');

  protected readonly result = computed(() => {
    const d = this.story(), P = d.projection, m = this.mig() / 100, base = d.national.pop_2024;
    const res = P.regions.map((r) => ({ ...r, p: projectAt(r, m, P.years_ahead) }));
    const tot = sum(res, (r) => r.p), tb = res.find((r) => r.region_id === 'TB')!;
    return {
      tot,
      diff: tot - base,
      diffPct: (tot / base - 1) * 100,
      tbShare: (tb.p / tot) * 100,
      shrinking: res.filter((r) => r.p < r.pop_2024).length,
      regionCount: d.regions.length,
      rows: res.map((r) => ({ id: r.region_id, c: (r.p / r.pop_2024 - 1) * 100 })).sort((a, b) => b.c - a.c),
    };
  });

  /** Bar geometry on a ±30% track, centred at 50%. */
  protected bar(c: number) {
    const w = Math.min(50, (Math.abs(c) / 30) * 50);
    return { left: c < 0 ? 50 - w : 50, width: w };
  }

  protected nameSize() {
    return this.narrow() ? 'tiny' : 'short';
  }

  protected setMig(v: number) {
    this.mig.set(v);
  }
}
