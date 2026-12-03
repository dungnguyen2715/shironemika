import React, { useRef, useState } from 'react';
import { StarOrnament } from '@/shared/components/ArtPlaceholders';
import { useApp } from '@/shared/context/AppContext';

export interface ArchVisualStage {
  id: string;
  code: string;
  label: string;
  jpLabel: string;
  imageSrc: string;
  imageAlt: string;
  objectPosition?: 'top' | 'center';
}

interface HeroExhibitionArchProps {
  stages?: ArchVisualStage[];
  activeIndex?: number;
  onSelectStage?: (index: number) => void;
  characterImageSrc?: string;
  characterImageAlt?: string;
  className?: string;
}

/**
 * Interactive Architectural Moon-Gate Exhibition Window for Shirone Mika.
 * Supports smooth cross-fade switching between character/worldview visual stages
 * triggered by page scroll or pointer hover, plus subtle 3D tilt on mouse move.
 */
export const HeroExhibitionArch: React.FC<HeroExhibitionArchProps> = ({
  stages,
  activeIndex = 0,
  onSelectStage,
  characterImageSrc,
  characterImageAlt,
  className = '',
}) => {
  const { lang, theme } = useApp();
  const isDark = theme === 'dark';
  const frameRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const resolvedStages: ArchVisualStage[] =
    stages && stages.length > 0
      ? stages
      : characterImageSrc
        ? [
          {
            id: 'default',
            code: '00',
            label: 'SHIRONE MIKA · KEY VISUAL',
            jpLabel: '星雪の序章',
            imageSrc: characterImageSrc,
            imageAlt: characterImageAlt || 'Shirone Mika Key Visual',
            objectPosition: 'top',
          },
        ]
        : [];

  const safeIndex = Math.min(Math.max(activeIndex, 0), Math.max(resolvedStages.length - 1, 0));
  const currentStage = resolvedStages[safeIndex];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({
      rx: -ny * 5.5,
      ry: nx * 6.5,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      ref={frameRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className={`relative flex flex-col items-center [perspective:900px] ${className}`}
    >
      {/* Synchronized Golden Aura Pulse Ring on Chapter / Character Change */}
      <span
        key={`aura-${safeIndex}`}
        aria-hidden="true"
        className="mika-arch-aura-pulse pointer-events-none absolute inset-0 -z-10 rounded-t-[999px] border-2 border-[var(--accent)]"
      />

      <div
        className="relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-t-[999px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl transition-transform duration-300 ease-out"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
        }}
      >
        {/* Cross-fading Stage Visuals */}
        {resolvedStages.length > 0 ? (
          resolvedStages.map((stage, idx) => {
            const isActive = idx === safeIndex;
            return (
              <img
                key={stage.id}
                src={stage.imageSrc}
                alt={stage.imageAlt}
                aria-hidden={!isActive}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out ${stage.objectPosition === 'center' ? 'object-center' : 'object-top'
                  } ${isActive ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
              />
            );
          })
        ) : (
          <div className="relative z-10 mt-auto mb-10 flex flex-col items-center justify-center px-6 text-center">
            <span className="inline-block h-10 w-[1px] bg-[var(--border-strong)]" />
            <p className="font-jp mt-4 text-sm tracking-[0.34em] text-[var(--text-main)]">
              星雪の序章
            </p>
            <p className="mt-2 max-w-[190px] text-[10px] leading-relaxed tracking-[0.14em] uppercase text-[var(--text-muted)]">
              {lang === 'vi' ? 'Vị trí Key Visual chính thức' : 'Official Key Visual Stage'}
            </p>
          </div>
        )}

        {/* Inner Hairline Arch Frame & Floating Chapter Stamp */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-10 m-3 mb-0 flex flex-1 flex-col items-center justify-between rounded-t-[999px] border border-b-0 border-[var(--border-strong)]/45 pt-4 pb-3"
        >
          <StarOrnament size={12} className="text-[var(--accent)] drop-shadow-sm" />
          {currentStage && (
            <span className={`font-jp ${isDark ? 'bg-[#35234F]/85' : 'bg-[#202A56]/80'} px-2.5 py-0.5 text-[10px] tracking-[0.22em] text-[#F7E4A4] backdrop-blur-xs`}>
              {currentStage.jpLabel}
            </span>
          )}
        </div>

        {/* Interactive Contrast Plinth with Stage Dots */}
        <div className="relative z-10 flex items-center justify-between gap-2 border-t border-[var(--accent)] bg-[var(--bg-contrast)] px-3.5 py-2.5 text-[9px] font-semibold tracking-[0.16em] uppercase text-[var(--text-contrast)]">
          <span className="inline-flex min-w-0 flex-1 items-center gap-1.5">
            <span className="shrink-0 bg-[var(--accent)] px-1.5 py-0.5 text-[var(--accent-ink)]">
              {currentStage ? currentStage.code : '✦❄'}
            </span>
            <span className="truncate">
              {currentStage ? currentStage.label : 'SHIRONE MIKA'}
            </span>
          </span>

          {resolvedStages.length > 1 && onSelectStage && (
            <div className="flex items-center gap-1" role="tablist" aria-label="Stage selector">
              {resolvedStages.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIndex}
                  aria-label={st.label}
                  onMouseEnter={() => onSelectStage(idx)}
                  onClick={() => onSelectStage(idx)}
                  className={`h-2 cursor-pointer transition-all ${idx === safeIndex
                    ? 'w-5 bg-[var(--accent)]'
                    : 'w-2 bg-[var(--text-contrast-muted)]/45 hover:bg-[var(--text-contrast)]'
                    }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
