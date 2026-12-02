import { Injectable, computed } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Story } from './story.model';

/**
 * Loads story.json, the only data source.
 * etl/build_story_data.py writes it straight to web-ng/public/data/story.json, which Angular serves
 * as /data/story.json. So the app reads the exact file the Python checks ran on.
 * The relative URL resolves against <base href>, so it works under /georgia-grew/ on GitHub Pages too.
 */
@Injectable({ providedIn: 'root' })
export class DataService {
  // httpResource (stable in Angular 22) exposes value / isLoading / error as signals,
  // so templates can show loading and error states without subscriptions.
  readonly resource = httpResource<Story>(() => 'data/story.json');

  /** The story once loaded, otherwise undefined. */
  readonly story = computed(() => (this.resource.hasValue() ? this.resource.value() : undefined));
}
