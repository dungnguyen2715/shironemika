import React from 'react';
import { Link } from 'react-router-dom';
import { StarOrnament } from '@/shared/components/ArtPlaceholders';
import { Separator } from '@/shared/components/ui/separator';
import { useApp } from '@/shared/context/AppContext';

export const SiteFooter: React.FC = () => {
  const { t, siteContent } = useApp();

  return (
    <footer className="anime-halftone-contrast mt-20 border-t-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 pb-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <div className="flex items-center gap-2.5 text-[var(--text-contrast-accent)]">
              <StarOrnament size={14} />
              <span className="font-jp text-xs tracking-[0.28em] uppercase">
                白音ミカ公式サイト
              </span>
            </div>
            <p className="mt-2 font-display text-3xl font-semibold tracking-wide sm:text-4xl">
              Shirone Mika
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--text-contrast-muted)]">
              {t('footer.tagline')} · ✦❄
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold tracking-[0.16em] uppercase md:col-span-6 md:justify-end"
          >
            <Link to="/" className="hover:text-[var(--text-contrast-accent)] hover:underline">
              {t('nav.home')}
            </Link>
            <Link to="/about" className="hover:text-[var(--text-contrast-accent)] hover:underline">
              {t('nav.about')}
            </Link>
            <Link to="/stream" className="hover:text-[var(--text-contrast-accent)] hover:underline">
              {t('nav.stream')}
            </Link>
            <Link to="/shop" className="hover:text-[var(--text-contrast-accent)] hover:underline">
              {t('nav.shop')}
            </Link>
            <Link to="/account" className="hover:text-[var(--text-contrast-accent)] hover:underline">
              {t('nav.account')}
            </Link>
            <a
              href={siteContent.socials.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text-contrast-accent)] underline underline-offset-4 hover:opacity-80"
            >
              YouTube ↗
            </a>
          </nav>
        </div>

        <Separator className="bg-[var(--border-contrast)]" />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[var(--text-contrast-muted)]">
          <p>{t('footer.rights')}</p>
          <span className="font-jp tracking-[0.2em]">STARLIGHT &amp; GALAXY</span>
        </div>
      </div>
    </footer>
  );
};
