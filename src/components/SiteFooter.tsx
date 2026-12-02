import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { StarOrnament } from './ArtPlaceholders';

export const SiteFooter: React.FC = () => {
  const { t, siteContent } = useApp();

  return (
    <footer className="mt-20 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <div className="flex items-center gap-2 text-[var(--text-main)]">
            <StarOrnament size={14} className="text-[var(--brand-golden-star)]" />
            <span className="font-display text-lg font-semibold">Shirone Mika</span>
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">{t('footer.rights')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs tracking-[0.14em] uppercase text-[var(--text-muted)]">
          <Link to="/about" className="hover:text-[var(--text-main)]">
            {t('nav.about')}
          </Link>
          <Link to="/stream" className="hover:text-[var(--text-main)]">
            {t('nav.stream')}
          </Link>
          <Link to="/shop" className="hover:text-[var(--text-main)]">
            {t('nav.shop')}
          </Link>
          <Link to="/account" className="hover:text-[var(--text-main)]">
            {t('nav.account')}
          </Link>
          <Link to="/admin" className="hover:text-[var(--text-main)]">
            {t('nav.admin')}
          </Link>
          <a
            href={siteContent.socials.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--text-main)]"
          >
            YouTube
          </a>
        </div>
      </div>
    </footer>
  );
};
