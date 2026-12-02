import { Component, inject } from '@angular/core';
import { LanguageService } from '../../core/language.service';

/** Credit line. The copy contains a link, so it's bound as HTML (Angular sanitizes it). */
@Component({
  selector: 'footer[appFooter]',
  template: '',
  host: { '[innerHTML]': 'i18n.html("foot")' },
})
export class SiteFooter {
  protected readonly i18n = inject(LanguageService);
}
