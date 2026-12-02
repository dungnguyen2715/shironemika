import React from 'react';
import { StarOrnament } from '@/components/ArtPlaceholders';
import { useApp } from '@/context/AppContext';

interface HeroExhibitionArchProps {
  /** Drop in Mika's transparent PNG/WebP key visual URL later without changing layout */
  characterImageSrc?: string;
  characterImageAlt?: string;
  className?: string;
}

/**
 * Architectural Moon-Gate Exhibition Window for Shirone Mika's key visual.
 * Displays the mock character illustration cleanly inside the rounded arch frame
 * (easy to swap for Mika's official transparent PNG later).
 */
export const HeroExhibitionArch: React.FC<HeroExhibitionArchProps> = ({
  characterImageSrc,
  characterImageAlt,
  className = '',
}) => {
  const { lang } = useApp();

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div className="relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-t-[999px] border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
        {/* Character Illustration Layer */}
        {characterImageSrc ? (
          <img
            src={characterImageSrc}
            alt={characterImageAlt || 'Shirone Mika Mock Key Visual'}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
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

        {/* Subtle Inner Hairline Arch Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-10 m-3 mb-0 flex flex-1 flex-col items-center rounded-t-[999px] border border-b-0 border-[var(--border-strong)]/45 pt-4"
        >
          <StarOrnament size={12} className="text-[var(--accent)] drop-shadow-sm" />
        </div>

        {/* Grounded Contrast Base Plinth */}
        <div className="relative z-10 flex items-center justify-between border-t border-[var(--accent)] bg-[var(--bg-contrast)] px-4 py-2.5 text-[9px] font-semibold tracking-[0.2em] uppercase text-[var(--text-contrast)]">
          <span className="bg-[var(--accent)] px-1.5 py-0.5 text-[var(--accent-ink)]">
            ✦❄
          </span>
          <span>
            {characterImageSrc
              ? lang === 'vi'
                ? 'SHIRONE MIKA · MOCK ART'
                : 'SHIRONE MIKA · MOCK ART'
              : 'SHIRONE MIKA · 2023.07.25'}
          </span>
        </div>
      </div>
    </div>
  );
};
