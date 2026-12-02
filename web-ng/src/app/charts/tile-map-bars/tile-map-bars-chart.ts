import { Component, input } from '@angular/core';
import { min, scaleBand, scaleLinear } from 'd3';
import { Region, RegionId } from '../../core/story.model';
import { D3Chart } from '../d3-chart';

/**
 * Schematic tile map that morphs into a ranked diverging bar chart.
 * The same <rect> per region moves from its tile to its bar: that's the keyed join at work.
 * Step 0 = map, step ≥ 1 = bars. `highlight` dims every region not in the list.
 */
@Component({ selector: '[appTileMapBars]', template: '' })
export class TileMapBarsChart extends D3Chart {
  readonly regions = input.required<Region[]>();
  readonly highlight = input<RegionId[] | null>(null);

  protected draw(s: number, W: number, H: number): void {
    const { name, pfmt, sfmt } = this.i18n, ka = this.i18n.lang() === 'ka';
    const R = this.regions(), hi = this.highlight();
    const narrow = W < 520, c0 = min(R, (r) => r.tile_col) ?? 0;
    const ts = Math.min((W - 8) / 5, (H - 8) / 3), gap = Math.max(4, ts * 0.06), ox = (W - ts * 5) / 2, oy = (H - ts * 3) / 2;
    const sorted = [...R].sort((a, b) => b.change_pct - a.change_pct);
    const LW = narrow ? 112 : 168, VW = narrow ? 64 : 120, m = { t: 8, b: 8 };
    const x = scaleLinear([-12, 22], [LW + 8, W - VW]);
    const yb = scaleBand(sorted.map((r) => r.region_id), [m.t, H - m.b]).padding(0.28);
    const by = (r: Region) => yb(r.region_id) ?? 0;
    const op = (r: Region) => (s === 0 ? Math.min(1, 0.2 + (Math.abs(r.change_pct) / 21) * 0.8) : hi && !hi.includes(r.region_id) ? 0.25 : 1);
    const dim = (r: Region) => (s ? (hi && !hi.includes(r.region_id) ? 0.45 : 1) : 0);

    this.join('zero', [0], (d) => d, 'line').attr('stroke', 'var(--ink)').transition(this.t())
      .attr('x1', x(0)).attr('x2', x(0)).attr('y1', m.t).attr('y2', H - m.b).style('opacity', s ? 1 : 0);
    this.join('r', R, (d) => d.region_id).attr('fill', (d) => (d.change_abs > 0 ? 'var(--grow)' : 'var(--loss)'))
      .transition(this.t()).attr('rx', s ? 0 : 6)
      .attr('x', (d) => (s ? x(Math.min(0, d.change_pct)) : ox + (d.tile_col - c0) * ts + gap / 2))
      .attr('y', (d) => (s ? by(d) : oy + d.tile_row * ts + gap / 2))
      .attr('width', (d) => (s ? Math.abs(x(d.change_pct) - x(0)) : ts - gap))
      .attr('height', (d) => (s ? yb.bandwidth() : ts - gap)).attr('fill-opacity', op);
    const tileTxt = (d: Region) => (Math.abs(d.change_pct) > 9 ? 'var(--bg)' : 'var(--ink)');
    const tfs = ts < 90 ? (ka ? '9.5px' : '10.5px') : ka ? '11px' : '12px';
    this.join('tn', R, (d) => d.region_id, 'text').attr('class', 'tn nos').attr('text-anchor', 'middle').style('font-size', tfs).style('fill', tileTxt)
      .attr('x', (d) => ox + (d.tile_col - c0) * ts + ts / 2).attr('y', (d) => oy + d.tile_row * ts + ts / 2 - 4)
      .text((d) => (ts < 110 || ka ? name(d.region_id, 'tiny') : name(d.region_id, 'short').replace('-Javakheti', '-J.').replace('-Mtianeti', '-M.').replace('-Lechkhumi', '-L.')))
      .transition(this.t()).style('opacity', s ? 0 : 1);
    this.join('tv', R, (d) => d.region_id, 'text').attr('class', 'tv nos').attr('text-anchor', 'middle').style('font-weight', 600).style('font-size', ts < 90 ? '13px' : '16px').style('fill', tileTxt)
      .attr('x', (d) => ox + (d.tile_col - c0) * ts + ts / 2).attr('y', (d) => oy + d.tile_row * ts + ts / 2 + 16).text((d) => pfmt(d.change_pct))
      .transition(this.t()).style('opacity', s ? 0 : 1);
    this.join('bn', R, (d) => d.region_id, 'text').attr('class', 'bn').attr('x', 0).text((d) => name(d.region_id, narrow ? 'tiny' : 'short'))
      .transition(this.t()).attr('y', (d) => by(d) + yb.bandwidth() / 2 + 4).style('opacity', dim);
    this.join('bv', R, (d) => d.region_id, 'text').attr('class', 'bv').style('font-weight', 600)
      .text((d) => (hi && hi.includes(d.region_id) ? (narrow ? sfmt(d.change_abs) : `${pfmt(d.change_pct)} · ${sfmt(d.change_abs)}`) : pfmt(d.change_pct)))
      .attr('text-anchor', (d) => (d.change_pct < 0 ? 'end' : 'start'))
      .transition(this.t()).attr('x', (d) => (d.change_pct < 0 ? x(d.change_pct) - 6 : x(d.change_pct) + 6)).attr('y', (d) => by(d) + yb.bandwidth() / 2 + 4)
      .style('opacity', dim);
  }
}
