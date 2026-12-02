import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Play, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { StarOrnament } from '@/components/ArtPlaceholders';
import { HeroExhibitionArch } from '@/components/landing/HeroExhibitionArch';
import { Landing3DStage } from '@/components/landing/Landing3DStage';
import { ThemeLangControls } from '@/components/ThemeLangControls';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { MOCK_MEDIA } from '@/data/mockMedia';
import { pickText } from '@/utils/format';

export const LandingPage: React.FC = () => {
  const { siteContent, theme, lang, t, cartCount, setIsCartOpen } = useApp();

  const navItems = [
    {
      to: '/about',
      num: '01',
      title: t('landing.card.about.title'),
      desc: t('landing.card.about.desc'),
    },
    {
      to: '/stream',
      num: '02',
      title: t('landing.card.stream.title'),
      desc: t('landing.card.stream.desc'),
    },
    {
      to: '/shop',
      num: '03',
      title: t('landing.card.shop.title'),
      desc: t('landing.card.shop.desc'),
    },
  ];

  const socialLinks = [
    { label: 'YouTube', href: siteContent.socials.youtube, short: 'YT' },
    { label: 'X', href: siteContent.socials.x, short: 'X' },
    { label: 'Facebook', href: siteContent.socials.facebook, short: 'FB' },
    { label: 'TikTok', href: siteContent.socials.tiktok, short: 'TT' },
  ];

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-hidden bg-[var(--bg-page)] text-[var(--text-main)] lg:h-[100dvh] lg:overflow-hidden">
      {/* Full-Viewport Dreamy 3D Moonlit Sky Backdrop */}
      <Landing3DStage theme={theme} />

      {/* 1. Minimalist Editorial Top Bar (Mobile-safe flex layout, zero horizontal overflow) */}
      <header className="relative z-10 w-full min-w-0 shrink-0 px-4 py-3.5 sm:px-8 sm:py-4 lg:px-12">
        <div className="mx-auto flex w-full min-w-0 max-w-6xl items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div className="flex min-w-0 items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--text-muted)]">
            <StarOrnament size={11} className="shrink-0 text-[var(--accent)]" />
            <span className="hidden truncate sm:inline">
              {pickText(siteContent.heroStatusBadge, lang)}
            </span>
            <span className="truncate sm:hidden">25.07.2023</span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Button asChild variant="ghost" size="sm" className="h-8 px-2 text-[11px] sm:px-2.5">
              <Link to="/admin" aria-label={t('nav.admin')}>
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span className="hidden sm:inline">{t('nav.admin')}</span>
              </Link>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCartOpen(true)}
              aria-label={`${t('nav.cart')} (${cartCount})`}
              className="h-8 gap-1.5 px-2 text-[11px] sm:px-2.5"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span className="inline-flex min-w-[16px] items-center justify-center bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--accent-ink)]">
                {cartCount}
              </span>
            </Button>

            <ThemeLangControls compact />
          </div>
        </div>
      </header>

      {/* 2. Unified Editorial Hero Stage */}
      <main className="relative z-10 mx-auto flex w-full min-w-0 max-w-6xl flex-1 items-center px-4 py-5 sm:px-8 lg:min-h-0 lg:px-12 lg:py-4">
        <div className="grid w-full min-w-0 grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10 lg:gap-14">
          {/* Exhibition Arch shown on Tablet & Desktop (>= md) so Mobile prioritizes Title, Intro & Navigation */}
          <div className="mika-enter hidden min-w-0 justify-center md:col-span-5 md:flex">
            <HeroExhibitionArch
              characterImageSrc={MOCK_MEDIA.characterKeyVisual}
              characterImageAlt="Shirone Mika — Mock Character Illustration"
              className="w-full max-w-[280px] lg:max-w-[330px]"
            />
          </div>

          {/* Primary Focal Point: Monumental Shirone Mika Typography + Intro + Socials */}
          <div className="mika-enter mika-enter-delay-1 min-w-0 md:col-span-7">
            <div className="flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--text-muted)] sm:text-[11px] sm:tracking-[0.24em]">
              <span className="inline-block h-[1px] w-6 shrink-0 bg-[var(--border-strong)]" />
              <span className="truncate">{pickText(siteContent.heroEyebrow, lang)}</span>
            </div>

            <div className="mt-3 flex items-start gap-3 sm:gap-5">
              <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-tight text-[var(--text-main)] sm:text-7xl xl:text-[5.4rem]">
                {siteContent.heroTitle}
              </h1>
              <span
                aria-label={siteContent.heroJapaneseName}
                className="anime-vertical-text font-jp mt-1 shrink-0 border-l border-[var(--border-hairline)] pl-2 text-xs tracking-[0.26em] text-[var(--text-muted)] sm:pl-2.5 sm:text-base"
              >
                {siteContent.heroJapaneseName}
              </span>
            </div>

            <div className="my-5 flex items-center gap-3">
              <span className="h-[2px] w-16 bg-[var(--accent)]" />
              <StarOrnament size={10} className="text-[var(--accent)]" />
            </div>

            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              {pickText(siteContent.heroTagline, lang)}
            </p>

            {/* Restrained Social Links */}
            <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-2.5">
              {socialLinks.map((soc) => (
                <Button
                  key={soc.label}
                  asChild
                  variant="outline"
                  size="sm"
                  className="group h-8 px-2.5 text-[11px] sm:px-3"
                >
                  <a
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.label}
                  >
                    {soc.short === 'YT' && <Play className="h-3 w-3" strokeWidth={1.8} />}
                    <span>{soc.label}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-65 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* 3. Grounded Architectural Horizon Dock (About / Stream / Merchandise) */}
      <nav
        aria-label="Main sections"
        className="mika-enter mika-enter-delay-2 anime-halftone-contrast relative z-10 w-full shrink-0 border-t-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]"
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 divide-y divide-[var(--border-contrast)] md:grid-cols-3 md:divide-x md:divide-y-0">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group relative flex min-w-0 items-center justify-between gap-4 px-5 py-4 transition-colors duration-200 hover:bg-[var(--bg-contrast-soft)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--accent)] sm:px-8 sm:py-5"
            >
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-300 group-hover:scale-x-100"
              />

              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold tracking-[0.18em] text-[var(--accent-ink)]">
                    {item.num}
                  </span>
                  <h2 className="font-display text-2xl font-semibold tracking-wide text-[var(--text-contrast)] transition-colors group-hover:opacity-80 sm:text-[26px]">
                    {item.title}
                  </h2>
                </div>
                <p className="mt-1.5 truncate text-xs text-[var(--text-contrast-muted)]">
                  {item.desc}
                </p>
              </div>

              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[var(--text-contrast)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.7}
              />
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
};
