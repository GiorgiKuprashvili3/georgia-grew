import { Component, input } from '@angular/core';
import { area, line, scaleBand, scaleLinear } from 'd3';
import { National, UrbanShare } from '../../core/story.model';
import { D3Chart } from '../d3-chart';

/**
 * Two views in one scene. Step 0: urban vs rural change as two diverging bars.
 * Step 1: the urban share since 1897 as an area + line chart. The bars shrink while the trend fades in.
 */
@Component({ selector: '[appUrbanChange]', template: '' })
export class UrbanChangeChart extends D3Chart {
  readonly national = input.required<National>();
  readonly share = input.required<UrbanShare[]>();

  protected draw(s: number, W: number, H: number): void {
    const { t: T, sfmt, pfmt } = this.i18n, N = this.national();
    const narrow = W < 520;
    const rows = [
      { k: 'urban' as const, v: N.urban_change, p: N.urban_change_pct },
      { k: 'rural_' as const, v: N.rural_change, p: N.rural_change_pct },
    ];
    type Row = (typeof rows)[number];
    const xb = scaleLinear([-150000, 360000], [narrow ? 64 : 90, W - 16]);
    const yb = scaleBand(rows.map((r) => r.k), [H * 0.28, H * 0.68]).padding(0.3);
    const ry = (r: Row) => yb(r.k) ?? 0;
    this.join('ub', rows, (d) => d.k).attr('y', ry).attr('height', yb.bandwidth()).attr('fill', (d) => (d.v > 0 ? 'var(--grow)' : 'var(--loss)'))
      .transition(this.t()).attr('x', (d) => (s ? xb(0) : xb(Math.min(0, d.v)))).attr('width', (d) => (s ? 0 : Math.abs(xb(d.v) - xb(0))));
    this.join('ul', rows, (d) => d.k, 'text').attr('class', 'ul').attr('x', 0).attr('y', (d) => ry(d) + yb.bandwidth() / 2 + 5).style('font-weight', 600).text((d) => T(d.k))
      .transition(this.t()).style('opacity', s ? 0 : 1);
    this.join('uv', rows, (d) => d.k, 'text').attr('class', 'uv').style('font-weight', 600).attr('y', (d) => ry(d) - 8)
      .text((d) => `${sfmt(d.v)}  (${pfmt(d.p)})`).attr('text-anchor', (d) => (d.v > 0 ? 'end' : 'start')).attr('x', (d) => xb(d.v))
      .transition(this.t()).style('opacity', s ? 0 : 1);

    const Ls = this.share(), m = { t: 24, r: narrow ? 44 : 56, b: 32, l: 36 };
    const x = scaleLinear([1897, 2024], [m.l, W - m.r]), y = scaleLinear([0, 70], [H - m.b, m.t]);
    const ar = area<UrbanShare>().x((d) => x(d.year)).y0(y(0)).y1((d) => y(d.urban_pct));
    const ln = line<UrbanShare>().x((d) => x(d.year)).y((d) => y(d.urban_pct));
    const vis = s ? 1 : 0;
    this.join('grid', [20, 40, 60], (d) => d, 'line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', (d) => y(d)).attr('y2', (d) => y(d)).attr('stroke', 'var(--rule)').transition(this.t()).style('opacity', vis);
    this.join('gl', [20, 40, 60], (d) => d, 'text').attr('class', 'gl q').attr('x', m.l - 6).attr('text-anchor', 'end').attr('y', (d) => y(d) + 4).text((d) => d + '%').transition(this.t()).style('opacity', vis);
    this.join('ar', [Ls], () => 'a', 'path').attr('d', (d) => ar(d)).attr('fill', 'var(--grow)').attr('fill-opacity', 0.14).transition(this.t()).style('opacity', vis);
    this.join('ln', [Ls], () => 'l', 'path').attr('d', (d) => ln(d)).attr('fill', 'none').attr('stroke', 'var(--grow)').attr('stroke-width', 2.5).transition(this.t()).style('opacity', vis);
    this.join('pt', Ls, (d) => d.year, 'circle').attr('cx', (d) => x(d.year)).attr('cy', (d) => y(d.urban_pct)).attr('r', 3.5).attr('fill', 'var(--grow)').transition(this.t()).style('opacity', vis);
    const lab = Ls.filter((d) => [1897, 1959, 2002, 2024].includes(d.year));
    this.join('pl', lab, (d) => d.year, 'text').attr('class', 'pl').style('font-weight', (d) => (d.year === 2024 ? 600 : 400))
      .attr('text-anchor', (d) => (d.year === 1897 ? 'start' : d.year === 2024 ? 'end' : 'middle'))
      .attr('x', (d) => x(d.year)).attr('y', (d) => y(d.urban_pct) + (d.year === 2002 ? 20 : -12)).text((d) => pfmt(d.urban_pct).replace('+', ''))
      .transition(this.t()).style('opacity', vis);
    this.join('yl', [1897, 1939, 1989, 2024], (d) => d, 'text').attr('class', 'yl q').attr('text-anchor', (d) => (d === 2024 ? 'end' : d === 1897 ? 'start' : 'middle'))
      .attr('x', (d) => x(d)).attr('y', H - 10).text((d) => d).transition(this.t()).style('opacity', vis);
  }
}
