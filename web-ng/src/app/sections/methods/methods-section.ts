import { Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { Story } from '../../core/story.model';

/** Sources, data caveats and what's coming. Notes come from story.json, written by the pipeline. */
@Component({
  selector: 'section[appMethods]',
  template: `
    <div class="wrap cols">
      <div><h3>{{ i18n.html('m_src') }}</h3>
        <ul id="srclist">@for (s of sources(); track s.url) { <li><a [href]="s.url">{{ s.name }}</a></li> }</ul>
      </div>
      <div><h3>{{ i18n.html('m_notes') }}</h3>
        <ul id="notes">@for (n of notes(); track $index) { <li>{{ n }}</li> }</ul>
      </div>
      <div><h3>{{ i18n.html('m_next') }}</h3><ul [innerHTML]="i18n.html('coming')"></ul></div>
    </div>
  `,
})
export class MethodsSection {
  readonly story = input.required<Story>();
  protected readonly i18n = inject(LanguageService);
  protected readonly sources = computed(() => Object.values(this.story().meta.sources));
  protected readonly notes = computed(() => (this.i18n.lang() === 'ka' ? this.story().meta.notes_ka : this.story().meta.notes));
}
