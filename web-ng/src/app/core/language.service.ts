import { DOCUMENT, DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { formatLocale } from 'd3';
import { CONTENT, HtmlKey, Lang, NameSize, UiKey } from './content';
import { DataService } from './data.service';
import { RegionId } from './story.model';

// Same number conventions as the prototype. The minus sign is U+2212, not a hyphen.
// Georgian: comma for decimals and a NO-BREAK SPACE (U+00A0) for thousands, so "3 929 581"
// never wraps across two lines. Written as an escape because it looks identical to a normal space.
const LOCALES = {
  en: formatLocale({ decimal: '.', thousands: ',', grouping: [3], currency: ['', ''], minus: '−' }),
  ka: formatLocale({ decimal: ',', thousands: ' ', grouping: [3], currency: ['', ''], minus: '−' }),
};

const langFromHash = (hash: string): Lang => (hash === '#ka' ? 'ka' : 'en');

/**
 * EN/KA switching at runtime. Not @angular/localize: that builds one bundle per language and
 * needs a page load to switch. Here the language is one signal. Everything that reads it
 * (computed values, templates, chart effects) updates on its own when it changes.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly doc = inject(DOCUMENT);
  private readonly data = inject(DataService);

  /** `#ka` in the URL picks Georgian, so a Georgian link can be shared. */
  readonly lang = signal<Lang>(langFromHash(this.doc.location.hash));
  readonly copy = computed(() => CONTENT[this.lang()]);
  private readonly loc = computed(() => LOCALES[this.lang()]);

  constructor() {
    effect(() => {
      // <html lang> switches the :lang(ka) CSS rules and tells screen readers which voice to use.
      this.doc.documentElement.lang = this.lang();
    });
    const win = this.doc.defaultView;
    if (win) {
      const onHash = () => this.lang.set(langFromHash(win.location.hash));
      win.addEventListener('hashchange', onHash);
      inject(DestroyRef).onDestroy(() => win.removeEventListener('hashchange', onHash));
    }
  }

  toggle(): void {
    const next: Lang = this.lang() === 'ka' ? 'en' : 'ka';
    this.lang.set(next);
    this.doc.location.hash = next; // same as the prototype: '#en' or '#ka'
  }

  // Arrow functions, so chart code can destructure them (`const { t, fmt } = this.i18n`).

  /** UI string with {placeholders} filled in. */
  t = (key: UiKey, params: Record<string, string | number> = {}): string =>
    this.copy().ui[key].replace(/\{(\w+)\}/g, (_, v: string) => String(params[v]));

  /** Page copy that may contain markup (<h2>, <span class="num">). Bound with [innerHTML]. */
  html = (key: HtmlKey): string => this.copy().html[key];

  /** 3,929,581 / 3 929 581 */
  fmt = (v: number): string => this.loc().format(',')(v);
  /** Signed: +215,777 / −117,044 */
  sfmt = (v: number): string => this.loc().format('+,')(v);
  /** Signed percent with one decimal: +5.8% / −7,4% */
  pfmt = (v: number): string =>
    (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', this.lang() === 'ka' ? ',' : '.') + '%';

  /** Region name. 'full' comes from story.json; 'short' and 'tiny' are chart labels from content/*.json. */
  name = (id: RegionId, size: NameSize): string => {
    if (size === 'full') {
      const r = this.data.story()?.regions.find((x) => x.region_id === id);
      return r ? (this.lang() === 'ka' ? r.region_ka : r.region_en) : id;
    }
    return this.copy().names[size][id];
  };
}
