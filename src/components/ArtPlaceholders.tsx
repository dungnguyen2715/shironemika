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
      d="M12 1.5L14.3 9.7L22.5 12L14.3 14.3L12 22.5L9.7 14.3L1.5 12L9.7 9.7L12 1.5Z"
      fill="currentColor"
    />
  </svg>
);

export const CharacterPortraitPlaceholder: React.FC<{
  variant?: 'hero' | 'about';
  className?: string;
}> = ({ variant = 'hero', className = '' }) => {
  const { t, theme } = useApp();

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)] ${className}`}
    >
      {/* Editorial architectural corner marks */}
      <span className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-[var(--border-strong)]" />
      <span className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t border-r border-[var(--border-strong)]" />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-[var(--border-strong)]" />
      <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-[var(--border-strong)]" />

      {/* Top technical frame metadata */}
      <div className="relative z-10 flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2 text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
        <span>FIG. 01 — SHIRONE MIKA</span>
        <span>{theme === 'light' ? 'STARLIGHT VER.' : 'GALAXY VER.'}</span>
      </div>

      {/* Central vector celestial illustration placeholder */}
      <div className="relative flex flex-1 items-center justify-center px-6 py-4">
        <div
          className="absolute inset-4 border border-dashed border-[var(--border-hairline)]"
          aria-hidden="true"
        />

        <svg
          viewBox="0 0 320 380"
          className="relative z-10 h-full max-h-[340px] w-full max-w-[270px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={t('landing.artworkLabel')}
        >
          {/* Celestial Observatory Arch */}
          <path
            d="M44 352V164C44 95 96 42 160 42C224 42 276 95 276 164V352"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <circle
            cx="160"
            cy="148"
            r="84"
            stroke="var(--brand-golden-star)"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
          <circle
            cx="160"
            cy="148"
            r="64"
            fill="var(--accent-surface)"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1"
          />

          {/* Stylized VTuber Silhouette Placeholder */}
          <path
            d="M160 88C136 88 118 106 118 131C118 148 126 160 135 168C115 182 98 220 92 292H228C222 220 205 182 185 168C194 160 202 148 202 131C202 106 184 88 160 88Z"
            fill="var(--bg-page)"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          {/* Hair Ribbons & Halo Star */}
          <path
            d="M118 124C102 146 98 190 105 224M202 124C218 146 222 190 215 224"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
          <path
            d="M160 60L164 74L178 78L164 82L160 96L156 82L142 78L156 74L160 60Z"
            fill="var(--brand-golden-star)"
            stroke="currentColor"
            strokeWidth="1"
          />
          {/* Crystal Lantern Motif */}
          <path
            d="M220 232L232 246L220 264L208 246L220 232Z"
            fill="var(--brand-golden-star)"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <line x1="220" y1="204" x2="220" y2="232" stroke="currentColor" strokeWidth="1" />

          {/* Orbital Sparkles */}
          <circle cx="78" cy="112" r="2.5" fill="var(--brand-golden-star)" />
          <circle cx="246" cy="108" r="2" fill="currentColor" fillOpacity="0.5" />
          <circle cx="250" cy="212" r="3" fill="var(--brand-golden-star)" />
          <line x1="28" y1="352" x2="292" y2="352" stroke="currentColor" strokeOpacity="0.45" />
        </svg>
      </div>

      {/* Bottom Caption */}
      <div className="relative z-10 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-center">
        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--text-main)]">
          {variant === 'hero' ? t('landing.artworkLabel') : 'Official Standee / Key Visual Slot'}
        </p>
        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{t('common.placeholderNote')}</p>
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
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-3 border border-[var(--border-hairline)] opacity-60"
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col items-center text-center">
        {category === 'albums' && (
          <svg viewBox="0 0 120 120" className="h-24 w-24 text-[var(--text-main)]" fill="none">
            <rect x="14" y="18" width="68" height="84" stroke="currentColor" strokeWidth="1.4" fill="var(--bg-page)" />
            <circle cx="80" cy="60" r="28" fill="var(--accent-surface)" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="80" cy="60" r="7" fill="var(--bg-page)" stroke="currentColor" strokeWidth="1.2" />
            <path d="M48 44L51 54L61 57L51 60L48 70L45 60L35 57L45 54L48 44Z" fill="var(--brand-golden-star)" stroke="currentColor" strokeWidth="0.9" />
          </svg>
        )}
        {category === 'standee' && (
          <svg viewBox="0 0 120 120" className="h-24 w-24 text-[var(--text-main)]" fill="none">
            <path d="M60 16C48 16 40 28 40 44V86H80V44C80 28 72 16 60 16Z" fill="var(--accent-surface)" stroke="currentColor" strokeWidth="1.4" />
            <ellipse cx="60" cy="92" rx="32" ry="9" fill="var(--bg-page)" stroke="currentColor" strokeWidth="1.4" />
            <path d="M60 32L63 41L72 44L63 47L60 56L57 47L48 44L57 41L60 32Z" fill="var(--brand-golden-star)" stroke="currentColor" strokeWidth="0.9" />
          </svg>
        )}
        {category === 'prints' && (
          <svg viewBox="0 0 120 120" className="h-24 w-24 text-[var(--text-main)]" fill="none">
            <rect x="24" y="16" width="72" height="88" fill="var(--bg-page)" stroke="currentColor" strokeWidth="1.4" />
            <rect x="32" y="24" width="56" height="60" fill="var(--accent-surface)" stroke="currentColor" strokeWidth="1" />
            <circle cx="60" cy="50" r="14" stroke="currentColor" strokeWidth="1.2" />
            <path d="M60 39L62 47L70 49L62 51L60 59L58 51L50 49L58 47L60 39Z" fill="var(--brand-golden-star)" stroke="currentColor" strokeWidth="0.8" />
          </svg>
        )}
        {category === 'keychains' && (
          <svg viewBox="0 0 120 120" className="h-24 w-24 text-[var(--text-main)]" fill="none">
            <circle cx="60" cy="24" r="9" stroke="currentColor" strokeWidth="1.4" />
            <line x1="60" y1="33" x2="60" y2="46" stroke="currentColor" strokeWidth="1.4" />
            <path d="M60 46L82 70L60 100L38 70L60 46Z" fill="var(--accent-surface)" stroke="currentColor" strokeWidth="1.4" />
            <path d="M60 60L63 68L71 71L63 74L60 82L57 74L49 71L57 68L60 60Z" fill="var(--brand-golden-star)" stroke="currentColor" strokeWidth="0.9" />
          </svg>
        )}
        <span className="mt-3 text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
          {imageCode}
        </span>
        <span className="mt-1 max-w-[180px] truncate text-xs text-[var(--text-soft)]">{label}</span>
      </div>
    </div>
  );
};
