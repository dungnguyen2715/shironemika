import React from 'react';
import { AnimeCornerReticles, StarOrnament } from '@/shared/components/ArtPlaceholders';
import { ScrollReveal } from '@/features/about/components/AboutScrollChoreography';
import { useApp } from '@/shared/context/AppContext';
import { pickText } from '@/shared/utils/format';

/**
 * Layer 2/3 — Transparent Reveal Aperture (Section 02 — Lore Showcase).
 * Has NO background fill or image of its own; harmonizes Midnight Navy (#202A56) in Starlight
 * and Deep Nebula Violet (#35234F) in Galaxy across scrims & floating editorial plates.
 */
export const AboutRevealAperture: React.FC = () => {
  const { siteContent, lang, theme, t } = useApp();
  const isDark = theme === 'dark';

  const scrimTop = isDark ? 'from-[#35234F]/65' : 'from-[#202A56]/55';
  const scrimBottom = isDark ? 'from-[#35234F]/80' : 'from-[#202A56]/75';
  const pillSurface = isDark ? 'bg-[#35234F]/88' : 'bg-[#202A56]/85';
  const cardSurface = isDark ? 'bg-[#35234F]/92' : 'bg-[#202A56]/90';

  return (
    <section
      id="about-reveal-aperture"
      aria-label={t('about.profile.eyebrow')}
      className="relative z-10 flex min-h-[60vh] flex-col justify-between bg-transparent py-10 sm:py-14 lg:min-h-[84vh] lg:py-16"
    >
      {/* Subtle Top & Bottom Edge Gradients ONLY — middle stays wide open to fixed backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b to-transparent ${scrimTop}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t to-transparent ${scrimBottom}`}
      />

      <AnimeCornerReticles contrast />

      {/* Top Architectural Bar floating over Global Background */}
      <ScrollReveal direction="up" className="relative z-20 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className={`inline-flex items-center gap-2 border border-[#F7E4A4]/50 ${pillSurface} px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F7E4A4] backdrop-blur-xs`}>
            <StarOrnament size={11} />
            <span>{t('about.profile.eyebrow')}</span>
          </div>
          <div className={`inline-flex items-center gap-3 border border-[#F0F5FF]/25 ${pillSurface} px-3.5 py-1.5 text-[11px] tracking-[0.24em] uppercase text-[#F0F5FF]/90 backdrop-blur-xs`}>
            <span className="font-jp">星穹の記憶</span>
            <span className="text-[#F7E4A4]">·</span>
            <span>LORE APERTURE</span>
          </div>
        </div>
      </ScrollReveal>

      {/* Intentional Open Sky Breathing Area on Desktop */}
      <div className="h-24 sm:h-36 lg:h-48" aria-hidden="true" />

      {/* Lower-Left Editorial Monograph anchored above Global Background */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <ScrollReveal direction="left" className="lg:col-span-7">
            <article className={`border border-[#F7E4A4]/55 border-l-4 border-l-[#F7E4A4] ${cardSurface} p-6 text-[#F0F5FF] shadow-2xl backdrop-blur-sm sm:p-9`}>
              <div className="flex items-center justify-between gap-3 border-b border-[#F0F5FF]/20 pb-3 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#F7E4A4]">
                <span>02.1 / CHARACTER LORE</span>
                <span className="font-jp text-[#F0F5FF]/75">背景ストーリー</span>
              </div>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {pickText(siteContent.aboutLoreTitle, lang)}
              </h2>
              <p className="mt-3.5 text-sm leading-loose text-[#F0F5FF]/90 sm:text-[15px]">
                {pickText(siteContent.aboutLore, lang)}
              </p>
            </article>
          </ScrollReveal>

          <ScrollReveal direction="right" delayMs={120} className="hidden justify-end lg:col-span-5 lg:flex">
            <span className={`font-jp border border-[#F7E4A4]/45 ${pillSurface} px-3.5 py-2 text-xs tracking-[0.26em] text-[#F7E4A4] backdrop-blur-xs`}>
              SHIRONE MIKA · WORLDVIEW ✦❄
            </span>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
