import { DOCUMENT, InjectionToken, inject } from '@angular/core';

/**
 * Chart transition length in ms: 750, or 0 when the user asks for reduced motion.
 * Read once at startup, as in the prototype. An injection token, so tests can provide 0.
 */
export const MOTION_MS = new InjectionToken<number>('MOTION_MS', {
  providedIn: 'root',
  factory: () => {
    const win = inject(DOCUMENT).defaultView;
    return win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 750;
  },
});
