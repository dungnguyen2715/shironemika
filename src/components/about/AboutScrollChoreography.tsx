import React, { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

type RevealDirection = 'up' | 'left' | 'right' | 'scale';

interface ScrollRevealProps {
  children: ReactNode;
  direction?: RevealDirection;
  delayMs?: number;
  className?: string;
}

/**
 * Scroll-triggered editorial entrance wrapper using IntersectionObserver.
 * Keeps initial fallback readable and collapses cleanly under prefers-reduced-motion.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  direction = 'up',
  delayMs = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || revealed || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <div
      ref={ref}
      data-direction={direction}
      data-revealed={revealed ? 'true' : 'false'}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`about-reveal ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Updates `--scroll-drift` (-1..1) on a foreground element as it crosses the viewport,
 * giving subtle depth above the stationary Fixed Global Backdrop on desktop.
 */
export function useScrollDrift<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { minWidth = 1024 }: { minWidth?: number } = {}
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (motionQuery.matches || window.innerWidth < minWidth) {
        el.style.setProperty('--scroll-drift', '0');
        return;
      }
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const total = vh + rect.height;
      const p = total > 0 ? Math.min(Math.max((vh - rect.top) / total, 0), 1) : 0.5;
      const drift = (p - 0.5) * 2;
      el.style.setProperty('--scroll-drift', drift.toFixed(4));
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    motionQuery.addEventListener?.('change', update);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motionQuery.removeEventListener?.('change', update);
    };
  }, [ref, minWidth]);
}

/**
 * Thin Golden Star scroll-progress hairline across the top of the About page.
 */
export const AboutScrollProgressRail: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (motionQuery.matches) {
        el.style.transform = 'scaleX(0)';
        return;
      }
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      el.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[var(--accent)] shadow-[0_0_8px_var(--star-glow)] will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};
