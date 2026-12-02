import { Component, input } from '@angular/core';
import { max, scaleBand, scaleLinear, sum } from 'd3';
import { CitizenshipGroup, ForeignGroup } from '../../core/story.model';
import { D3Chart } from '../d3-chart';

/**
 * Step 0: one 100% stacked bar of the 2024 population by citizenship.
 * Step 1: horizontal bars of the largest foreign-citizen groups.
 */
@Component({ selector: '[appShareBars]', template: '' })
export class ShareBarsChart extends D3Chart {
  readonly groups = input.required<CitizenshipGroup[]>();
  readonly top = input.required<ForeignGroup[]>();

  protected draw(s: number, W: number, H: number): void {
    const { t: T, fmt, pfmt } = this.i18n, ka = this.i18n.lang() === 'ka';
    const C = this.groups(), tot = sum(C, (d) => d.persons), narrow = W < 520;
    let acc = 0;
    const segs = C.map((d, i) => {
      const a = acc;
      acc += d.persons;
      return { ...d, a, i };
    });
    const xs = scaleLinear([0, tot], [0, W - 2]), bh = Math.min(64, H * 0.14), by = H * 0.32;
    const fills = ['var(--muted)', 'var(--grow)', 'var(--sub)'];
    const share = (v: number) => pfmt(v).replace('+', '');
    this.join('seg', segs, (d) => d.group).attr('y', by).attr('height', bh).attr('fill', (d) => fills[d.i])
      .transition(this.t()).attr('x', (d) => xs(d.a)).attr('width', (d) => Math.max(1, xs(d.persons))).style('opacity', s ? 0 : 1);
    const labs = [
      { k: 'a', t: narrow ? `${T('l_cit')}: ${fmt(C[0].persons)}` : `${T('l_cit')} · ${fmt(C[0].persons)} (${share(C[0].share_pct)})`, x: 0, a: 'start', y: by + bh + 26 },
      { k: 'b', t: `${T('l_for')} · ${fmt(C[1].persons)} (${share(C[1].share_pct)})`, x: W - 2, a: 'end', y: by - 14 },
      { k: 'c', t: `${T('l_ni')} · ${fmt(C[2].persons)}`, x: W - 2, a: 'end', y: by + bh + (narrow ? 48 : 26) },
    ];
    this.join('cl', labs, (d) => d.k, 'text').attr('class', (_d, i) => (i === 2 ? 'cl q' : 'cl')).style('font-weight', (_d, i) => (i === 1 ? 600 : 400))
      .attr('x', (d) => d.x).attr('y', (d) => d.y).attr('text-anchor', (d) => d.a)
      .text((d) => d.t).transition(this.t()).style('opacity', s ? 0 : 1);

    const F = this.top(), LW = narrow ? 92 : 120;
    const x = scaleLinear([0, max(F, (d) => d.persons) ?? 0], [LW, W - 70]);
    const y = scaleBand(F.map((d) => d.citizenship), [24, H - 24]).padding(0.3);
    const fy = (d: ForeignGroup) => (y(d.citizenship) ?? 0) + y.bandwidth() / 2 + 5;
    const key = (d: ForeignGroup) => d.citizenship;
    this.join('fb', F, key).attr('x', LW).attr('y', (d) => y(d.citizenship) ?? 0).attr('height', y.bandwidth()).attr('fill', 'var(--grow)')
      .transition(this.t()).attr('width', (d) => (s ? x(d.persons) - LW : 0));
    this.join('fn', F, key, 'text').attr('class', 'fn').attr('x', 0).attr('y', fy).text((d) => (ka ? d.citizenship_ka : d.citizenship))
      .transition(this.t()).style('opacity', s ? 1 : 0);
    this.join('fv', F, key, 'text').attr('class', 'fv').style('font-weight', 600).attr('x', (d) => x(d.persons) + 8).attr('y', fy).text((d) => fmt(d.persons))
      .transition(this.t()).style('opacity', s ? 1 : 0);
  }
}
