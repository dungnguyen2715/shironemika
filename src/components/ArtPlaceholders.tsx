import React from 'react';
import { useApp } from '../context/AppContext';
import type { ProductCategory } from '../types';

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
      <span aria-hidden="true" className={`pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 border-t-2 border-l-2 ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute top-2.5 right-2.5 h-3.5 w-3.5 border-t-2 border-r-2 ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b-2 border-l-2 ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b-2 border-r-2 ${color}`} />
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
      {/* Subtle Anime Halftone Backdrop */}
      <div className="anime-halftone pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Solid Contrast Top Bar inside Artwork Stage */}
      <div className="relative z-10 flex items-center justify-between bg-[var(--bg-contrast)] px-4 py-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast)]">
        <span className="flex items-center gap-2">
          <StarOrnament size={10} className="text-[var(--accent)]" />
          <span>KEY VISUAL · 白音ミカ</span>
        </span>
        <span className="text-[var(--accent)]">
          {theme === 'light' ? 'STARLIGHT' : 'GALAXY'}
        </span>
      </div>

      {/* Vertical Japanese Editorial Stamp */}
      <div
        aria-hidden="true"
        className="anime-vertical-text font-jp pointer-events-none absolute top-14 right-3.5 z-10 flex items-center gap-2 text-[11px] tracking-[0.3em] text-[var(--text-muted)]"
      >
        <span>白音ミカ公式立ち絵</span>
      </div>

      {/* Main Layered Anime Illustration Placeholder */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-3">
        <AnimeCornerReticles />

        <svg
          viewBox="0 0 360 440"
          className="relative z-10 h-full max-h-[400px] w-full max-w-[320px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={t('landing.artworkLabel')}
        >
          {/* Celestial Astrolabe & Magic Ring */}
          <circle
            cx="180"
            cy="184"
            r="138"
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
          <circle
            cx="180"
            cy="184"
            r="116"
            stroke="var(--brand-golden-star)"
            strokeWidth="1.8"
            strokeDasharray="6 6"
          />
          <circle
            cx="180"
            cy="184"
            r="92"
            fill="var(--bg-contrast)"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1"
          />

          {/* Diagonal Architectural Contrast Ribbon */}
          <path
            d="M42 308L318 228L318 258L42 338Z"
            fill="var(--bg-contrast)"
            fillOpacity="0.12"
          />

          {/* Flowing Anime Hair Back Layer */}
          <path
            d="M114 146C88 188 80 264 94 336C116 322 128 294 134 252L114 146Z"
            fill="var(--bg-contrast)"
            fillOpacity="0.88"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M246 146C272 188 280 264 266 336C244 322 232 294 226 252L246 146Z"
            fill="var(--bg-contrast)"
            fillOpacity="0.88"
            stroke="currentColor"
            strokeWidth="1.4"
          />

          {/* Anime Cloak & Dress Silhouette */}
          <path
            d="M180 206C146 206 116 244 102 368H258C244 244 214 206 180 206Z"
            fill="var(--bg-contrast)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          {/* Collar & Golden Star Ribbon */}
          <path
            d="M150 212L180 248L210 212"
            fill="var(--bg-page)"
            stroke="var(--brand-golden-star)"
            strokeWidth="2"
          />
          <path
            d="M180 248L165 290L180 310L195 290L180 248Z"
            fill="var(--brand-golden-star)"
            stroke="currentColor"
            strokeWidth="1.1"
          />

          {/* Head & Anime Hair Bangs */}
          <ellipse
            cx="180"
            cy="152"
            rx="44"
            ry="49"
            fill="var(--bg-page)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M132 146C134 104 156 84 180 84C204 84 226 104 228 146C214 128 198 118 180 124C162 118 146 128 132 146Z"
            fill="var(--bg-page)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          {/* Star Hairpin */}
          <path
            d="M214 114L218 124L228 128L218 132L214 142L210 132L200 128L210 124L214 114Z"
            fill="var(--brand-golden-star)"
            stroke="currentColor"
            strokeWidth="1"
          />

          {/* Floating Halo Star */}
          <path
            d="M180 42L185 60L203 65L185 70L180 88L175 70L157 65L175 60L180 42Z"
            fill="var(--brand-golden-star)"
            stroke="currentColor"
            strokeWidth="1.1"
          />

          {/* Crystal Lantern */}
          <line x1="274" y1="224" x2="274" y2="262" stroke="currentColor" strokeWidth="1.3" />
          <path
            d="M274 262L292 284L274 312L256 284L274 262Z"
            fill="var(--brand-golden-star)"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <circle cx="274" cy="284" r="5" fill="var(--bg-contrast)" />

          {/* Constellation Points */}
          <circle cx="72" cy="116" r="3" fill="var(--brand-golden-star)" />
          <circle cx="94" cy="90" r="2" fill="currentColor" fillOpacity="0.55" />
          <line x1="72" y1="116" x2="94" y2="90" stroke="currentColor" strokeOpacity="0.3" />
          <circle cx="294" cy="138" r="3.5" fill="var(--brand-golden-star)" />

          {/* Baseline Frame */}
          <line x1="36" y1="368" x2="324" y2="368" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </div>

      {/* Bottom Architectural Label Plate */}
      <div className="relative z-10 border-t border-[var(--border-strong)] bg-[var(--bg-contrast)] px-4 py-2.5 text-[var(--text-contrast)]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase">
            {variant === 'hero' ? t('landing.artworkLabel') : 'Character Visual Slot'}
          </p>
          <span className="font-jp text-[11px] text-[var(--accent)]">✦❄</span>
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

  return (
    <div
      className={`anime-halftone relative flex flex-col justify-between overflow-hidden bg-[var(--bg-elevated)] p-4 ${className}`}
    >
      <AnimeCornerReticles />

      <div className="relative z-10 flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-muted)]">
        <span className="font-jp">{jpCategoryMap[category]}</span>
        <span>{imageCode}</span>
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center py-3 text-center">
        {category === 'albums' && (
          <svg viewBox="0 0 140 120" className="h-24 w-28 text-[var(--text-main)]" fill="none">
            <rect x="14" y="14" width="76" height="92" fill="var(--bg-contrast)" stroke="currentColor" strokeWidth="1.5" />
            <rect x="14" y="14" width="16" height="92" fill="var(--brand-golden-star)" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="96" cy="60" r="30" fill="var(--bg-page)" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="96" cy="60" r="10" fill="var(--brand-golden-star)" stroke="currentColor" strokeWidth="1.2" />
            <path d="M58 42L61 52L71 55L61 58L58 68L55 58L45 55L55 52L58 42Z" fill="var(--brand-golden-star)" />
          </svg>
        )}
        {category === 'standee' && (
          <svg viewBox="0 0 140 120" className="h-24 w-28 text-[var(--text-main)]" fill="none">
            <path d="M70 12C54 12 44 26 44 48V88H96V48C96 26 86 12 70 12Z" fill="var(--bg-contrast)" fillOpacity="0.9" stroke="currentColor" strokeWidth="1.5" />
            <ellipse cx="70" cy="94" rx="38" ry="10" fill="var(--brand-golden-star)" stroke="currentColor" strokeWidth="1.4" />
            <path d="M70 28L74 40L86 44L74 48L70 60L66 48L54 44L66 40L70 28Z" fill="var(--brand-golden-star)" />
          </svg>
        )}
        {category === 'prints' && (
          <svg viewBox="0 0 140 120" className="h-24 w-28 text-[var(--text-main)]" fill="none">
            <rect x="26" y="10" width="88" height="100" fill="var(--bg-contrast)" stroke="currentColor" strokeWidth="1.5" />
            <rect x="35" y="19" width="70" height="72" fill="var(--bg-page)" stroke="var(--brand-golden-star)" strokeWidth="1.5" />
            <circle cx="70" cy="52" r="18" fill="var(--accent-surface)" stroke="currentColor" strokeWidth="1.2" />
            <path d="M70 38L73 48L83 51L73 54L70 64L67 54L57 51L67 48L70 38Z" fill="var(--brand-golden-star)" stroke="currentColor" strokeWidth="0.9" />
          </svg>
        )}
        {category === 'keychains' && (
          <svg viewBox="0 0 140 120" className="h-24 w-28 text-[var(--text-main)]" fill="none">
            <circle cx="70" cy="20" r="9" stroke="currentColor" strokeWidth="1.6" />
            <line x1="70" y1="29" x2="70" y2="42" stroke="currentColor" strokeWidth="1.5" />
            <path d="M70 42L96 70L70 104L44 70L70 42Z" fill="var(--bg-contrast)" stroke="currentColor" strokeWidth="1.5" />
            <path d="M70 57L74 68L85 71L74 74L70 85L66 74L55 71L66 68L70 57Z" fill="var(--brand-golden-star)" />
          </svg>
        )}
      </div>

      {label && (
        <span className="relative z-10 truncate text-center text-[11px] font-medium text-[var(--text-muted)]">
          {label}
        </span>
      )}
    </div>
  );
};
