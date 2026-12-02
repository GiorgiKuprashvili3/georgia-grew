import { Component, input } from '@angular/core';
import { scaleBand, scaleLinear } from 'd3';
import { AgeGroup } from '../../core/story.model';
import { D3Chart } from '../d3-chart';

/**
 * Dumbbell: the 2014 share (hollow dot) and the 2024 share (filled dot) per age group,
 * joined by a line. The filled dot slides from 2014 to 2024.
 */
@Component({ selector: '[appDumbbell]', template: '' })
export class DumbbellChart extends D3Chart {
  readonly items = input.required<AgeGroup[]>();
  readonly highlight = input.required<string[]>();

  protected draw(_s: number, W: number, H: number): void {
    const { pfmt } = this.i18n, A = this.items(), hi = this.highlight();
    const narrow = W < 520;
    const x = scaleLinear([0, narrow ? 82 : 75], [narrow ? 56 : 72, W - 24]);
    const y = scaleBand(A.map((d) => d.age_group), [24, H - 40]).padding(0.4);
    const on = (d: AgeGroup) => hi.includes(d.age_group), cy = (d: AgeGroup) => (y(d.age_group) ?? 0) + y.bandwidth() / 2;
    const up = (d: AgeGroup) => d.pct_2024 > d.pct_2014;
    const clr = (d: AgeGroup) => (up(d) ? 'var(--grow)' : 'var(--loss)'), pc = (v: number) => pfmt(v).replace('+', '');
    const key = (d: AgeGroup) => d.age_group;

    this.join('ax', [0, 25, 50, 75], (d) => d, 'line').attr('x1', (d) => x(d)).attr('x2', (d) => x(d)).attr('y1', 16).attr('y2', H - 36).attr('stroke', 'var(--rule)');
    this.join('axl', [0, 25, 50, 75], (d) => d, 'text').attr('class', 'axl q').attr('text-anchor', 'middle').attr('x', (d) => x(d)).attr('y', H - 14).text((d) => d + '%');
    this.join('an', A, key, 'text').attr('class', 'an').attr('x', 0).attr('y', (d) => cy(d) + 5).style('font-weight', 600).text((d) => d.age_group.replace('-', '–'))
      .transition(this.t()).style('opacity', (d) => (on(d) ? 1 : 0.4));
    this.join('link', A, key, 'line').attr('y1', cy).attr('y2', cy).attr('stroke', clr).attr('stroke-width', 3).attr('x1', (d) => x(d.pct_2014))
      .transition(this.t()).attr('x2', (d) => x(d.pct_2024)).style('opacity', (d) => (on(d) ? 1 : 0.3));
    this.join('o', A, key, 'circle').attr('cx', (d) => x(d.pct_2014)).attr('cy', cy).attr('r', 7).attr('fill', 'var(--bg)').attr('stroke', 'var(--sub)').attr('stroke-width', 2)
      .transition(this.t()).style('opacity', (d) => (on(d) ? 1 : 0.35));
    this.join('n', A, key, 'circle').attr('cy', cy).attr('r', 8).attr('fill', clr).attr('cx', (d) => x(d.pct_2014))
      .transition(this.t()).attr('cx', (d) => x(d.pct_2024)).style('opacity', (d) => (on(d) ? 1 : 0.35));
    this.join('l14', A, key, 'text').attr('class', 'l14 q').attr('text-anchor', (d) => (up(d) ? 'end' : 'start'))
      .attr('x', (d) => x(d.pct_2014) + (up(d) ? -12 : 12)).attr('y', (d) => cy(d) + 5).text((d) => (narrow ? pc(d.pct_2014) : `2014: ${pc(d.pct_2014)}`))
      .transition(this.t()).style('opacity', (d) => (on(d) ? 1 : 0));
    this.join('l24', A, key, 'text').attr('class', 'l24').style('font-weight', 600).attr('text-anchor', (d) => (up(d) ? 'start' : 'end'))
      .attr('x', (d) => x(d.pct_2024) + (up(d) ? 13 : -13)).attr('y', (d) => cy(d) + 5).text((d) => pc(d.pct_2024))
      .transition(this.t()).style('opacity', (d) => (on(d) ? 1 : 0.35));
  }
}
