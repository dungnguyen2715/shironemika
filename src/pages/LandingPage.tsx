import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Play, ShoppingBag, SlidersHorizontal, Tv, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CharacterPortraitPlaceholder, StarOrnament } from '../components/ArtPlaceholders';
import { ThemeLangControls } from '../components/ThemeLangControls';
import { pickText } from '../utils/format';

export const LandingPage: React.FC = () => {
  const { siteContent, lang, t, cartCount, setIsCartOpen } = useApp();

  const navCards = [
    {
      to: '/about',
      eyebrow: t('landing.card.about.eyebrow'),
      title: t('landing.card.about.title'),
      desc: t('landing.card.about.desc'),
      icon: UserCheck,
    },
    {
      to: '/stream',
      eyebrow: t('landing.card.stream.eyebrow'),
      title: t('landing.card.stream.title'),
      desc: t('landing.card.stream.desc'),
      icon: Tv,
    },
    {
      to: '/shop',
      eyebrow: t('landing.card.shop.eyebrow'),
      title: t('landing.card.shop.title'),
      desc: t('landing.card.shop.desc'),
      icon: ShoppingBag,
    },
  ];

  const socialLinks = [
    { label: 'YouTube', href: siteContent.socials.youtube, short: 'YT' },
    { label: 'X (Twitter)', href: siteContent.socials.x, short: 'X' },
    { label: 'Facebook', href: siteContent.socials.facebook, short: 'FB' },
    { label: 'TikTok', href: siteContent.socials.tiktok, short: 'TT' },
  ];

  return (
    <div className="editorial-grid-bg flex min-h-[100dvh] flex-col bg-[var(--bg-page)] text-[var(--text-main)] lg:h-[100dvh] lg:overflow-hidden">
      {/* Minimal Top Bar */}
      <header className="shrink-0 border-b border-[var(--border-hairline)] px-4 py-3 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <StarOrnament size={14} className="text-[var(--brand-golden-star)]" />
            <span className="text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
              {pickText(siteContent.heroStatusBadge, lang)}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-main)] sm:inline-flex"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{t('nav.admin')}</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`${t('nav.cart')} (${cartCount})`}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--text-main)] transition hover:border-[var(--border-strong)] hover:bg-[var(--accent-surface)]"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span className="inline-flex min-w-[16px] items-center justify-center bg-[var(--accent)] px-1 text-[10px] font-semibold text-[var(--accent-ink)]">
                {cartCount}
              </span>
            </button>

            <ThemeLangControls />
          </div>
        </div>
      </header>

      {/* Single-Screen Editorial Composition on Desktop */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-6 sm:px-8 lg:min-h-0 lg:px-12 lg:py-5">
        <div className="grid items-center gap-8 lg:h-full lg:max-h-[680px] lg:grid-cols-12 lg:gap-10">
          {/* Left: Primary Character Visual Focus */}
          <div className="flex h-full items-center justify-center lg:col-span-5">
            <CharacterPortraitPlaceholder
              variant="hero"
              className="aspect-[3/4] w-full max-w-[340px] sm:max-w-[380px] lg:aspect-auto lg:h-full lg:max-h-[620px] lg:max-w-none"
            />
          </div>

          {/* Right: Editorial Identity & 3 Navigation Links */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.24em] uppercase text-[var(--text-muted)]">
              <StarOrnament size={12} className="text-[var(--brand-golden-star)]" />
              <span>{pickText(siteContent.heroEyebrow, lang)}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-5xl font-semibold tracking-tight text-[var(--text-main)] sm:text-6xl xl:text-7xl">
                {siteContent.heroTitle}
              </h1>
              <span className="font-display text-xl italic text-[var(--text-muted)] sm:text-2xl">
                {siteContent.heroJapaneseName}
              </span>
            </div>

            <div className="my-4 h-px w-24 bg-[var(--border-strong)]" />

            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
              {pickText(siteContent.heroTagline, lang)}
            </p>

            {/* Social Links */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {socialLinks.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={soc.label}
                  className="group inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium tracking-[0.12em] uppercase text-[var(--text-main)] transition hover:border-[var(--border-strong)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                >
                  {soc.short === 'YT' && <Play className="h-3.5 w-3.5" strokeWidth={1.6} />}
                  <span>{soc.label}</span>
                  <ArrowUpRight
                    className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.6}
                  />
                </a>
              ))}
            </div>

            {/* Three Required Navigation Cards */}
            <nav
              aria-label="Main sections"
              className="mt-7 grid gap-3 sm:grid-cols-3 lg:mt-8 lg:gap-4"
            >
              {navCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.to}
                    to={card.to}
                    className="group relative flex flex-col justify-between border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-surface)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium tracking-[0.18em] uppercase text-[var(--text-muted)]">
                        {card.eyebrow}
                      </span>
                      <Icon
                        className="h-4 w-4 text-[var(--text-muted)] transition group-hover:text-[var(--text-main)]"
                        strokeWidth={1.5}
                      />
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-2xl font-semibold text-[var(--text-main)]">
                          {card.title}
                        </h2>
                        <ArrowUpRight
                          className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-main)]"
                          strokeWidth={1.5}
                        />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                        {card.desc}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="mt-3 block h-[2px] w-8 bg-[var(--accent)] transition-all duration-300 group-hover:w-full"
                    />
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </main>
    </div>
  );
};
