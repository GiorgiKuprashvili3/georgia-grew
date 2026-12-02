import { Directive, ElementRef, afterRenderEffect, inject, input } from '@angular/core';
import { Selection, easeCubicInOut, select, transition } from 'd3';
import { Lang } from '../core/content';
import { LanguageService } from '../core/language.service';
import { MOTION_MS } from '../core/motion';

/**
 * Base class for the SVG chart components. How the work is split:
 * - Angular decides WHICH chart exists (the scene @switch in ChartFrame) and when it is created
 *   or destroyed, including the cross-fade (animate.enter / animate.leave).
 * - D3 owns the geometry and the motion INSIDE the component's <g>: scales, keyed joins and
 *   attribute transitions (tile map → bars, bars growing). CSS can't reliably animate SVG
 *   x / width / height, and these transitions are the prototype's look.
 * - afterRenderEffect is the bridge. It re-runs draw() after Angular renders, whenever a signal
 *   it read changed: step, size, language or a data input.
 *
 * Subclasses are "presentational": they get data through inputs and never fetch it.
 */
@Directive()
export abstract class D3Chart {
  /** Sub-step within the scene (0, 1, 2…), driven by the scroll position. */
  readonly step = input.required<number>();
  readonly width = input.required<number>();
  readonly height = input.required<number>();

  protected readonly i18n = inject(LanguageService);
  private readonly dur = inject(MOTION_MS);
  protected readonly g: Selection<SVGGElement, unknown, null, undefined> = select(
    inject<ElementRef<SVGGElement>>(ElementRef).nativeElement,
  );

  constructor() {
    let lastLang: Lang | undefined;
    afterRenderEffect(() => {
      const s = this.step(), W = this.width(), H = this.height(), lang = this.i18n.lang();
      if (!W || !H) return;
      if (lastLang !== undefined && lang !== lastLang) {
        // As in the prototype: a language switch redraws the chart from scratch and fades it in.
        this.g.selectAll('*').interrupt().remove();
        this.g.style('opacity', 0).transition().duration(this.dur).style('opacity', 1);
      }
      lastLang = lang;
      this.draw(s, W, H);
    });
  }

  protected abstract draw(s: number, W: number, H: number): void;

  /** A fresh transition with the shared timing (0 ms under prefers-reduced-motion). */
  protected t() {
    return transition().duration(this.dur).ease(easeCubicInOut);
  }

  /**
   * Keyed data join: one `<tag class="cls">` per datum. Same `key` → same element, so D3 can
   * animate it from its old state to the new one. This is what makes the charts morph.
   */
  protected join<D>(cls: string, data: readonly D[], key: (d: D) => string | number, tag = 'rect') {
    return this.g
      .selectAll<SVGElement, D>(`${tag}.${cls}`)
      .data(data as D[], (d) => String(key(d)))
      .join((enter) => enter.append<SVGElement>(tag).attr('class', cls));
  }
}
