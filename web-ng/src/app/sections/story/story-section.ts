import { Component, ElementRef, afterRenderEffect, computed, inject, input, viewChildren } from '@angular/core';
import { ChartFrame } from '../../charts/chart-frame/chart-frame';
import { STEPS } from '../../core/content';
import { LanguageService } from '../../core/language.service';
import { ScrollService } from '../../core/scroll.service';
import { Story } from '../../core/story.model';

/**
 * The scrollytelling block: text steps on the left, the sticky chart on the right
 * (on phones the chart is pinned on top and the steps scroll over it, all in CSS).
 * Data flow: ScrollService.activeStep → current step → ChartFrame's scene + sub-step inputs.
 */
@Component({
  selector: 'section[appStory]',
  imports: [ChartFrame],
  template: `
    <div appChartFrame [story]="story()" [scene]="current().scene" [step]="current().s"></div>
    <div class="steps">
      @for (st of steps; track st.key; let i = $index) {
        <div class="step" #stepEl [class.on]="active() === i"><div [innerHTML]="i18n.html(st.key)"></div></div>
      }
    </div>
  `,
})
export class StorySection {
  readonly story = input.required<Story>();

  protected readonly i18n = inject(LanguageService);
  private readonly scroll = inject(ScrollService);
  protected readonly steps = STEPS;
  protected readonly active = this.scroll.activeStep;
  protected readonly current = computed(() => STEPS[this.active()]);
  private readonly stepEls = viewChildren<ElementRef<HTMLElement>>('stepEl');

  constructor() {
    // afterRenderEffect: the steps must be in the DOM before we can observe them.
    // onCleanup disconnects the observer if the step list changes or the section is destroyed.
    afterRenderEffect((onCleanup) => {
      const els = this.stepEls().map((e) => e.nativeElement);
      if (els.length) onCleanup(this.scroll.observe(els));
    });
  }
}
