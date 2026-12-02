import { useEffect, type RefObject } from 'react';

interface ScrollProgressOptions {
  /** Minimum viewport width (px) before applying parallax motion. Defaults to 1024 (desktop). */
  minWidth?: number;
  /** Progress calculation mode: 'viewport' measures full crossing, 'sticky' measures sticky travel. */
  mode?: 'viewport' | 'sticky';
  /** Static CSS variable value when reduced motion or narrow screens disable parallax. */
  restingProgress?: number;
}

/**
 * Updates `--scroll-p` (0..1) and `--scroll-offset` (-0.5..0.5) directly on the container
 * element via requestAnimationFrame without triggering React re-renders during scroll.
 */
export function useScrollProgress<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { minWidth = 1024, mode = 'viewport', restingProgress = 0.5 }: ScrollProgressOptions = {}
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const applyResting = () => {
      el.style.setProperty('--scroll-p', String(restingProgress));
      el.style.setProperty('--scroll-offset', '0');
    };

    const computeAndSet = () => {
      rafId = 0;
      if (motionQuery.matches || window.innerWidth < minWidth) {
        applyResting();
        return;
      }

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      let progress: number;
      if (mode === 'sticky') {
        const travel = Math.max(rect.height - vh, 1);
        progress = Math.min(Math.max(-rect.top / travel, 0), 1);
      } else {
        const total = vh + rect.height;
        progress = total > 0 ? Math.min(Math.max((vh - rect.top) / total, 0), 1) : restingProgress;
      }

      const offset = progress - 0.5;
      el.style.setProperty('--scroll-p', progress.toFixed(4));
      el.style.setProperty('--scroll-offset', offset.toFixed(4));
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(computeAndSet);
    };

    computeAndSet();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    motionQuery.addEventListener?.('change', computeAndSet);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      motionQuery.removeEventListener?.('change', computeAndSet);
    };
  }, [ref, minWidth, mode, restingProgress]);
}
