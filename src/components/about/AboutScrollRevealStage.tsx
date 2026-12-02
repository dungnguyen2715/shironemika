import React, { useRef } from 'react';
import { AnimeCornerReticles, StarOrnament } from '@/components/ArtPlaceholders';
import { useScrollProgress } from '@/components/about/useScrollProgress';
import { useApp } from '@/context/AppContext';
import { MOCK_MEDIA } from '@/data/mockMedia';
import { pickText } from '@/utils/format';

export const AboutScrollRevealStage: React.FC = () => {
  const { siteContent, lang, t } = useApp();
  const trackRef = useRef<HTMLElement>(null);

  useScrollProgress(trackRef, { mode: 'sticky', restingProgress: 0.45 });

  return (
    <section
      id="about-lore-stage"
      ref={trackRef}
      aria-label={t('about.profile.eyebrow')}
      className="relative bg-[#202A56] text-[#F0F5FF]"
      style={{ overflowX: 'clip' }}
    >
      {/* Mobile / Tablet Compact Stage Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden border-y border-[#F7E4A4]/40 lg:hidden">
        <img
          src={MOCK_MEDIA.celestialStage}
          alt={pickText(siteContent.aboutLoreTitle, lang)}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#202A56] via-[#202A56]/35 to-transparent" />
        <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between text-[11px] font-semibold tracking-[0.2em] uppercase text-[#F7E4A4]">
          <span className="flex items-center gap-2">
            <StarOrnament size={11} />
            <span>{t('about.profile.eyebrow')}</span>
          </span>
          <span className="font-jp">星穹の記憶</span>
        </div>
      </div>

      {/* Desktop Sticky Deep Background Stage (never clipped by ancestor overflow:hidden) */}
      <div className="hidden lg:sticky lg:top-0 lg:block lg:h-[92vh] lg:w-full lg:overflow-hidden">
        {/* Scroll-expanded framed image aperture */}
        <div
          className="absolute inset-0 transition-none will-change-transform"
          style={{
            clipPath:
              'inset(calc((1 - var(--scroll-p, 0.5)) * 18px) calc((1 - var(--scroll-p, 0.5)) * 28px))',
          }}
        >
          <img
            src={MOCK_MEDIA.celestialStage}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center will-change-transform"
            style={{
              transform:
                'translate3d(0, calc((var(--scroll-p, 0.5) - 0.5) * -56px), 0) scale(calc(1.04 + var(--scroll-p, 0.5) * 0.06))',
            }}
          />
          <div className="absolute inset-0 bg-[#202A56]/55" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#202A56]/65 via-transparent to-[#202A56]/85" />
        </div>

        {/* Continuous Architectural Frame & Live Progress Rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 z-10 border border-[#F7E4A4]/35"
        />
        <AnimeCornerReticles contrast />

        <div className="pointer-events-none absolute top-10 right-10 left-10 z-20 flex items-center justify-between text-[11px] font-semibold tracking-[0.24em] uppercase text-[#F7E4A4]">
          <span className="flex items-center gap-2.5 bg-[#202A56]/75 px-3 py-1.5 backdrop-blur-xs">
            <StarOrnament size={11} />
            <span>{t('about.profile.eyebrow')}</span>
          </span>
          <span className="font-jp bg-[#202A56]/75 px-3 py-1.5 tracking-[0.26em] text-[#F0F5FF] backdrop-blur-xs">
            星穹の物語 · CHAPTER II
          </span>
        </div>

        {/* Minimal Left Scroll Progress Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-28 bottom-20 left-10 z-20 hidden w-[2px] bg-[#F0F5FF]/20 xl:block"
        >
          <div
            className="h-full w-full origin-top bg-[#F7E4A4] will-change-transform"
            style={{ transform: 'scaleY(calc(0.15 + var(--scroll-p, 0.5) * 0.85))' }}
          />
        </div>
      </div>

      {/* Foreground Moving Editorial Layers */}
      <div className="relative z-30 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:-mt-[74vh] lg:px-8 lg:pt-8 lg:pb-36">
        {/* Beat 01: Character Lore — Left Midnight Plane */}
        <article className="max-w-xl border border-[#F7E4A4]/45 border-l-4 border-l-[#F7E4A4] bg-[#202A56]/92 p-7 text-[#F0F5FF] shadow-2xl backdrop-blur-sm sm:p-10">
          <div className="flex items-center justify-between gap-3 border-b border-[#F0F5FF]/20 pb-3 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#F7E4A4]">
            <span>02.1 / LORE</span>
            <span className="font-jp text-[#F0F5FF]/75">背景ストーリー</span>
          </div>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {pickText(siteContent.aboutLoreTitle, lang)}
          </h2>
          <p className="mt-4 text-sm leading-loose text-[#F0F5FF]/88 sm:text-[15px]">
            {pickText(siteContent.aboutLore, lang)}
          </p>
        </article>

        {/* Visual Breathing Space revealing Observatory Art on Desktop */}
        <div className="h-8 lg:h-[26vh]" aria-hidden="true" />

        {/* Beat 02: Goals & Direction — Right Luminous Snow Ice Plane */}
        <article className="max-w-xl border border-[#202A56]/35 border-t-2 border-t-[#F7E4A4] bg-[#F0F5FF]/96 p-7 text-[#202A56] shadow-2xl backdrop-blur-sm sm:p-10 lg:ml-auto">
          <div className="flex items-center justify-between gap-3 border-b border-[#202A56]/18 pb-3 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#202A56]/75">
            <span className="inline-flex items-center gap-1.5">
              <StarOrnament size={10} className="text-[#202A56]" />
              <span>02.2 / VISION</span>
            </span>
            <span className="font-jp">未来への目標</span>
          </div>
          <h3 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {pickText(siteContent.aboutGoalsTitle, lang)}
          </h3>
          <p className="mt-4 text-sm leading-loose text-[#202A56]/85 sm:text-[15px]">
            {pickText(siteContent.aboutGoals, lang)}
          </p>
        </article>

        {/* Visual Breathing Space */}
        <div className="h-8 lg:h-[22vh]" aria-hidden="true" />

        {/* Beat 03: Creative Direction — Centered Monograph Bridge */}
        <article className="mx-auto max-w-3xl border border-[#F7E4A4]/50 bg-[#202A56]/94 p-7 text-[#F0F5FF] shadow-2xl backdrop-blur-sm sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F5FF]/20 pb-3 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#F7E4A4]">
            <span>02.3 / CREATIVE DIRECTION</span>
            <span className="font-jp text-[#F0F5FF]/75">活動内容・音楽・配信</span>
          </div>
          <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {t('about.profile.directionTitle')}
          </h3>
          <p className="mt-4 text-sm leading-loose text-[#F0F5FF]/88 sm:text-[15px]">
            {pickText(siteContent.aboutDirection, lang)}
          </p>
        </article>
      </div>
    </section>
  );
};
