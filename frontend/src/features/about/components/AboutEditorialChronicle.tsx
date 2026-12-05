import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, Check, Copy, Mail, MapPin, Sparkles } from 'lucide-react';
import { AnimeCornerReticles, StarOrnament } from '@/shared/components/ArtPlaceholders';
import { ScrollReveal, useScrollDrift } from '@/features/about/components/AboutScrollChoreography';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { useApp } from '@/shared/context/AppContext';
import { MOCK_MEDIA } from '@/shared/data/mockMedia';
import { pickText } from '@/shared/utils/format';

/**
 * Layer 2/3 — Alternating Opaque & Transparent Chronicle Bands.
 * Harmonizes Midnight Blue (#202A56) for Starlight and Deep Nebula Violet (#35234F) for Galaxy,
 * paired with staggered scroll-triggered choreography and foreground drift.
 */
export const AboutEditorialChronicle: React.FC = () => {
  const { siteContent, news, achievements, events, lang, theme, t } = useApp();
  const [copied, setCopied] = useState(false);
  const milestoneSectionRef = useRef<HTMLElement>(null);

  useScrollDrift(milestoneSectionRef);

  const isDark = theme === 'dark';
  const glassSurface = isDark ? 'bg-[#35234F]/92' : 'bg-[#202A56]/90';
  const scrimBottom = isDark
    ? 'from-[#35234F]/85 via-[#35234F]/18'
    : 'from-[#202A56]/80 via-[#202A56]/15';
  const frameBg = isDark ? 'bg-[#35234F]' : 'bg-[#202A56]';

  /** Swaps generic celestial stage thumbnails to the purple Galaxy stage when Galaxy mode is active. */
  const resolveThemeImage = (url?: string) => {
    if (!url) return url;
    if (isDark && url === MOCK_MEDIA.celestialStage) {
      return MOCK_MEDIA.celestialStageGalaxy;
    }
    return url;
  };

  const latestEvents = useMemo(
    () => [...events].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
    [events]
  );

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(siteContent.contactEmail).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const socialHandle = (url: string) => {
    try {
      const parsed = new URL(url);
      const segment = parsed.pathname.split('/').filter(Boolean).pop() ?? parsed.hostname;
      return segment.startsWith('@') ? segment : `@${segment}`;
    } catch { return ''; }
  };

  const socialItems = [
    { name: 'YouTube', handle: socialHandle(siteContent.socials.youtube), jp: '動画チャンネル', url: siteContent.socials.youtube },
    { name: 'X (Twitter)', handle: socialHandle(siteContent.socials.x), jp: '最新情報', url: siteContent.socials.x },
    { name: 'Facebook', handle: socialHandle(siteContent.socials.facebook), jp: 'コミュニティ', url: siteContent.socials.facebook },
    { name: 'TikTok', handle: socialHandle(siteContent.socials.tiktok), jp: 'ショート動画', url: siteContent.socials.tiktok },
  ];

  return (
    <>
      {/* SECTION 03 — OPAQUE CONTRAST BAND: GOALS, CREATIVE DIRECTION & NEWS */}
      <section
        aria-label={t('about.news.title')}
        className="anime-halftone-contrast relative z-10 border-y-2 border-[var(--accent)] bg-[var(--bg-contrast)] py-20 text-[var(--text-contrast)]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Vision & Creative Direction */}
          <div className="grid gap-10 border-b border-[var(--border-contrast)] pb-14 lg:grid-cols-12">
            <ScrollReveal direction="left" className="lg:col-span-6">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
                  <span className="inline-flex h-5 w-5 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
                    <StarOrnament size={10} />
                  </span>
                  <span>02.2 / VISION</span>
                </div>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  {pickText(siteContent.aboutGoalsTitle, lang)}
                </h2>
                <p className="mt-4 text-sm leading-loose text-[var(--text-contrast-muted)] sm:text-[15px]">
                  {pickText(siteContent.aboutGoals, lang)}
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal
              direction="right"
              delayMs={100}
              className="border-t border-[var(--border-contrast)] pt-8 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
                  <span>02.3 / CREATIVE DIRECTION</span>
                  <span className="font-jp text-[var(--text-contrast-muted)]">活動・音楽</span>
                </div>
                <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  {t('about.profile.directionTitle')}
                </h3>
                <p className="mt-4 text-sm leading-loose text-[var(--text-contrast-muted)] sm:text-[15px]">
                  {pickText(siteContent.aboutDirection, lang)}
                </p>
              </div>
            </ScrollReveal>
          </div>

          {/* 03 / News Dispatch Split */}
          <div className="grid gap-10 pt-14 lg:grid-cols-12">
            <ScrollReveal direction="up" className="lg:col-span-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
                  <span className="inline-flex h-5 w-5 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
                    <Sparkles className="h-3 w-3" strokeWidth={1.8} />
                  </span>
                  <span>{t('about.news.eyebrow')}</span>
                </div>
                <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                  {t('about.news.title')}
                </h2>
                <div className="mt-5 flex items-center gap-3">
                  <span className="h-[2px] w-10 bg-[var(--accent)]" />
                  <span className="font-jp text-xs tracking-[0.26em] text-[var(--text-contrast-muted)]">
                    お知らせ · BULLETIN
                  </span>
                </div>
                <div className="mt-6">
                  <Link
                    to="/events?tab=news"
                    className="inline-flex items-center gap-1.5 border border-[var(--border-contrast)] px-3.5 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-contrast)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <span>{t('about.events.viewAll')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            <div className="divide-y divide-[var(--border-contrast)] border-y border-[var(--border-contrast-strong)] lg:col-span-8">
              {news.length === 0 ? <p className="py-6 text-sm text-[var(--text-contrast-muted)]">{lang === 'vi' ? 'Chưa có tin tức được công bố.' : 'No news has been published.'}</p> : news.map((item, idx) => (
                <ScrollReveal key={item.id} direction="up" delayMs={idx * 75}>
                  <Link
                    to={`/events/news/${item.id}`}
                    className="group relative block py-6 transition-colors hover:bg-[var(--bg-contrast-soft)] sm:px-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-lg font-semibold text-[var(--text-contrast-accent)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <time className="text-xs font-medium tracking-[0.14em] text-[var(--text-contrast-muted)]">
                          {item.date}
                        </time>
                      </div>
                      <Badge variant="accent">{pickText(item.tag, lang)}</Badge>
                    </div>

                    <h3 className="mt-2.5 font-display text-2xl font-semibold leading-snug text-[var(--text-contrast)] group-hover:underline">
                      {pickText(item.title, lang)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-contrast-muted)] sm:text-[15px]">
                      {pickText(item.summary, lang)}
                    </p>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04 — TRANSPARENT REVEAL CORRIDOR: ACHIEVEMENTS OVER FIXED BACKDROP */}
      <section
        ref={milestoneSectionRef}
        aria-label={t('about.achievements.title')}
        className="relative z-10 bg-transparent py-20 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="scale">
            <div className={`flex flex-wrap items-end justify-between gap-4 border border-[#F7E4A4]/50 ${glassSurface} px-6 py-5 text-[#F0F5FF] shadow-xl backdrop-blur-sm sm:px-8`}>
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F7E4A4]">
                  <StarOrnament size={12} />
                  <span>{t('about.achievements.eyebrow')}</span>
                </div>
                <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  {t('about.achievements.title')}
                </h2>
              </div>
              <span className="font-jp text-xs tracking-[0.24em] text-[#F0F5FF]/80">
                活動の軌跡 · CHRONICLE
              </span>
            </div>
          </ScrollReveal>

          <ol className="mt-12 space-y-10 lg:mt-16 lg:space-y-14">
            {achievements.length === 0 ? <p className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)]/90 p-6 text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Chưa có thành tựu được công bố.' : 'No achievements have been published.'}</p> : achievements.map((ach, index) => {
              const reversed = index % 2 === 1;
              const imgSrc = resolveThemeImage(ach.imageUrl);
              const isPortrait = imgSrc?.includes('mika-character');
              const driftAmt = reversed ? -12 : 12;

              return (
                <li
                  key={ach.id}
                  className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10"
                >
                  {(imgSrc || ach.imageLabel) && (
                    <ScrollReveal
                      direction={reversed ? 'right' : 'left'}
                      className={`relative lg:col-span-5 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
                    >
                      <div
                        className={`relative aspect-[16/10] overflow-hidden border border-[#F7E4A4]/60 ${frameBg} shadow-2xl will-change-transform`}
                        style={{
                          transform: `translate3d(0, calc(var(--scroll-drift, 0) * ${driftAmt}px), 0)`,
                        }}
                      >
                        <AnimeCornerReticles contrast />
                        {imgSrc && (
                          <img
                            src={imgSrc}
                            alt={pickText(ach.title, lang)}
                            className={`h-full w-full object-cover ${
                              isPortrait ? 'object-top' : 'object-center'
                            }`}
                          />
                        )}
                        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${scrimBottom} to-transparent`} />
                        {ach.imageLabel && (
                          <span className={`absolute bottom-3 left-3 z-10 ${glassSurface} px-3 py-1 font-display text-xs font-semibold tracking-[0.16em] uppercase text-[#F7E4A4]`}>
                            {ach.imageLabel}
                          </span>
                        )}
                      </div>
                    </ScrollReveal>
                  )}

                  <ScrollReveal
                    direction={reversed ? 'left' : 'right'}
                    delayMs={90}
                    className={`lg:col-span-7 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
                  >
                    <div className="border border-[var(--border-strong)] bg-[var(--bg-page)]/94 p-6 text-[var(--text-main)] shadow-2xl backdrop-blur-sm sm:p-8">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-3xl font-semibold text-[var(--text-soft)]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <Badge variant="contrastLight">{ach.date}</Badge>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-semibold leading-tight sm:text-3xl">
                        {pickText(ach.title, lang)}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                        {pickText(ach.description, lang)}
                      </p>
                    </div>
                  </ScrollReveal>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* SECTION 05 — OPAQUE SURFACE BAND: EVENTS & FESTIVALS (TOP 3 LATEST + VIEW ALL) */}
      <section
        aria-label={t('about.events.title')}
        className="anime-halftone relative z-10 border-y-2 border-[var(--accent)] bg-[var(--bg-page)] py-20 text-[var(--text-main)]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-strong)] pb-5">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                  <span className="inline-flex h-5 w-5 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
                    <StarOrnament size={10} />
                  </span>
                  <span>{t('about.events.eyebrow')}</span>
                </div>
                <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                  {t('about.events.title')}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-muted)]">
                  イベント出演 · EXHIBITIONS
                </span>
                <Button asChild variant="outline" size="sm">
                  <Link to="/events">
                    <span>{t('about.events.viewAll')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </ScrollReveal>

          <div className="mt-10 space-y-6">
            {latestEvents.map((evt, idx) => {
              const imgSrc = resolveThemeImage(evt.imageUrl);
              return (
                <ScrollReveal key={evt.id} direction="up" delayMs={idx * 85}>
                  <Link
                    to={`/events/${evt.id}`}
                    className="group grid overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)] transition hover:-translate-y-0.5 hover:border-[var(--accent)] lg:grid-cols-12"
                  >
                    <div className={`relative min-h-[210px] overflow-hidden ${frameBg} lg:col-span-4`}>
                      <AnimeCornerReticles contrast />
                      {imgSrc && (
                        <img
                          src={imgSrc}
                          alt={pickText(evt.name, lang)}
                          className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] ${
                            imgSrc.includes('standee') || imgSrc.includes('mika-character')
                              ? 'object-top'
                              : 'object-center'
                          }`}
                        />
                      )}
                      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${scrimBottom} to-transparent`} />
                      <span className={`absolute bottom-3 left-3 z-10 border border-[#F7E4A4]/70 ${glassSurface} px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#F7E4A4]`}>
                        {evt.imageLabel || 'EVENT ARCHIVE'}
                      </span>
                    </div>

                    <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="accent">{t(`about.events.${evt.category}`)}</Badge>
                            <span className="inline-flex items-center border border-[var(--border-strong)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--text-main)]">
                              {t(`about.events.${evt.status}`)}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                              {evt.date}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
                              {pickText(evt.location, lang)}
                            </span>
                          </div>
                        </div>

                        <h3 className="mt-4 font-display text-3xl font-semibold leading-snug text-[var(--text-main)] group-hover:underline">
                          {pickText(evt.name, lang)}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                          {pickText(evt.description, lang)}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-end gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--text-main)]">
                        <span>{t('about.events.viewDetail')}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>

          <ScrollReveal direction="up" delayMs={100}>
            <div className="mt-8 flex justify-end">
              <Button asChild variant="default">
                <Link to="/events">
                  <span>{t('about.events.viewAll')} ({events.length})</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 06 — TRANSPARENT CLOSING BAND: SOCIAL & CONTACT OVER FIXED BACKDROP */}
      <section
        aria-label={t('about.contact.title')}
        className="relative z-10 bg-transparent py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <ScrollReveal direction="left" className="lg:col-span-6">
              <div className="h-full border border-[var(--border-strong)] bg-[var(--bg-page)]/95 p-7 text-[var(--text-main)] shadow-2xl backdrop-blur-sm sm:p-9">
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                  <StarOrnament size={12} className="text-[var(--text-main)]" />
                  <span>{t('about.social.eyebrow')}</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                  {t('about.social.title')}
                </h2>

                <div className="mt-6 border-t-2 border-[var(--border-strong)]">
                  {socialItems.filter((item) => Boolean(item.url)).map((item) => (
                    <a
                      key={item.name}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between border-b border-[var(--border-hairline)] py-4 transition hover:bg-[var(--bg-contrast)] hover:px-4 hover:text-[var(--text-contrast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <p className="text-sm font-semibold">{item.name}</p>
                          <span className="font-jp text-[11px] opacity-65">{item.jp}</span>
                        </div>
                        <p className="text-xs opacity-75">{item.handle}</p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right" delayMs={100} className="lg:col-span-6">
              <div className={`flex h-full flex-col justify-between border border-[#F7E4A4]/60 ${glassSurface} p-7 text-[#F0F5FF] shadow-2xl backdrop-blur-sm sm:p-9`}>
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F7E4A4]">
                    <StarOrnament size={12} />
                    <span>{t('about.contact.eyebrow')}</span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                    {t('about.contact.title')}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#F0F5FF]/88 sm:text-[15px]">
                    {pickText(siteContent.contactNote, lang)}
                  </p>
                </div>

                <div className={`mt-8 flex flex-wrap items-center justify-between gap-3 border border-[#F7E4A4]/45 ${frameBg}/85 px-4 py-3.5`}>
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F0F5FF]">
                    <Mail className="h-4 w-4 text-[#F7E4A4]" strokeWidth={1.7} />
                    <span>{siteContent.contactEmail}</span>
                  </div>
                  <Button type="button" variant="accent" size="sm" onClick={handleCopyEmail}>
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>{t('common.copied')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                        <span>{t('about.contact.copyEmail')}</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  );
};
