import { Component, inject } from '@angular/core';
import { DataService } from './core/data.service';
import { LanguageService } from './core/language.service';
import { ExplorerSection } from './sections/explorer/explorer-section';
import { SiteFooter } from './sections/footer/site-footer';
import { FutureSection } from './sections/future/future-section';
import { Hero } from './sections/hero/hero';
import { MethodsSection } from './sections/methods/methods-section';
import { StorySection } from './sections/story/story-section';

/**
 * Page shell. Sections use attribute selectors (<section appStory>) so the DOM is the
 * prototype's DOM, with no extra wrapper elements to break the CSS grid or position: sticky.
 * Data sections render once story.json has loaded and get it as an input: they don't fetch it themselves.
 */
@Component({
  selector: 'app-root',
  imports: [Hero, StorySection, FutureSection, ExplorerSection, MethodsSection, SiteFooter],
  template: `
    <header appHero class="wrap hero"></header>
    <main>
      @if (data.story(); as story) {
        <section appStory class="wrap story" aria-label="Scrolling story" [story]="story"></section>
        <section appFuture class="band" id="future" [story]="story"></section>
        <section appExplorer class="band" id="explore" [story]="story"></section>
        <section appMethods class="band" id="methods" [story]="story"></section>
      } @else if (data.resource.error()) {
        <p class="wrap lead" role="alert">{{ i18n.t('load_error') }}</p>
      }
    </main>
    <footer appFooter class="wrap"></footer>
  `,
})
export class App {
  protected readonly data = inject(DataService);
  protected readonly i18n = inject(LanguageService);
}
