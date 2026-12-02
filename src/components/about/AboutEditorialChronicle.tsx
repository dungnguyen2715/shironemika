import React, { useRef, useState } from 'react';
import { ArrowUpRight, Calendar, Check, Copy, Mail, MapPin, Sparkles } from 'lucide-react';
import { AnimeCornerReticles, StarOrnament } from '@/components/ArtPlaceholders';
import { useScrollProgress } from '@/components/about/useScrollProgress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { MOCK_MEDIA } from '@/data/mockMedia';
import { pickText } from '@/utils/format';

export const AboutEditorialChronicle: React.FC = () => {
  const { siteContent, news, achievements, events, lang, t } = useApp();
  const [copied, setCopied] = useState(false);

  const milestoneRef = useRef<HTMLElement>(null);
  useScrollProgress(milestoneRef, { mode: 'viewport', restingProgress: 0.5 });

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(siteContent.contactEmail).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const socialItems = [
    { name: 'YouTube', handle: '@shironemika', jp: '動画チャンネル', url: siteContent.socials.youtube },
    { name: 'X (Twitter)', handle: '@shironemika', jp: '最新情報', url: siteContent.socials.x },
    { name: 'Facebook', handle: 'Shirone Mika Official', jp: 'コミュニティ', url: siteContent.socials.facebook },
    { name: 'TikTok', handle: '@shironemika', jp: 'ショート動画', url: siteContent.socials.tiktok },
  ];

  return (
    <>
      {/* 03 / NEWS RESURFACE LEDGER (Overlaps cleanly onto Bright Page Surface) */}
      <section
        aria-label={t('about.news.title')}
        className="relative z-30 border-t-2 border-[var(--accent)] bg-[var(--bg-page)] pt-14 pb-20 lg:-mt-14 lg:pt-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Sticky Editorial Heading Column on Desktop */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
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
                <span className="font-jp text-xs tracking-[0.26em] text-[var(--text-muted)]">
                  お知らせ · BULLETIN
                </span>
              </div>
            </div>

            {/* Clean Typographic Dispatch Rows */}
            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-strong)] lg:col-span-8">
              {news.map((item, idx) => (
                <article
                  key={item.id}
                  className="group relative py-7 transition-colors hover:bg-[var(--bg-subtle)] sm:px-5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-0 w-1 origin-top scale-y-0 bg-[var(--accent)] transition-transform duration-300 group-hover:scale-y-100"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-semibold text-[var(--text-soft)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <time className="text-xs font-medium tracking-[0.14em] text-[var(--text-muted)]">
                        {item.date}
                      </time>
                    </div>
                    <Badge variant="accent">{pickText(item.tag, lang)}</Badge>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-semibold leading-snug text-[var(--text-main)] sm:text-[1.7rem]">
                    {pickText(item.title, lang)}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                    {pickText(item.summary, lang)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04 / ACHIEVEMENTS — ASYMMETRIC GALLERY CORRIDOR */}
      <section
        ref={milestoneRef}
        aria-label={t('about.achievements.title')}
        className="anime-celestial-bg relative overflow-x-clip border-y border-[var(--border-hairline)] bg-[var(--bg-surface)] py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-strong)] pb-5">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                <StarOrnament size={12} className="text-[var(--text-main)]" />
                <span>{t('about.achievements.eyebrow')}</span>
              </div>
              <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                {t('about.achievements.title')}
              </h2>
            </div>
            <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-muted)]">
              活動の軌跡 · CHRONICLE
            </span>
          </div>

          <ol className="mt-14 space-y-12 lg:space-y-16">
            {achievements.map((ach, index) => {
              const reversed = index % 2 === 1;
              const isPortrait = ach.imageUrl?.includes('mika-character');
              const driftFactor = reversed ? -16 : 16;

              return (
                <li
                  key={ach.id}
                  className="grid items-center gap-8 border-b border-[var(--border-hairline)] pb-12 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-10"
                >
                  {/* Visual Plate */}
                  {(ach.imageUrl || ach.imageLabel) && (
                    <div
                      className={`relative lg:col-span-5 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
                    >
                      <div
                        className="relative aspect-[16/10] overflow-hidden border border-[var(--border-strong)] bg-[#202A56] will-change-transform"
                        style={{
                          transform: `translate3d(0, calc(var(--scroll-offset, 0) * ${driftFactor}px), 0)`,
                        }}
                      >
                        <AnimeCornerReticles contrast />
                        {ach.imageUrl && (
                          <img
                            src={ach.imageUrl}
                            alt={pickText(ach.title, lang)}
                            className={`h-full w-full object-cover transition duration-500 hover:scale-[1.03] ${
                              isPortrait ? 'object-top' : 'object-center'
                            }`}
                          />
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#202A56]/75 via-transparent to-transparent" />
                        {ach.imageLabel && (
                          <span className="absolute bottom-3 left-3 z-10 bg-[#202A56]/90 px-3 py-1 font-display text-xs font-semibold tracking-[0.16em] uppercase text-[#F7E4A4]">
                            {ach.imageLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Editorial Narrative Column */}
                  <div
                    className={`lg:col-span-7 ${reversed ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-display text-3xl font-semibold text-[var(--text-soft)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <Badge variant="contrastLight">{ach.date}</Badge>
                    </div>
                    <h3 className="mt-3 font-display text-3xl font-semibold leading-tight text-[var(--text-main)]">
                      {pickText(ach.title, lang)}
                    </h3>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                      {pickText(ach.description, lang)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 05 / EVENTS & FESTIVALS — CONTRAST EXHIBITION PLATES */}
      <section
        aria-label={t('about.events.title')}
        className="anime-halftone-contrast border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] py-20 text-[var(--text-contrast)]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-contrast)] pb-5">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
                <span className="inline-flex h-4 w-4 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
                  <StarOrnament size={10} />
                </span>
                <span>{t('about.events.eyebrow')}</span>
              </div>
              <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                {t('about.events.title')}
              </h2>
            </div>
            <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-contrast-muted)]">
              イベント出演 · EXHIBITIONS
            </span>
          </div>

          <div className="mt-10 space-y-6">
            {events.map((evt) => (
              <article
                key={evt.id}
                className="grid overflow-hidden border border-[var(--border-contrast-strong)] bg-[var(--bg-contrast-soft)] lg:grid-cols-12"
              >
                {/* Exhibition Photo Strip */}
                <div className="relative min-h-[210px] overflow-hidden bg-[#202A56] lg:col-span-4">
                  <AnimeCornerReticles contrast />
                  {evt.imageUrl && (
                    <img
                      src={evt.imageUrl}
                      alt={pickText(evt.name, lang)}
                      className={`h-full w-full object-cover ${
                        evt.imageUrl.includes('standee') || evt.imageUrl.includes('mika-character')
                          ? 'object-top'
                          : 'object-center'
                      }`}
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#202A56]/80 via-[#202A56]/15 to-transparent" />
                  <span className="absolute bottom-3 left-3 z-10 border border-[#F7E4A4]/70 bg-[#202A56]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#F7E4A4]">
                    {evt.imageLabel || 'EVENT ARCHIVE'}
                  </span>
                </div>

                {/* Details */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="accent">{t(`about.events.${evt.category}`)}</Badge>
                        <span className="inline-flex items-center border border-[var(--border-contrast)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--text-contrast)]">
                          {t(`about.events.${evt.status}`)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-contrast-muted)]">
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

                    <h3 className="mt-4 font-display text-3xl font-semibold leading-snug text-[var(--text-contrast)]">
                      {pickText(evt.name, lang)}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-contrast-muted)] sm:text-[15px]">
                      {pickText(evt.description, lang)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 06 / SOCIAL CHANNELS & 07 / CONTACT FOLIO */}
      <section aria-label={t('about.contact.title')} className="bg-[var(--bg-page)] pt-20 pb-2">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                <StarOrnament size={12} className="text-[var(--text-main)]" />
                <span>{t('about.social.eyebrow')}</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                {t('about.social.title')}
              </h2>

              <div className="mt-6 border-t-2 border-[var(--border-strong)]">
                {socialItems.map((item) => (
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

            {/* Ambient Contact Card with subtle Stage Texture */}
            <div className="relative flex flex-col justify-between overflow-hidden border border-[var(--border-strong)] bg-[#202A56] p-7 text-[#F0F5FF] sm:p-9 lg:col-span-6">
              <img
                src={MOCK_MEDIA.celestialStage}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
              />
              <div className="anime-halftone-contrast pointer-events-none absolute inset-0 opacity-70" />

              <div className="relative z-10">
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F7E4A4]">
                  <StarOrnament size={12} />
                  <span>{t('about.contact.eyebrow')}</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                  {t('about.contact.title')}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#F0F5FF]/85 sm:text-[15px]">
                  {pickText(siteContent.contactNote, lang)}
                </p>
              </div>

              <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-3 border border-[#F7E4A4]/45 bg-[#202A56]/85 px-4 py-3.5 backdrop-blur-xs">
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
          </div>
        </div>
      </section>
    </>
  );
};
