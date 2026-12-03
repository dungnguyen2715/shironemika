import React, { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { CharacterPortraitPlaceholder, StarOrnament } from '@/shared/components/ArtPlaceholders';
import { ScrollReveal, useScrollDrift } from '@/features/about/components/AboutScrollChoreography';
import { useApp } from '@/shared/context/AppContext';
import { pickText } from '@/shared/utils/format';

/**
 * Layer 2/3 — Solid Opening Editorial Cover (Section 01).
 * Sits cleanly atop the fixed Global Background (`z-10`, opaque `--bg-page`),
 * then scrolls upward to uncover the fixed scene beneath its golden horizon edge.
 */
export const AboutOpeningHero: React.FC = () => {
  const { siteContent, lang, t } = useApp();
  const portraitRef = useRef<HTMLDivElement>(null);

  useScrollDrift(portraitRef);

  const metaRows = [
    { label: t('about.meta.debut'), value: siteContent.characterMeta.debutDate },
    { label: t('about.meta.birthday'), value: siteContent.characterMeta.birthday },
    { label: t('about.meta.height'), value: siteContent.characterMeta.height },
    { label: t('about.meta.oshiMark'), value: siteContent.characterMeta.oshiMark },
    { label: t('about.meta.fanName'), value: pickText(siteContent.characterMeta.fanName, lang) },
    { label: t('about.meta.languages'), value: pickText(siteContent.characterMeta.languages, lang) },
    { label: t('about.meta.affiliation'), value: pickText(siteContent.characterMeta.affiliation, lang) },
  ];

  const scrollToReveal = () => {
    document.getElementById('about-reveal-aperture')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      aria-label={t('about.title')}
      className="anime-halftone relative z-10 border-b-2 border-[var(--accent)] bg-[var(--bg-page)] pt-10 pb-14 text-[var(--text-main)] sm:pt-12 sm:pb-16 lg:min-h-[82vh] lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Identity & Spec Ledger */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <ScrollReveal direction="up">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border-strong)] pb-4">
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                    <span className="inline-flex h-5 w-5 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
                      <StarOrnament size={10} />
                    </span>
                    <span>{t('about.eyebrow')}</span>
                  </div>
                  <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-muted)]">
                    人物紹介
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap items-end gap-x-5 gap-y-2">
                  <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-tight sm:text-6xl lg:text-[5rem]">
                    {siteContent.heroTitle}
                  </h1>
                  <span className="font-jp anime-vertical-text border-l border-[var(--border-strong)] pl-3 text-lg tracking-[0.26em] text-[var(--text-muted)] sm:text-xl">
                    {siteContent.heroJapaneseName}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <span className="h-[2px] w-12 bg-[var(--accent)]" />
                  <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--text-muted)]">
                    {pickText(siteContent.heroEyebrow, lang)}
                  </span>
                </div>

                <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base sm:leading-loose">
                  {pickText(siteContent.aboutIntro, lang)}
                </p>
              </div>
            </ScrollReveal>

            {/* 7-field Editorial Profile Ledger */}
            <ScrollReveal direction="up" delayMs={90}>
              <div className="mt-8 border-t-2 border-[var(--border-strong)] pt-4">
                <dl className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                  {metaRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] py-2.5 text-sm sm:block"
                    >
                      <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-soft)]">
                        {row.label}
                      </dt>
                      <dd className="font-medium text-[var(--text-main)] sm:mt-0.5">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={scrollToReveal}
                    className="group inline-flex cursor-pointer items-center gap-2.5 border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--text-contrast)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>{lang === 'vi' ? 'Cuộn mở khung cảnh' : 'Scroll to reveal backdrop'}</span>
                    <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" strokeWidth={1.7} />
                  </button>
                  <span className="text-[11px] text-[var(--text-soft)]">
                    ✦❄ · 01 / PROFILE COVER
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Anchored Character Key Visual Frame with subtle counter-float */}
          <div className="lg:col-span-5" ref={portraitRef}>
            <ScrollReveal direction="scale" delayMs={80} className="h-full">
              <div
                className="h-full will-change-transform"
                style={{
                  transform: 'translate3d(0, calc(var(--scroll-drift, 0) * -12px), 0)',
                }}
              >
                <CharacterPortraitPlaceholder
                  variant="about"
                  className="h-full min-h-[440px] w-full"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
