import { Component, computed, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { RegionId, Story } from '../../core/story.model';

/**
 * "Find your region": a <select> and a ranked table that share one `picked` signal.
 * Picking in either updates both, plus the region card.
 */
@Component({
  selector: 'section[appExplorer]',
  templateUrl: './explorer-section.html',
})
export class ExplorerSection {
  readonly story = input.required<Story>();

  protected readonly i18n = inject(LanguageService);
  /** Imereti by default, as in the prototype. */
  protected readonly picked = signal<RegionId>('IM');

  protected readonly sorted = computed(() => [...this.story().regions].sort((a, b) => b.change_pct - a.change_pct));
  protected readonly region = computed(() => this.story().regions.find((r) => r.region_id === this.picked())!);
  /** Widths of the 2014 / 2024 comparison bars, in % of the larger year. */
  protected readonly pair = computed(() => {
    const r = this.region(), mx = Math.max(r.pop_2014, r.pop_2024);
    return { w14: (r.pop_2014 / mx) * 100, w24: (r.pop_2024 / mx) * 100 };
  });

  protected pick(id: string) {
    this.picked.set(id as RegionId);
  }
}
