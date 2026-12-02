// The story-specific glue between scroll steps and the generic chart components:
// what each sub-step highlights, and the title / source / data table shown around the chart.
// Ported from the `scenes` object in the prototype. Charts stay reusable because this lives here.
import { NameSize, SceneId } from '../core/content';
import { LanguageService } from '../core/language.service';
import { BridgeItem, Projection, Region, RegionId, Story } from '../core/story.model';
import { DivergingRow } from './diverging-bars/diverging-bars-chart';

export type TableData = [head: string[], rows: (string | number)[][]];

export interface SceneMeta {
  title: string;
  src: string;
  table: TableData;
}

/** Waterfall labels: region names, plus "8 other regions" and "Georgia, total". */
export function bridgeLabel(i18n: LanguageService) {
  return (b: BridgeItem, size: NameSize): string => {
    if (b.id === 'OTHER') return size === 'tiny' ? i18n.t('othersS') : i18n.t('others');
    if (b.id === 'GE') return size === 'tiny' ? i18n.t('ge') : i18n.t('geTotal');
    return i18n.name(b.id, size);
  };
}

export const regionHighlight = (s: number): RegionId[] | null => (s === 2 ? ['SZ', 'IM'] : null);

const MUNI_SETS: (string[] | null)[] = [null, ['Batumi', 'Khulo', 'Shuakhevi'], ['Tkibuli', 'Tskaltubo', 'Tsageri'], ['Kazbegi', 'Lentekhi']];
export const muniHighlight = (s: number): string[] | null => MUNI_SETS[s] ?? null;

/** Step 2 narrows to the regions that shrank. */
export const compRows = (R: Region[], s: number): Region[] =>
  (s < 2 ? [...R] : R.filter((r) => r.change_abs <= 0)).sort((a, b) => b.change_abs - a.change_abs);
export const compHighlight = (s: number): RegionId[] | null => (s === 1 ? ['TB'] : s === 2 ? ['IM', 'SZ'] : null);

export const ageHighlight = (s: number): string[] => (s === 0 ? ['15-64', '65+'] : ['0-14']);

/** Step 0: the decade repeats (m = 1). Step 1: no migration (m = 0). Order stays by the m = 1 ranking. */
export const projRows = (P: Projection, s: number): DivergingRow[] =>
  [...P.regions]
    .sort((a, b) => b.chg_pct_m1 - a.chg_pct_m1)
    .map((r) => ({ id: r.region_id, value: s ? r.chg_pct_m0 : r.chg_pct_m1 }));

export function projHeading(story: Story, s: number, i18n: LanguageService): string {
  const P = story.projection, tot = s ? P.national.pop_2040_m0 : P.national.pop_2040_m1;
  return `${i18n.t('ge')} 2040: ${i18n.fmt(tot)} (${i18n.pfmt((tot / story.national.pop_2024 - 1) * 100)})`;
}

/** Title, source line and the accessible data table for a scene at a sub-step. */
export function sceneMeta(scene: SceneId, s: number, story: Story, i18n: LanguageService): SceneMeta {
  const { t: T, fmt, sfmt, pfmt, name } = i18n;
  const N = story.national, R = story.regions, ka = i18n.lang() === 'ka';
  const pct = (v: number) => pfmt(v).replace('+', '');
  switch (scene) {
    case 'bridge': {
      const label = bridgeLabel(i18n);
      return {
        title: T('t_bridge', { n: fmt(N.change_abs) }), src: T('s_census'),
        table: [[T('part'), T('change')], story.bridge.map((b) => [label(b, 'full'), sfmt(b.value)])],
      };
    }
    case 'regions':
      return {
        title: s === 0 ? T('t_map') : T('t_bars'), src: T('s_map'),
        table: [[T('region'), '2014', '2024', T('change'), '%'],
          [...R].sort((a, b) => b.change_pct - a.change_pct).map((r) => [name(r.region_id, 'full'), fmt(r.pop_2014), fmt(r.pop_2024), sfmt(r.change_abs), pfmt(r.change_pct)])],
      };
    case 'munis':
      return {
        title: T('t_munis'), src: T('s_munis'),
        table: [[T('muni'), T('region'), T('pct')],
          story.municipalities.map((d) => [ka ? d.municipality_ka : d.municipality_en, name(d.region_id, 'full'), pfmt(d.change_pct_2014_2024)])],
      };
    case 'comp':
      return {
        title: s === 2 ? T('t_comp2') : T('t_comp'), src: T('s_comp'),
        table: [[T('region'), T('nat'), T('mig'), T('total')],
          compRows(R, s).map((r) => [name(r.region_id, 'full'), sfmt(r.natural_2015_2024), sfmt(r.residual_2015_2024), sfmt(r.change_abs)])],
      };
    case 'urban':
      return {
        title: s === 0 ? T('t_ur') : T('t_us'), src: s === 0 ? T('s_census') : T('s_us'),
        table: s === 0
          ? [[T('settle'), '2014', '2024', T('change')], [
              [T('urban'), fmt(N.urban_2014), fmt(N.urban_2024), sfmt(N.urban_change)],
              [T('rural_'), fmt(N.rural_2014), fmt(N.rural_2024), sfmt(N.rural_change)]]]
          : [[T('census'), T('ushare')], story.urban_share.map((d) => [d.year, pct(d.urban_pct)])],
      };
    case 'age':
      return {
        title: T('t_age'), src: T('s_census'),
        table: [[T('ageg'), '2014', '2024'], story.ages.map((d) => [d.age_group.replace('-', '–'), pct(d.pct_2014), pct(d.pct_2024)])],
      };
    case 'cit':
      return {
        title: s === 0 ? T('t_cit') : T('t_fc'), src: T('s_cit'),
        table: s === 0
          ? [[T('group'), T('people')], story.citizenship.map((d, i) => [T((['l_cit', 'l_for', 'l_ni'] as const)[i]), fmt(d.persons)])]
          : [[T('citz'), T('people')], story.foreign_top5.map((d) => [ka ? d.citizenship_ka : d.citizenship, fmt(d.persons)])],
      };
    case 'proj':
      return {
        title: s === 0 ? T('t_proj') : T('t_proj0'), src: T('s_proj'),
        table: [[T('region'), '2024', '2040', '%'],
          story.projection.regions.map((r) => [name(r.region_id, 'full'), fmt(r.pop_2024), fmt(s ? r.pop_2040_m0 : r.pop_2040_m1), pfmt(s ? r.chg_pct_m0 : r.chg_pct_m1)])],
      };
  }
}
