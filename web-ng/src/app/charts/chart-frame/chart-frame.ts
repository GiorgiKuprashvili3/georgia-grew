import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { SceneId } from '../../core/content';
import { LanguageService } from '../../core/language.service';
import { Story } from '../../core/story.model';
import { DataTable } from '../data-table/data-table';
import { DivergingBarsChart } from '../diverging-bars/diverging-bars-chart';
import { DumbbellChart } from '../dumbbell/dumbbell-chart';
import { LollipopChart } from '../lollipop/lollipop-chart';
import {
  ageHighlight, bridgeLabel, compHighlight, compRows, muniHighlight, projHeading, projRows, regionHighlight, sceneMeta,
} from '../scenes';
import { ShareBarsChart } from '../share-bars/share-bars-chart';
import { SplitBarsChart } from '../split-bars/split-bars-chart';
import { TileMapBarsChart } from '../tile-map-bars/tile-map-bars-chart';
import { UrbanChangeChart } from '../urban-change/urban-change-chart';
import { WaterfallChart } from '../waterfall/waterfall-chart';

/**
 * The sticky figure: title, "Data table" toggle, the SVG and the source line.
 *
 * Each scene is its own component inside one <svg>. @switch creates the active scene's chart and
 * destroys the old one. `animate.enter` / `animate.leave` (Angular's native CSS-class animations)
 * give the cross-fade: the old layer fades out before it is removed. Within a scene, the same
 * component stays alive and D3 morphs it from step to step.
 */
@Component({
  selector: 'div[appChartFrame]',
  imports: [DataTable, WaterfallChart, TileMapBarsChart, LollipopChart, SplitBarsChart, UrbanChangeChart, DumbbellChart, ShareBarsChart, DivergingBarsChart],
  host: { class: 'figwrap' },
  templateUrl: './chart-frame.html',
})
export class ChartFrame {
  readonly story = input.required<Story>();
  readonly scene = input.required<SceneId>();
  readonly step = input.required<number>();

  protected readonly i18n = inject(LanguageService);
  protected readonly tableOpen = signal(false);
  /** Size of the chart box. The charts redraw (with transitions) when it changes. */
  protected readonly size = signal({ w: 0, h: 0 });
  private readonly fig = viewChild.required<ElementRef<HTMLElement>>('fig');

  protected readonly meta = computed(() => sceneMeta(this.scene(), this.step(), this.story(), this.i18n));
  // A plain field is enough: the label function reads the language signal when the chart calls it,
  // inside the chart's own effect, so the chart still redraws on a language switch.
  protected readonly bridgeLabel = bridgeLabel(this.i18n);

  // Step → chart inputs. Computed, so a chart only gets new input values when they actually change.
  protected readonly regionHi = computed(() => regionHighlight(this.step()));
  protected readonly muniHi = computed(() => muniHighlight(this.step()));
  protected readonly compRows = computed(() => compRows(this.story().regions, this.step()));
  protected readonly compHi = computed(() => compHighlight(this.step()));
  protected readonly ageHi = computed(() => ageHighlight(this.step()));
  protected readonly projRows = computed(() => projRows(this.story().projection, this.step()));
  protected readonly projHeading = computed(() => projHeading(this.story(), this.step(), this.i18n));

  constructor() {
    let ro: ResizeObserver | undefined;
    afterNextRender(() => {
      const el = this.fig().nativeElement;
      const measure = () => this.size.set({ w: el.clientWidth, h: el.clientHeight });
      ro = new ResizeObserver(measure);
      ro.observe(el);
      measure();
    });
    inject(DestroyRef).onDestroy(() => ro?.disconnect());
  }
}
