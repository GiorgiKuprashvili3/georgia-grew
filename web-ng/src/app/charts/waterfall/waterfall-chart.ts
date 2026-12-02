import { Component, input } from '@angular/core';
import { max, scaleBand, scaleLinear } from 'd3';
import { NameSize } from '../../core/content';
import { BridgeItem } from '../../core/story.model';
import { D3Chart } from '../d3-chart';

/**
 * Waterfall ("bridge"): pieces that add up to a total, plus a dashed line at the reference total.
 * Steps: 0 = totals only, 1 = + first piece and the reference label, 2 = every piece and connectors.
 */
@Component({ selector: '[appWaterfall]', template: '' })
export class WaterfallChart extends D3Chart {
  readonly items = input.required<BridgeItem[]>();
  /** Value of the dashed reference line (the whole-country gain). */
  readonly reference = input.required<number>();
  readonly label = input.required<(b: BridgeItem, size: NameSize) => string>();

  protected draw(s: number, W: number, H: number): void {
    const { t: T, fmt, sfmt } = this.i18n, label = this.label();
    const narrow = W < 520, m = { t: 36, r: 8, b: 48, l: 8 };
    let run = 0;
    const bars = this.items().map((b, i) => {
      const a = b.kind === 'total' ? 0 : run;
      const e = b.kind === 'total' ? b.value : run + b.value;
      if (b.kind !== 'total') run = e;
      return { ...b, a, e, i };
    });
    type Bar = (typeof bars)[number];
    const peak = max(bars, (b) => Math.max(b.a, b.e)) ?? 0;
    const x = scaleBand(bars.map((b) => b.id), [m.l, W - m.r]).padding(0.3);
    const y = scaleLinear([0, peak * 1.1], [H - m.b, m.t]);
    const vis = (b: Bar) => (s === 0 ? b.kind === 'total' : s === 1 ? b.kind === 'total' || b.i === 0 : true);
    const fill = (b: Bar) => (b.kind === 'total' ? 'var(--ink)' : b.value > 0 ? 'var(--grow)' : 'var(--loss)');
    const bx = (b: Bar) => x(b.id) ?? 0;

    this.join('base', [0], (d) => d, 'line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', 'var(--ink)');
    this.join('bar', bars, (d) => d.id).attr('x', bx).attr('width', x.bandwidth()).attr('fill', fill)
      .transition(this.t()).attr('y', (d) => (vis(d) ? y(Math.max(d.a, d.e)) : y(0))).attr('height', (d) => (vis(d) ? Math.abs(y(d.a) - y(d.e)) : 0));
    this.join('link', bars.slice(0, -1), (d) => d.id, 'line').attr('stroke', 'var(--sub)').attr('stroke-dasharray', '3 3')
      .attr('x1', (d) => bx(d) + x.bandwidth()).attr('x2', (d) => bx(bars[d.i + 1])).attr('y1', (d) => y(d.e)).attr('y2', (d) => y(d.e))
      .transition(this.t()).style('opacity', s === 2 ? 1 : 0);
    const gain = this.reference();
    this.join('ref', [0], (d) => d, 'line').attr('x1', m.l).attr('x2', W - m.r).attr('stroke', 'var(--ink)').attr('stroke-dasharray', '6 4')
      .transition(this.t()).attr('y1', y(gain)).attr('y2', y(gain)).style('opacity', s >= 1 ? 0.7 : 0);
    this.join('reflab', [0], (d) => d, 'text').attr('class', 'reflab q').attr('x', (bx(bars[0]) + x.bandwidth() + bx(bars[bars.length - 1])) / 2).attr('text-anchor', 'middle')
      .text(narrow ? T('gainS') : T('gain', { n: fmt(gain) })).transition(this.t()).attr('y', y(gain) - 8).style('opacity', s === 1 ? 1 : 0);
    this.join('val', bars, (d) => d.id, 'text').attr('class', 'val').attr('text-anchor', 'middle').attr('x', (d) => bx(d) + x.bandwidth() / 2).style('font-weight', 600)
      .text((d) => sfmt(d.value)).transition(this.t()).attr('y', (d) => (d.value < 0 && d.kind !== 'total' ? y(d.e) + 18 : y(Math.max(d.a, d.e)) - 8)).style('opacity', (d) => (vis(d) ? 1 : 0));
    this.join('cat', bars, (d) => d.id, 'text').attr('class', 'cat').attr('text-anchor', 'middle').attr('x', (d) => bx(d) + x.bandwidth() / 2).attr('y', H - m.b + 20)
      .text((d) => label(d, narrow ? 'tiny' : 'short')).transition(this.t()).style('opacity', (d) => (vis(d) ? 1 : 0));
  }
}
