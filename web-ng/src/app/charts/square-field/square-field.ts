import { Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, afterRenderEffect, inject, input, signal } from '@angular/core';

export interface FieldSegment {
  /** Number of squares. */
  n: number;
  /** CSS custom property for the fill, e.g. '--grow'. Ignored when `stroke` is set. */
  fill?: string;
  alpha?: number;
  /** CSS custom property for an outline-only square (no fill). */
  stroke?: string;
}

/**
 * Canvas of small squares, one per unit (the hero's "1 square = 1,000 residents").
 * A canvas, not SVG: about 4,000 squares would be 4,000 DOM nodes.
 * Colours are CSS variables, resolved at draw time so light/dark mode stays correct.
 */
@Component({ selector: 'canvas[appSquareField]', template: '' })
export class SquareField {
  readonly segments = input.required<FieldSegment[]>();

  private readonly canvas = inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  /** Bumped by resize / colour-scheme changes, so the draw effect re-runs. */
  private readonly redraw = signal(0);

  constructor() {
    afterRenderEffect(() => {
      this.redraw();
      this.draw(this.segments());
    });

    // Browser-only observers start after the first render and are cleaned up on destroy.
    let cleanup: (() => void) | undefined;
    afterNextRender(() => {
      const bump = () => this.redraw.update((n) => n + 1);
      const ro = new ResizeObserver(bump);
      ro.observe(this.canvas);
      // Dark mode follows the OS setting (CSS light-dark()), with a `data-theme` override on <html>.
      const scheme = this.doc.defaultView!.matchMedia('(prefers-color-scheme: dark)');
      scheme.addEventListener('change', bump);
      const mo = new MutationObserver(bump);
      mo.observe(this.doc.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      cleanup = () => {
        ro.disconnect();
        mo.disconnect();
        scheme.removeEventListener('change', bump);
      };
    });
    inject(DestroyRef).onDestroy(() => cleanup?.());
  }

  /** Resolve a CSS variable (which may hold light-dark(...)) to a concrete colour. */
  private col(v: string): string {
    this.canvas.style.color = `var(${v})`;
    return getComputedStyle(this.canvas).color;
  }

  private draw(segments: FieldSegment[]): void {
    const field = this.canvas, W = field.clientWidth, H = field.clientHeight, dpr = devicePixelRatio || 1;
    if (!W || !H) return;
    field.width = W * dpr;
    field.height = H * dpr;
    const c = field.getContext('2d');
    if (!c) return;
    c.scale(dpr, dpr);
    c.clearRect(0, 0, W, H);
    const cells = segments.flatMap((seg, k) => Array<number>(seg.n).fill(k));
    const n = cells.length;
    if (!n) return;
    const step = Math.max(3, Math.floor(Math.sqrt((W * H) / n))), cols = Math.floor(W / step), rows = Math.ceil(n / cols);
    const sz = Math.max(2, step - (step > 6 ? 2 : 1)), offY = Math.max(0, (H - rows * step) / 2);
    const colours = segments.map((seg) => this.col(seg.stroke ?? seg.fill ?? '--ink'));
    cells.forEach((k, i) => {
      const x = (i % cols) * step, y = offY + Math.floor(i / cols) * step, seg = segments[k];
      if (seg.stroke) {
        c.strokeStyle = colours[k];
        c.lineWidth = 1;
        c.strokeRect(x + 0.5, y + 0.5, sz - 1, sz - 1);
        return;
      }
      c.globalAlpha = seg.alpha ?? 1;
      c.fillStyle = colours[k];
      c.fillRect(x, y, sz, sz);
      c.globalAlpha = 1;
    });
  }
}
