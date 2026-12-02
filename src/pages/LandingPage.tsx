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
      num: '01',
      jp: '紹介',
      eyebrow: t('landing.card.about.eyebrow'),
      title: t('landing.card.about.title'),
      desc: t('landing.card.about.desc'),
      icon: UserCheck,
    },
    {
      to: '/stream',
      num: '02',
      jp: '配信',
      eyebrow: t('landing.card.stream.eyebrow'),
      title: t('landing.card.stream.title'),
      desc: t('landing.card.stream.desc'),
      icon: Tv,
    },
    {
      to: '/shop',
      num: '03',
      jp: 'グッズ',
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
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)] lg:grid lg:h-[100dvh] lg:grid-cols-12 lg:overflow-hidden">
      {/* LEFT STAGE (~60% Light/Primary Canvas): Character-Centered Composition */}
      <section className="anime-celestial-bg relative flex flex-col justify-between px-4 py-4 sm:px-8 sm:py-6 lg:col-span-7 lg:min-h-0 lg:px-10 lg:py-6">
        {/* Top Stage Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center bg-[var(--bg-contrast)] text-[var(--accent)]">
              <StarOrnament size={11} />
            </span>
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[var(--text-main)]">
              {pickText(siteContent.heroStatusBadge, lang)}
            </span>
          </div>

          <span className="font-jp text-xs font-medium tracking-[0.24em] text-[var(--text-muted)]">
            白音ミカ公式サイト
          </span>
        </div>

        {/* Center Character Artwork Showcase */}
        <div className="relative z-10 my-5 flex flex-1 items-center justify-center gap-5 lg:my-4 lg:min-h-0">
          {/* Vertical Japanese Marginalia */}
          <div
            aria-hidden="true"
            className="anime-vertical-text font-jp hidden items-center gap-3 border-r border-[var(--border-hairline)] pr-3 text-xs tracking-[0.35em] text-[var(--text-muted)] sm:flex"
          >
            <span>✦ SHIRONE MIKA OFFICIAL</span>
            <span className="text-[var(--text-main)]">白音ミカ · 星雪の歌姫</span>
          </div>

          <CharacterPortraitPlaceholder
            variant="hero"
            className="aspect-[3/4] w-full max-w-[360px] shadow-none sm:max-w-[400px] lg:aspect-auto lg:h-full lg:max-h-[640px] lg:max-w-[460px]"
          />
        </div>

        {/* Bottom Stage Coordinate Line */}
        <div className="relative z-10 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 text-[10px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
          <span>STARLIGHT / GALAXY DESIGN SYSTEM</span>
          <span>OSHI MARK · {siteContent.characterMeta.oshiMark}</span>
        </div>
      </section>

      {/* RIGHT MONOLITH (~30%+ Contrast Surface: Midnight Navy in Light / Snow Ice in Dark) */}
      <aside className="anime-halftone-contrast flex flex-col justify-between border-t-2 border-[var(--accent)] bg-[var(--bg-contrast)] px-5 py-5 text-[var(--text-contrast)] sm:px-8 sm:py-6 lg:col-span-5 lg:min-h-0 lg:border-t-0 lg:border-l-2 lg:px-8 lg:py-6">
        {/* Top Utility Controls inside Contrast Panel */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-contrast)] pb-3.5">
          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 border border-[var(--border-contrast)] px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-contrast-muted)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{t('nav.admin')}</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`${t('nav.cart')} (${cartCount})`}
              className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-2.5 py-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--accent-ink)] transition hover:opacity-90"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span>{cartCount}</span>
            </button>
          </div>

          <ThemeLangControls onContrast />
        </header>

        {/* Identity & Introduction */}
        <div className="my-6 flex flex-col justify-center lg:my-0">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--accent)]">
            <StarOrnament size={12} />
            <span>{pickText(siteContent.heroEyebrow, lang)}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
            <h1 className="font-display text-5xl font-semibold tracking-tight text-[var(--text-contrast)] xl:text-6xl">
              {siteContent.heroTitle}
            </h1>
            <span className="font-jp text-xl tracking-[0.15em] text-[var(--accent)]">
              {siteContent.heroJapaneseName}
            </span>
          </div>

          <div className="my-3.5 h-[2px] w-20 bg-[var(--accent)]" />

          <p className="text-sm leading-relaxed text-[var(--text-contrast-muted)]">
            {pickText(siteContent.heroTagline, lang)}
          </p>

          {/* Social Links */}
          <div className="mt-5 flex flex-wrap gap-2">
            {socialLinks.map((soc) => (
              <a
                key={soc.label}
                href={soc.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={soc.label}
                className="group inline-flex items-center gap-1.5 border border-[var(--border-contrast)] px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-contrast)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                {soc.short === 'YT' && <Play className="h-3 w-3" strokeWidth={1.8} />}
                <span>{soc.label}</span>
                <ArrowUpRight className="h-3 w-3 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>
        </div>

        {/* Three Sculptural Navigation Panels */}
        <nav aria-label="Main sections" className="grid gap-2.5">
          {navCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group relative flex items-center justify-between gap-4 border border-[var(--border-contrast)] bg-[var(--bg-contrast-soft)] px-4 py-3.5 transition duration-200 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center border border-[var(--border-contrast)] bg-[var(--bg-contrast)] text-[var(--accent)] transition group-hover:border-[var(--accent-ink)]">
                    <span className="text-[11px] font-bold tracking-wider">{card.num}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-2xl font-semibold leading-none">
                        {card.title}
                      </h2>
                      <span className="font-jp text-[11px] opacity-70">{card.jp}</span>
                    </div>
                    <p className="mt-1 text-xs opacity-80">{card.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 opacity-75" strokeWidth={1.6} />
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>
    </div>
  );
};
