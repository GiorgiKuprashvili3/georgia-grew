import { Component, input } from '@angular/core';
import { scaleBand, scaleLinear } from 'd3';
import { RegionId } from '../../core/story.model';
import { D3Chart } from '../d3-chart';

export interface DivergingRow {
  id: RegionId;
  /** % change; sign decides colour and side. */
  value: number;
}

/**
 * Ranked diverging bars of % change per region, with a one-line heading above.
 * Rows are keyed by id, so when the values change (another scenario) the bars resize
 * in place instead of being redrawn.
 */
@Component({ selector: '[appDivergingBars]', template: '' })
export class DivergingBarsChart extends D3Chart {
  /** In display order. */
  readonly rows = input.required<DivergingRow[]>();
  readonly heading = input('');
  readonly domain = input<[number, number]>([-22, 28]);

  protected draw(_s: number, W: number, H: number): void {
    const { name, pfmt } = this.i18n, rows = this.rows();
    const narrow = W < 520;
    const LW = narrow ? 92 : 168, VW = narrow ? 56 : 72, m = { t: 30, b: 8 };
    const x = scaleLinear(this.domain(), [LW + 8, W - VW]);
    const y = scaleBand(rows.map((r) => r.id), [m.t, H - m.b]).padding(0.28);
    const ry = (r: DivergingRow) => y(r.id) ?? 0;
    const inside = (r: DivergingRow) => x(r.value) - 6 > LW + 48; // room for a negative label left of the bar?

    this.join('ph', [0], (d) => d, 'text').attr('class', 'ph').style('font-weight', 600).attr('x', 0).attr('y', 14).text(this.heading());
    this.join('zero', [0], (d) => d, 'line').attr('stroke', 'var(--ink)').attr('x1', x(0)).attr('x2', x(0)).attr('y1', m.t - 4).attr('y2', H - m.b);
    this.join('pb', rows, (d) => d.id).attr('y', ry).attr('height', y.bandwidth())
      .transition(this.t()).attr('fill', (d) => (d.value > 0 ? 'var(--grow)' : 'var(--loss)'))
      .attr('x', (d) => x(Math.min(0, d.value))).attr('width', (d) => Math.abs(x(d.value) - x(0)));
    this.join('pn', rows, (d) => d.id, 'text').attr('class', 'pn').attr('x', 0).attr('y', (d) => ry(d) + y.bandwidth() / 2 + 4).text((d) => name(d.id, narrow ? 'tiny' : 'short'));
    this.join('pv', rows, (d) => d.id, 'text').attr('class', 'pv').style('font-weight', 600).attr('y', (d) => ry(d) + y.bandwidth() / 2 + 4)
      .text((d) => pfmt(d.value)).transition(this.t())
      .attr('text-anchor', (d) => (d.value < 0 && inside(d) ? 'end' : 'start'))
      .attr('x', (d) => (d.value < 0 ? (inside(d) ? x(d.value) - 6 : x(0) + 6) : x(d.value) + 6));
  }
}
