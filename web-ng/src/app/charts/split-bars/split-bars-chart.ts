import { Component, input } from '@angular/core';
import { max, min, scaleBand, scaleLinear } from 'd3';
import { Region, RegionId } from '../../core/story.model';
import { D3Chart } from '../d3-chart';

/**
 * Components of change: per region, two half-height diverging bars
 * (births minus deaths, moving in and out) plus the total on the right.
 * The parent passes `rows` already filtered and sorted. Rows leaving the list fade out via the join.
 */
@Component({ selector: '[appSplitBars]', template: '' })
export class SplitBarsChart extends D3Chart {
  readonly rows = input.required<Region[]>();
  readonly highlight = input<RegionId[] | null>(null);

  protected draw(_s: number, W: number, H: number): void {
    const { t: T, name, sfmt } = this.i18n;
    const rows = this.rows(), hiSet = this.highlight();
    const narrow = W < 520, stack = narrow || this.i18n.lang() === 'ka';
    const vals = rows.flatMap((r) => [r.natural_2015_2024, r.residual_2015_2024]);
    const lo = Math.min(0, min(vals) ?? 0), hi = Math.max(0, max(vals) ?? 0), pad = (hi - lo) * 0.03;
    const LW = narrow ? 84 : 150, VW = narrow ? 62 : 96, m = { t: stack ? 54 : 34, b: 6 };
    const x = scaleLinear([lo - pad, hi + pad], [LW + 8, W - VW - (narrow ? 66 : 64)]);
    const y = scaleBand(rows.map((r) => r.region_id), [m.t, H - m.b]).padding(0.24);
    const ry = (r: Region) => y(r.region_id) ?? 0;
    const on = (r: Region) => !hiSet || hiSet.includes(r.region_id), half = y.bandwidth() / 2;
    const lg = [{ k: 'nat' as const, f: 'var(--ink)', o: 0.78 }, { k: 'mig' as const, f: 'var(--grow)', o: 1 }];

    this.join('lgs', lg, (d) => d.k).attr('width', 12).attr('height', 12).attr('fill', (d) => d.f).attr('fill-opacity', (d) => d.o)
      .attr('x', (_d, i) => (stack ? 0 : i ? 220 : 0)).attr('y', (_d, i) => (stack && i ? 26 : 4));
    this.join('lgt', lg, (d) => d.k, 'text').attr('class', 'lgt').text((d) => T(d.k))
      .attr('x', (_d, i) => (stack ? 0 : i ? 220 : 0) + 18).attr('y', (_d, i) => (stack && i ? 26 : 4) + 11);
    this.join('tot', [0], (d) => d, 'text').attr('class', 'tot q').attr('text-anchor', 'end').attr('x', W).attr('y', m.t - 8).text(T('total'));
    this.join('zero', [0], (d) => d, 'line').attr('stroke', 'var(--ink)').attr('y1', m.t - 4).attr('y2', H - m.b)
      .transition(this.t()).attr('x1', x(0)).attr('x2', x(0));

    const bar = (cls: string, key: 'natural_2015_2024' | 'residual_2015_2024', dy: number, f: string, o: number) =>
      this.join(cls, rows, (d) => d.region_id).attr('fill', f).attr('fill-opacity', o)
        .transition(this.t()).attr('x', (d) => x(Math.min(0, d[key]))).attr('width', (d) => Math.abs(x(d[key]) - x(0)))
        .attr('y', (d) => ry(d) + dy).attr('height', half - 1).style('opacity', (d) => (on(d) ? 1 : 0.25));
    bar('cn', 'natural_2015_2024', 0, 'var(--ink)', 0.78);
    bar('cm', 'residual_2015_2024', half, 'var(--grow)', 1);

    this.join('cl', rows, (d) => d.region_id, 'text').attr('class', 'cl').text((d) => name(d.region_id, narrow ? 'tiny' : 'short')).attr('x', 0)
      .transition(this.t()).attr('y', (d) => ry(d) + half + 4).style('opacity', (d) => (on(d) ? 1 : 0.45)).style('font-weight', (d) => (hiSet && on(d) ? 600 : 400));
    this.join('ct', rows, (d) => d.region_id, 'text').attr('class', 'ct').attr('text-anchor', 'end').attr('x', W).text((d) => sfmt(d.change_abs))
      .transition(this.t()).attr('y', (d) => ry(d) + half + 4).style('opacity', (d) => (on(d) ? 1 : 0.45)).style('font-weight', (d) => (hiSet && on(d) ? 600 : 400));

    const vlab = (cls: string, key: 'natural_2015_2024' | 'residual_2015_2024', dy: number) =>
      this.join(cls, rows, (d) => d.region_id, 'text').attr('class', cls).style('font-size', '12px').text((d) => sfmt(d[key]))
        .attr('text-anchor', (d) => (d[key] < 0 ? 'end' : 'start'))
        .transition(this.t()).attr('x', (d) => (d[key] < 0 ? (x(d[key]) - 4 < LW + 60 ? x(0) + 4 : x(d[key]) - 4) : x(d[key]) + 4))
        .attr('text-anchor', (d) => (d[key] < 0 && x(d[key]) - 4 >= LW + 60 ? 'end' : 'start'))
        .attr('y', (d) => ry(d) + dy + half / 2 + 4).style('opacity', (d) => (hiSet && on(d) ? 1 : 0));
    vlab('vn', 'natural_2015_2024', 0);
    vlab('vm', 'residual_2015_2024', half);
  }
}
