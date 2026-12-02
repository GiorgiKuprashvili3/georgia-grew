import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

/**
 * Tracks which story step is active.
 *
 * Rule (same as the prototype): the active step is the last one whose top edge has passed a
 * trigger line, at 55% of the viewport height (72% on screens under 900px, where the chart
 * sits on top).
 *
 * The prototype measured all steps on every scroll frame. Here an IntersectionObserver watches
 * a 1px band at the trigger line. The browser calls back only when a step crosses that line,
 * and only then do we measure. The result is the same, with no layout reads on most frames.
 */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  private readonly win = inject(DOCUMENT).defaultView!;

  /** Index of the active step. */
  readonly activeStep = signal(0);

  /** Start watching these step elements. Returns a cleanup function. */
  observe(steps: readonly HTMLElement[]): () => void {
    let io: IntersectionObserver | undefined;
    const narrow = this.win.matchMedia('(max-width: 899px)');

    const triggerY = () => this.win.innerHeight * (narrow.matches ? 0.72 : 0.55);

    const pick = () => {
      const trig = triggerY();
      let k = 0;
      steps.forEach((el, i) => {
        if (el.getBoundingClientRect().top < trig) k = i;
      });
      this.activeStep.set(k); // signals skip no-op updates, so an unchanged k re-renders nothing
    };

    // rootMargin is in px, so rebuild the observer when the viewport height or breakpoint changes.
    const build = () => {
      io?.disconnect();
      const top = Math.round(triggerY());
      const bottom = Math.max(0, this.win.innerHeight - top - 1);
      io = new IntersectionObserver(pick, { rootMargin: `-${top}px 0px -${bottom}px 0px` });
      steps.forEach((el) => io!.observe(el));
    };

    build();
    pick();
    this.win.addEventListener('resize', build);
    narrow.addEventListener('change', build);
    return () => {
      io?.disconnect();
      this.win.removeEventListener('resize', build);
      narrow.removeEventListener('change', build);
    };
  }
}
