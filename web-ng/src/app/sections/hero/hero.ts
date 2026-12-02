import { Component, computed, inject } from '@angular/core';
import { DataService } from '../../core/data.service';
import { LanguageService } from '../../core/language.service';
import { FieldSegment, SquareField } from '../../charts/square-field/square-field';

/**
 * Title, dek, KPI row and the field of squares.
 * The headline copy shows immediately. The KPIs and field appear once story.json has loaded.
 */
@Component({
  selector: 'header[appHero]',
  imports: [SquareField],
  templateUrl: './hero.html',
})
export class Hero {
  protected readonly i18n = inject(LanguageService);
  private readonly story = inject(DataService).story;

  private readonly shrinkers = computed(() => this.story()?.regions.filter((r) => r.change_abs <= 0) ?? []);
  /** Residents the shrinking regions lost, in thousands (one square each). */
  protected readonly lostSq = computed(() => Math.round(-this.shrinkers().reduce((a, r) => a + r.change_abs, 0) / 1000));

  protected readonly kpis = computed(() => {
    const d = this.story();
    if (!d) return [];
    const { t: T, fmt, sfmt, pfmt } = this.i18n, N = d.national, R = d.regions;
    const tb = R.find((r) => r.region_id === 'TB')!;
    // The labels hold a coloured <span>, so they're bound with [innerHTML].
    return [
      { value: fmt(N.pop_2024), label: T('since', { p: `<span class="up">${pfmt(N.change_pct)}</span>` }) },
      { value: fmt(tb.pop_2024), label: T('tb', { p: `<span class="up">${pfmt(tb.change_pct)}</span>` }) },
      { value: sfmt(N.rural_change), label: T('rural', { p: `<span class="down">${pfmt(N.rural_change_pct)}</span>` }) },
      { value: T('ofN', { a: this.shrinkers().length, b: R.length }), label: T('shrank') },
    ];
  });

  /** Squares per group: Tbilisi, the other two growers, the 8 shrinking regions, then the residents they lost (outlined). */
  protected readonly segments = computed<FieldSegment[]>(() => {
    const R = this.story()?.regions ?? [];
    const sq = (ids: string[]) => R.filter((r) => ids.includes(r.region_id)).reduce((a, r) => a + Math.round(r.pop_2024 / 1000), 0);
    return [
      { n: sq(['TB']), fill: '--grow' },
      { n: sq(['AJ', 'KK']), fill: '--grow', alpha: 0.45 },
      { n: sq(this.shrinkers().map((r) => r.region_id)), fill: '--muted' },
      { n: this.lostSq(), stroke: '--loss' },
    ];
  });
}
