import { DOCUMENT, DestroyRef, Signal, inject, signal } from '@angular/core';

/**
 * A media query as a signal, e.g. viewportMatches('(max-width: 599px)').
 * Call it in an injection context (a constructor or field initializer). The listener is removed on destroy.
 */
export function viewportMatches(query: string): Signal<boolean> {
  const mql = inject(DOCUMENT).defaultView?.matchMedia?.(query);
  const matches = signal(mql?.matches ?? false);
  if (mql) {
    const onChange = (e: MediaQueryListEvent) => matches.set(e.matches);
    mql.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => mql.removeEventListener('change', onChange));
  }
  return matches.asReadonly();
}
