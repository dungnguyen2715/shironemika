import React from 'react';
import { useApp } from '@/shared/context/AppContext';
import { MOCK_MEDIA } from '@/shared/data/mockMedia';
import type { ProductCategory } from '@/shared/types';

export const StarOrnament: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 16,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 1.2L14.4 9.6L22.8 12L14.4 14.4L12 22.8L9.6 14.4L1.2 12L9.6 9.6L12 1.2Z"
      fill="currentColor"
    />
  </svg>
);

export const AnimeCornerReticles: React.FC<{ contrast?: boolean }> = ({ contrast = false }) => {
  const color = contrast ? 'border-[var(--accent)]' : 'border-[var(--border-strong)]';
  return (
    <>
      <span aria-hidden="true" className={`pointer-events-none absolute top-2.5 left-2.5 z-20 h-3.5 w-3.5 border-t-2 border-l-2 ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute top-2.5 right-2.5 z-20 h-3.5 w-3.5 border-t-2 border-r-2 ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-2.5 left-2.5 z-20 h-3.5 w-3.5 border-b-2 border-l-2 ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-2.5 right-2.5 z-20 h-3.5 w-3.5 border-b-2 border-r-2 ${color}`} />
    </>
  );
};

export const CharacterPortraitPlaceholder: React.FC<{
  variant?: 'hero' | 'about';
  transparentStage?: boolean;
  className?: string;
}> = ({ variant = 'hero', transparentStage = false, className = '' }) => {
  const { t, theme } = useApp();

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden border border-[var(--border-strong)] ${
        transparentStage ? 'bg-[var(--bg-elevated)]/75' : 'bg-[var(--bg-elevated)]'
      } ${className}`}
    >
      {/* Solid Contrast Top Bar inside Artwork Stage */}
      <div className="relative z-10 flex items-center justify-between bg-[var(--bg-contrast)] px-4 py-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast)]">
        <span className="flex items-center gap-2">
          <span className="inline-flex h-4 w-4 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
            <StarOrnament size={10} />
          </span>
          <span>KEY VISUAL · 白音ミカ</span>
        </span>
        <span className="bg-[var(--accent)] px-1.5 py-0.5 text-[var(--accent-ink)]">
          {theme === 'light' ? 'STARLIGHT' : 'GALAXY'}
        </span>
      </div>

      {/* Character Illustration Image */}
      <div className="relative flex-1 overflow-hidden bg-[var(--bg-page)]">
        <AnimeCornerReticles />
        <img
          src={MOCK_MEDIA.characterKeyVisual}
          alt={t('landing.artworkLabel')}
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Bottom Architectural Label Plate */}
      <div className="relative z-10 border-t border-[var(--border-strong)] bg-[var(--bg-contrast)] px-4 py-2.5 text-[var(--text-contrast)]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase">
            {variant === 'hero' ? t('landing.artworkLabel') : 'Shirone Mika · Mock Key Visual'}
          </p>
          <span className="font-jp bg-[var(--accent)] px-1.5 py-0.5 text-[11px] text-[var(--accent-ink)]">✦❄</span>
        </div>
        <p className="mt-0.5 text-[11px] text-[var(--text-contrast-muted)]">
          {t('common.placeholderNote')}
        </p>
      </div>
    </div>
  );
};

export const ProductVisualPlaceholder: React.FC<{
  category: ProductCategory;
  imageCode: string;
  label: string;
  className?: string;
}> = ({ category, imageCode, label, className = '' }) => {
  const jpCategoryMap: Record<ProductCategory, string> = {
    albums: '音楽アルバム',
    standee: 'アクリルスタンド',
    prints: 'アートプリント',
    keychains: 'キーホルダー',
  };

  const resolvedSrc = imageCode.startsWith('/') || /^https?:\/\//i.test(imageCode) || imageCode.startsWith('data:image/')
    ? imageCode
    : MOCK_MEDIA.merch[category];

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[var(--bg-elevated)] ${className}`}
    >
      {label ? <AnimeCornerReticles /> : null}

      <img
        src={resolvedSrc}
        alt={label || jpCategoryMap[category]}
        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
      />

      {/* Subtle Japanese Category Tag on full product cards */}
      {label ? (
        <span className="font-jp pointer-events-none absolute right-2.5 bottom-2.5 z-10 bg-[#202A56]/90 px-2 py-0.5 text-[10px] tracking-[0.16em] text-[#F7E4A4]">
          {jpCategoryMap[category]}
        </span>
      ) : null}
    </div>
  );
};
