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
 * Clean Architectural Moon-Gate Exhibition Window for Shirone Mika's key visual.
 * Opens transparently onto the 3D Moonlit Sky without overlapping circle noise
 * or fake character silhouettes.
 */
export const HeroExhibitionArch: React.FC<HeroExhibitionArchProps> = ({
  characterImageSrc,
  characterImageAlt,
  className = '',
}) => {
  const { lang } = useApp();

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div className="relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-t-[999px] border border-[var(--border-strong)] bg-transparent">
        {/* Subtle Inner Hairline Arch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 bottom-11 rounded-t-[999px] border border-[var(--border-hairline)]"
        />

        {/* Top Zenith Star */}
        <div className="relative z-10 flex flex-col items-center pt-8">
          <StarOrnament size={13} className="text-[var(--accent)]" />
          <span className="mt-2 text-[9px] font-semibold tracking-[0.28em] uppercase text-[var(--text-muted)]">
            NOCTURNE ARCHIVE
          </span>
        </div>

        {/* Center: Official Artwork Slot OR Quiet Monograph Seal */}
        {characterImageSrc ? (
          <img
            src={characterImageSrc}
            alt={characterImageAlt || 'Shirone Mika Official Key Visual'}
            className="relative z-10 mx-auto max-h-full w-auto object-contain px-4"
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

        {/* Grounded Contrast Base Plinth */}
        <div className="relative z-10 flex items-center justify-between border-t border-[var(--accent)] bg-[var(--bg-contrast)] px-5 py-2.5 text-[9px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast)]">
          <span className="bg-[var(--accent)] px-1.5 py-0.5 text-[var(--accent-ink)]">
            ✦❄
          </span>
          <span>SHIRONE MIKA · 2023.07.25</span>
        </div>
      </div>
    </div>
  );
};
