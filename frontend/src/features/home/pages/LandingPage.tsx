import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Disc3, Play, ShoppingBag, Sparkles, Tv } from 'lucide-react';
import { StarOrnament } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { ThemeLangControls } from '@/shared/components/ThemeLangControls';
import { HeroExhibitionArch, type ArchVisualStage } from '@/features/home/components/HeroExhibitionArch';
import { Landing3DStage } from '@/features/home/components/Landing3DStage';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { useApp } from '@/shared/context/AppContext';
import { readStream, toVideoItem } from '@/shared/api/stream';
import { MOCK_MEDIA } from '@/shared/data/mockMedia';
import type { VideoItem } from '@/shared/types';
import { formatVND, getEffectivePrice, pickText } from '@/shared/utils/format';

export const LandingPage: React.FC = () => {
  const { siteContent, products, theme, lang, t, cartCount, setIsCartOpen } = useApp();
  const [scrollChapter, setScrollChapter] = useState<number>(0);
  const [hoverChapter, setHoverChapter] = useState<number | null>(null);
  const [featuredVideos, setFeaturedVideos] = useState<VideoItem[]>([]);
  const [streamError, setStreamError] = useState('');

  const chapterRefs = useRef<Array<HTMLElement | null>>([]);
  const isDark = theme === 'dark';

  useEffect(() => {
    let active = true;
    void readStream({ tab: 'home' })
      .then((response) => { if (active) setFeaturedVideos(response.data.items.slice(0, 2).map(toVideoItem)); })
      .catch((error) => { if (active) setStreamError(error instanceof Error ? error.message : 'Could not load stream content.'); });
    return () => { active = false; };
  }, []);

  const visualStages: ArchVisualStage[] = useMemo(
    () => [
      {
        id: 'hero',
        code: '00',
        label: 'SHIRONE MIKA · STARLIGHT',
        jpLabel: '星雪の序章',
        imageSrc: MOCK_MEDIA.characterKeyVisual,
        imageAlt: 'Shirone Mika — Key Visual',
        objectPosition: 'top',
      },
      {
        id: 'about',
        code: '01',
        label: lang === 'vi' ? 'GIỚI THIỆU · BỐI CẢNH' : 'ABOUT · OBSERVATORY',
        jpLabel: '人物紹介',
        imageSrc: isDark ? MOCK_MEDIA.celestialStageGalaxy : MOCK_MEDIA.celestialStage,
        imageAlt: 'Celestial Observatory Stage',
        objectPosition: 'center',
      },
      {
        id: 'stream',
        code: '02',
        label: 'STREAM · ACOUSTIC STAGE',
        jpLabel: '配信・音楽',
        imageSrc: MOCK_MEDIA.merch.albums,
        imageAlt: 'Starlight Nocturne Acoustic Stage',
        objectPosition: 'center',
      },
      {
        id: 'shop',
        code: '03',
        label: 'ATELIER · MERCHANDISE',
        jpLabel: '公式グッズ',
        imageSrc: MOCK_MEDIA.merch.standee,
        imageAlt: 'Shirone Mika Acrylic Standee Ver.',
        objectPosition: 'top',
      },
    ],
    [isDark, lang]
  );

  // Sync active chapter cleanly as user scrolls through editorial chapters
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-chapter') ?? 0);
            if (!Number.isNaN(idx)) {
              setScrollChapter(idx);
            }
          }
        }
      },
      { threshold: 0.45 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const activeStageIndex = hoverChapter !== null ? hoverChapter : scrollChapter;

  const navItems = [
    {
      to: '/about',
      chapter: 1,
      num: '01',
      title: t('landing.card.about.title'),
      desc: t('landing.card.about.desc'),
    },
    {
      to: '/stream',
      chapter: 2,
      num: '02',
      title: t('landing.card.stream.title'),
      desc: t('landing.card.stream.desc'),
    },
    {
      to: '/shop',
      chapter: 3,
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

  const featuredProducts = useMemo(() => products.slice(0, 2), [products]);

  const scrollToChapters = () => {
    chapterRefs.current[1]?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className="relative min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]"
      style={{ overflowX: 'clip' }}
    >
      {/* Full-Viewport Kinetic Three.js World (reacts to mouse, scroll & hovered chapter) */}
      <Landing3DStage theme={theme} activeChapter={activeStageIndex} />

      {/* Sticky Editorial Header Bar */}
      <header className="sticky top-0 z-30 w-full min-w-0 bg-[var(--bg-page)]/92 px-4 py-3.5 backdrop-blur-md sm:px-8 sm:py-4 lg:px-12">
        <div className="mx-auto flex w-full min-w-0 max-w-6xl items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div className="flex min-w-0 items-center gap-3 text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--text-muted)]">
            <StarOrnament size={11} className="shrink-0 text-[var(--accent)]" />
            <span className="hidden truncate sm:inline">
              {pickText(siteContent.heroStatusBadge, lang)}
            </span>
            <span className="truncate sm:hidden">{siteContent.characterMeta.debutDate}</span>
            <span className="hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)]/80 px-2 py-0.5 text-[10px] tracking-[0.2em] text-[var(--text-main)] md:inline-block">
              CH.{String(activeStageIndex).padStart(2, '0')}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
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

      {/* SCREEN 1 — OPENING HERO STAGE */}
      <section
        data-chapter="0"
        ref={(el) => {
          chapterRefs.current[0] = el;
        }}
        className="relative z-10 flex min-h-[calc(100dvh-74px)] flex-col justify-between"
      >
        <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 items-center px-4 py-4 sm:px-8 lg:px-10 lg:py-5">
          <div className="grid w-full min-w-0 grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8 lg:gap-12">
            {/* Monumental Character Exhibition Arch — visible on Mobile, Tablet & Desktop */}
            <div className="mika-enter flex min-w-0 justify-center md:col-span-6">
              <HeroExhibitionArch
                stages={visualStages}
                activeIndex={activeStageIndex}
                onSelectStage={(idx) => setHoverChapter(idx)}
                className="w-full max-w-[300px] sm:max-w-[360px] md:max-w-[400px] lg:max-w-[445px] xl:max-w-[485px]"
              />
            </div>

            {/* Hero Identity + Info */}
            <div
              onMouseLeave={() => setHoverChapter(null)}
              className="mika-enter mika-enter-delay-1 min-w-0 md:col-span-6"
            >
              <div className="flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--text-muted)] sm:text-[11px] sm:tracking-[0.24em]">
                <span className="inline-block h-[1px] w-6 shrink-0 bg-[var(--border-strong)]" />
                <span className="truncate">{pickText(siteContent.heroEyebrow, lang)}</span>
              </div>

              <div className="mt-3 flex items-start gap-3 sm:gap-5">
                <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-tight text-[var(--text-main)] sm:text-7xl xl:text-[5.5rem]">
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

              {/* Social Links */}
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

              {/* Scroll / Interactive hint */}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToChapters}
                  className="group inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-muted)] transition hover:text-[var(--text-main)]"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-elevated)]/80">
                    <ArrowDown className="h-3 w-3 transition-transform group-hover:translate-y-0.5" />
                  </span>
                  <span>{t('landing.interactiveHint')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Grounded Architectural Horizon Navigation Dock (Hover switches Character Stage & 3D Orrery) */}
        <nav
          aria-label="Main sections"
          onMouseLeave={() => setHoverChapter(null)}
          className="mika-enter mika-enter-delay-2 anime-halftone-contrast relative z-10 w-full shrink-0 border-t-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]"
        >
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 divide-y divide-[var(--border-contrast)] md:grid-cols-3 md:divide-x md:divide-y-0">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => setHoverChapter(item.chapter)}
                onFocus={() => setHoverChapter(item.chapter)}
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
      </section>

      {/* BELOW-THE-FOLD INTERACTIVE SCROLL STORY OVER THREE.JS SCENE */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Desktop Sticky Dynamic Showcase Arch — Switches Character / Artwork as User Scrolls Chapters */}
          <div className="hidden lg:sticky lg:top-20 lg:col-span-6 lg:block">
            <HeroExhibitionArch
              stages={visualStages}
              activeIndex={activeStageIndex}
              onSelectStage={(idx) => setHoverChapter(idx)}
              className="mx-auto w-full max-w-[440px] xl:max-w-[475px]"
            />

            <div className="mt-4 flex justify-center gap-2">
              {visualStages.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    chapterRefs.current[idx]?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`border px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase transition ${
                    activeStageIndex === idx
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)]/80 text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {st.code}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Chapters Flowing Over Three.js Canvas */}
          <div className="space-y-16 lg:col-span-6 lg:space-y-24">
            {/* CHAPTER 01: ABOUT / LORE (Transparent over Magic Circle) */}
            <section
              data-chapter="1"
              ref={(el) => {
                chapterRefs.current[1] = el;
              }}
              onMouseEnter={() => setHoverChapter(1)}
              onMouseLeave={() => setHoverChapter(null)}
              className="border-t-2 border-[var(--accent)] bg-transparent pt-8 pb-4 transition-opacity"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--text-main)]" />
                  <span>{t('landing.card.about.eyebrow')}</span>
                </span>
                <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-muted)]">
                  人物紹介
                </span>
              </div>

              <h2 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                {pickText(siteContent.aboutLoreTitle, lang)}
              </h2>
              <p className="mt-4 text-sm leading-loose text-[var(--text-main)]/85 sm:text-[15px]">
                {pickText(siteContent.aboutLore, lang)}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[var(--border-strong)]/40 py-4 text-xs">
                <div>
                  <span className="block text-[10px] tracking-[0.16em] uppercase text-[var(--text-soft)]">
                    Debut
                  </span>
                  <span className="mt-0.5 block font-semibold">
                    {siteContent.characterMeta.debutDate}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] tracking-[0.16em] uppercase text-[var(--text-soft)]">
                    Oshi Mark
                  </span>
                  <span className="mt-0.5 block font-semibold">
                    {siteContent.characterMeta.oshiMark}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] tracking-[0.16em] uppercase text-[var(--text-soft)]">
                    Fans
                  </span>
                  <span className="mt-0.5 block truncate font-semibold">
                    {pickText(siteContent.characterMeta.fanName, lang)}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <Button asChild>
                  <Link to="/about">
                    <span>{t('landing.card.about.title')} · {t('landing.exploreCta')}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </section>

            {/* CHAPTER 02: STREAM & MUSIC (Transparent over Magic Circle) */}
            <section
              data-chapter="2"
              ref={(el) => {
                chapterRefs.current[2] = el;
              }}
              onMouseEnter={() => setHoverChapter(2)}
              onMouseLeave={() => setHoverChapter(null)}
              className="border-t-2 border-[var(--accent)] bg-transparent pt-8 pb-4 transition-opacity"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                  <Tv className="h-3.5 w-3.5 text-[var(--text-main)]" />
                  <span>{t('landing.card.stream.eyebrow')}</span>
                </span>
                <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-muted)]">
                  配信・カバー
                </span>
              </div>

              <h2 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                {t('landing.card.stream.title')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-main)]/85 sm:text-[15px]">
                {pickText(siteContent.aboutDirection, lang)}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {streamError && featuredVideos.length === 0 && <p role="alert" className="text-xs text-[var(--text-muted)]">{streamError}</p>}
                {featuredVideos.map((vid) => (
                  <a
                    key={vid.id}
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group border border-[var(--border-strong)]/60 bg-[var(--bg-elevated)]/55 p-3 backdrop-blur-xs transition hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)]/85"
                  >
                    <div className="relative aspect-video overflow-hidden bg-[#202A56]">
                      {vid.thumbnailUrl ? <img src={vid.thumbnailUrl} alt={pickText(vid.title, lang)} className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-[#F7E4A4]"><Play className="h-8 w-8" /></div>}
                      <span className="absolute right-2 bottom-2 bg-[#202A56]/90 px-2 py-0.5 text-[10px] font-semibold text-[#F7E4A4]">
                        {vid.durationOrCount}
                      </span>
                    </div>
                    <p className="mt-2.5 line-clamp-2 font-display text-lg font-semibold leading-snug group-hover:underline">
                      {pickText(vid.title, lang)}
                    </p>
                  </a>
                ))}
              </div>

              <div className="mt-6">
                <Button asChild>
                  <Link to="/stream">
                    <span>{t('landing.card.stream.title')} · {t('landing.exploreCta')}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </section>

            {/* CHAPTER 03: MERCHANDISE BOUTIQUE (Transparent over Magic Circle) */}
            <section
              data-chapter="3"
              ref={(el) => {
                chapterRefs.current[3] = el;
              }}
              onMouseEnter={() => setHoverChapter(3)}
              onMouseLeave={() => setHoverChapter(null)}
              className="border-t-2 border-[var(--accent)] bg-transparent pt-8 pb-4 transition-opacity"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                  <Disc3 className="h-3.5 w-3.5 text-[var(--text-main)]" />
                  <span>{t('landing.card.shop.eyebrow')}</span>
                </span>
                <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-muted)]">
                  公式グッズ
                </span>
              </div>

              <h2 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                {t('landing.card.shop.title')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-main)]/85 sm:text-[15px]">
                {t('shop.subtitle')}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {featuredProducts.map((prod) => (
                  <Link
                    key={prod.id}
                    to={`/shop/${prod.id}`}
                    className="group border border-[var(--border-strong)]/60 bg-[var(--bg-elevated)]/55 p-3 backdrop-blur-xs transition hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)]/85"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[var(--bg-surface)]">
                      <img
                        src={prod.images[0] || MOCK_MEDIA.merch[prod.category]}
                        alt={pickText(prod.name, lang)}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <Badge variant="accent">{t(`shop.cat.${prod.category}`)}</Badge>
                      <span className="text-xs font-bold">
                        {formatVND(getEffectivePrice(prod.price, prod.discountPrice))}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 font-display text-lg font-semibold group-hover:underline">
                      {pickText(prod.name, lang)}
                    </p>
                  </Link>
                ))}
              </div>

              <div className="mt-6">
                <Button asChild>
                  <Link to="/shop">
                    <span>{t('landing.card.shop.title')} · {t('landing.exploreCta')}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </section>
          </div>
        </div>
      </main>

      <div className="relative z-10">
        <SiteFooter />
      </div>
    </div>
  );
};
