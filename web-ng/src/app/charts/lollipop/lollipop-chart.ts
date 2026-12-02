import { Component, input } from '@angular/core';
import { scaleBand, scaleLinear } from 'd3';
import { Municipality } from '../../core/story.model';
import { D3Chart } from '../d3-chart';

/**
 * Lollipop chart of % change per municipality. `highlight` (English names) dims the rest.
 */
@Component({ selector: '[appLollipop]', template: '' })
export class LollipopChart extends D3Chart {
  readonly items = input.required<Municipality[]>();
  readonly highlight = input<string[] | null>(null);

  protected draw(_s: number, W: number, H: number): void {
    const { name, pfmt } = this.i18n, ka = this.i18n.lang() === 'ka';
    const mName = (d: Municipality) => (ka ? d.municipality_ka : d.municipality_en);
    const narrow = W < 520, M = this.items(), LW = narrow ? 92 : 190, m = { t: 8, b: 28 };
    const x = scaleLinear([-32, 58], [LW + 8, W - (narrow ? 44 : 56)]);
    const y = scaleBand(M.map((d) => d.municipality_en), [m.t, H - m.b]).padding(0.2);
    const hi = this.highlight();
    const on = (d: Municipality) => !hi || hi.includes(d.municipality_en);
    const clr = (d: Municipality) => (d.change_pct_2014_2024 > 0 ? 'var(--grow)' : 'var(--loss)');
    const cy = (d: Municipality) => (y(d.municipality_en) ?? 0) + y.bandwidth() / 2;
    const key = (d: Municipality) => d.municipality_en;

    this.join('zero', [0], (d) => d, 'line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', 'var(--ink)');
    this.join('tick', [-25, 25, 50], (d) => d, 'text').attr('class', 'tick q').attr('text-anchor', 'middle').attr('x', (d) => x(d)).attr('y', H - 8).text((d) => pfmt(d).replace(/[.,]0%/, '%'));
    this.join('stem', M, key, 'line').attr('stroke', clr).attr('stroke-width', 2).attr('y1', cy).attr('y2', cy).attr('x1', x(0))
      .transition(this.t()).attr('x2', (d) => x(d.change_pct_2014_2024)).style('opacity', (d) => (on(d) ? 1 : 0.22));
    this.join('dot', M, key, 'circle').attr('fill', clr).attr('r', 6).attr('cy', cy)
      .transition(this.t()).attr('cx', (d) => x(d.change_pct_2014_2024)).style('opacity', (d) => (on(d) ? 1 : 0.22));
    this.join('mn', M, key, 'text').attr('class', 'mn').attr('x', 0).attr('y', (d) => cy(d) + 4)
      .text((d) => (narrow ? mName(d) : `${mName(d)} · ${name(d.region_id, 'tiny')}`))
      .transition(this.t()).style('opacity', (d) => (on(d) ? 1 : 0.4)).style('font-weight', (d) => (hi && on(d) ? 600 : 400));
    this.join('mv', M, key, 'text').attr('class', 'mv').style('font-weight', 600).attr('y', (d) => cy(d) + 4)
      .attr('text-anchor', (d) => (d.change_pct_2014_2024 < 0 && !narrow ? 'end' : 'start'))
      .attr('x', (d) => (d.change_pct_2014_2024 < 0 ? (narrow ? x(0) + 8 : x(d.change_pct_2014_2024) - 10) : x(d.change_pct_2014_2024) + 10))
      .text((d) => pfmt(d.change_pct_2014_2024)).transition(this.t()).style('opacity', (d) => (on(d) ? 1 : 0.35));
  }
}
