import React, { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { AnimeCornerReticles, StarOrnament } from '@/components/ArtPlaceholders';
import { useScrollProgress } from '@/components/about/useScrollProgress';
import { useApp } from '@/context/AppContext';
import { MOCK_MEDIA } from '@/data/mockMedia';
import { pickText } from '@/utils/format';

export const AboutOpeningHero: React.FC = () => {
  const { siteContent, lang, theme, t } = useApp();
  const stageRef = useRef<HTMLDivElement>(null);

  useScrollProgress(stageRef, { mode: 'viewport', restingProgress: 0.5 });

  const metaRows = [
    { label: t('about.meta.debut'), value: siteContent.characterMeta.debutDate },
    { label: t('about.meta.birthday'), value: siteContent.characterMeta.birthday },
    { label: t('about.meta.height'), value: siteContent.characterMeta.height },
    { label: t('about.meta.oshiMark'), value: siteContent.characterMeta.oshiMark },
    { label: t('about.meta.fanName'), value: pickText(siteContent.characterMeta.fanName, lang) },
    { label: t('about.meta.languages'), value: pickText(siteContent.characterMeta.languages, lang) },
    { label: t('about.meta.affiliation'), value: pickText(siteContent.characterMeta.affiliation, lang) },
  ];

  const scrollToDossier = () => {
    document.getElementById('about-lore-stage')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section aria-label={t('about.title')} className="relative overflow-x-clip bg-[var(--bg-page)] pt-6 pb-16 sm:pt-10 lg:pb-20">
      {/* Large Architectural Opening Stage */}
      <div
        ref={stageRef}
        className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10"
      >
        <div className="relative overflow-hidden border border-[var(--border-strong)] bg-[#202A56] text-[#F0F5FF]">
          {/* Parallax Observatory Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <img
              src={MOCK_MEDIA.celestialStage}
              alt=""
              className="h-full w-full object-cover object-center opacity-75 will-change-transform"
              style={{
                transform: 'translate3d(0, calc(var(--scroll-offset, 0) * 48px), 0) scale(1.08)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#202A56]/92 via-[#202A56]/72 to-[#202A56]/40" />
            <div className="anime-halftone-contrast absolute inset-0 opacity-60" />
          </div>

          {/* Inner Architectural Perimeter Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 z-10 border border-[#F7E4A4]/35 sm:inset-5"
          />
          <AnimeCornerReticles contrast />

          {/* Main Composition Grid */}
          <div className="relative z-20 grid items-center gap-8 px-7 py-10 sm:px-12 sm:py-14 lg:min-h-[590px] lg:grid-cols-12 lg:gap-10 lg:px-16 lg:py-16">
            {/* Left Editorial Title Column */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F7E4A4]">
                <StarOrnament size={12} />
                <span>{t('about.eyebrow')}</span>
                <span className="h-px w-8 bg-[#F7E4A4]/55" aria-hidden="true" />
                <span className="font-jp tracking-[0.26em] text-[#F0F5FF]/85">人物紹介</span>
              </div>

              <div className="mt-6 flex flex-wrap items-end gap-x-5 gap-y-2">
                <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-tight text-[#F0F5FF] sm:text-6xl lg:text-[5.25rem]">
                  {siteContent.heroTitle}
                </h1>
                <span className="font-jp anime-vertical-text border-l border-[#F7E4A4]/45 pl-3 text-lg tracking-[0.28em] text-[#F7E4A4] sm:text-xl">
                  {siteContent.heroJapaneseName}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <span className="h-[2px] w-14 bg-[#F7E4A4]" />
                <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#F0F5FF]/75">
                  {pickText(siteContent.heroEyebrow, lang)}
                </span>
              </div>

              <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#F0F5FF]/90 sm:text-base sm:leading-loose">
                {pickText(siteContent.aboutIntro, lang)}
              </p>

              {/* Editorial Action / Scroll Cue */}
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={scrollToDossier}
                  className="group inline-flex cursor-pointer items-center gap-3 border border-[#F7E4A4]/60 bg-[#202A56]/75 px-4 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#F7E4A4] transition hover:bg-[#F7E4A4] hover:text-[#202A56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7E4A4]"
                >
                  <span>{lang === 'vi' ? 'Cuộn khám phá câu chuyện' : 'Scroll to story'}</span>
                  <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" strokeWidth={1.7} />
                </button>
                <span className="font-jp text-xs tracking-[0.22em] text-[#F0F5FF]/70">
                  {theme === 'light' ? 'STARLIGHT EDITION' : 'GALAXY EDITION'}
                </span>
              </div>
            </div>

            {/* Right Anchored Portrait Gallery Frame */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div
                className="relative w-full max-w-[330px] border border-[#F7E4A4]/60 bg-[#F0F5FF] p-2.5 text-[#202A56] shadow-2xl will-change-transform lg:max-w-[360px]"
                style={{
                  transform: 'translate3d(0, calc(var(--scroll-offset, 0) * -28px), 0)',
                }}
              >
                <div className="flex items-center justify-between bg-[#202A56] px-3 py-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#F0F5FF]">
                  <span className="flex items-center gap-1.5">
                    <StarOrnament size={9} className="text-[#F7E4A4]" />
                    <span>KEY VISUAL</span>
                  </span>
                  <span className="text-[#F7E4A4]">✦❄</span>
                </div>

                <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#202A56]/25 bg-[#F0F5FF]">
                  <img
                    src={MOCK_MEDIA.characterKeyVisual}
                    alt={`${siteContent.heroTitle} — Key Visual`}
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div className="mt-2 flex items-center justify-between border-t border-[#202A56]/20 px-1 pt-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#202A56]">
                  <span>SHIRONE MIKA</span>
                  <span className="font-jp text-[11px] opacity-75">白音ミカ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Architectural Spec Dossier */}
      <div
        id="about-spec-ledger"
        className="relative z-30 mx-auto max-w-6xl px-4 sm:px-6 lg:-mt-12 lg:px-8"
      >
        <div className="anime-halftone-contrast border-x border-b border-t-2 border-t-[var(--accent)] border-x-[var(--border-strong)] border-b-[var(--border-strong)] bg-[var(--bg-contrast)] p-6 text-[var(--text-contrast)] sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-contrast)] pb-4">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
              <span className="inline-flex h-5 w-5 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
                <StarOrnament size={10} />
              </span>
              <span>{t('about.title')} · DOSSIER</span>
            </div>
            <span className="text-[11px] text-[var(--text-contrast-muted)]">
              {t('common.placeholderNote')}
            </span>
          </div>

          <dl className="mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
            {metaRows.map((row) => (
              <div
                key={row.label}
                className="border-b border-[var(--border-contrast)] py-3"
              >
                <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-contrast-accent)]">
                  {row.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--text-contrast)]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};
