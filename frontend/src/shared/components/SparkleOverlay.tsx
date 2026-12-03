import React, { useEffect, useState } from 'react';

interface SparkleBurst {
  id: number;
  x: number;
  y: number;
  particles: Array<{
    dx: number;
    dy: number;
    size: number;
    kind: 'star' | 'dot';
    delay: number;
  }>;
}

export const SparkleOverlay: React.FC = () => {
  const [bursts, setBursts] = useState<SparkleBurst[]>([]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;

    let counter = 0;
    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const id = ++counter;
      const particles = Array.from({ length: 6 }, (_, idx) => {
        const angle = (Math.PI * 2 * idx) / 6 + (Math.random() * 0.45 - 0.22);
        const distance = 14 + Math.random() * 20;
        return {
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance,
          size: idx % 2 === 0 ? 11 : 5,
          kind: idx % 2 === 0 ? ('star' as const) : ('dot' as const),
          delay: idx * 18,
        };
      });

      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY, particles }]);

      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 650);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  if (bursts.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {bursts.map((burst) =>
        burst.particles.map((p, idx) => (
          <span
            key={`${burst.id}-${idx}`}
            className="mika-sparkle-particle"
            style={
              {
                left: `${burst.x}px`,
                top: `${burst.y}px`,
                '--tx': `${p.dx}px`,
                '--ty': `${p.dy}px`,
                animationDelay: `${p.delay}ms`,
              } as React.CSSProperties
            }
          >
            {p.kind === 'star' ? (
              <svg
                width={p.size}
                height={p.size}
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z"
                  fill="var(--brand-golden-star)"
                  stroke="var(--text-main)"
                  strokeWidth="1"
                />
              </svg>
            ) : (
              <span
                className="block rounded-full"
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: 'var(--brand-golden-star)',
                  boxShadow: '0 0 6px var(--brand-golden-star)',
                }}
              />
            )}
          </span>
        ))
      )}
    </div>
  );
};
