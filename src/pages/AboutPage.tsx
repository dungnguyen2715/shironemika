import React, { useState } from 'react';
import { ArrowUpRight, Calendar, Check, Copy, Mail, MapPin, Sparkles } from 'lucide-react';
import { CharacterPortraitPlaceholder, StarOrnament } from '@/components/ArtPlaceholders';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { pickText } from '@/utils/format';

export const AboutPage: React.FC = () => {
  const { siteContent, news, achievements, events, lang, t } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(siteContent.contactEmail).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const metaRows = [
    { label: t('about.meta.debut'), value: siteContent.characterMeta.debutDate },
    { label: t('about.meta.birthday'), value: siteContent.characterMeta.birthday },
    { label: t('about.meta.height'), value: siteContent.characterMeta.height },
    { label: t('about.meta.oshiMark'), value: siteContent.characterMeta.oshiMark },
    { label: t('about.meta.fanName'), value: pickText(siteContent.characterMeta.fanName, lang) },
    { label: t('about.meta.languages'), value: pickText(siteContent.characterMeta.languages, lang) },
    { label: t('about.meta.affiliation'), value: pickText(siteContent.characterMeta.affiliation, lang) },
  ];

  const socialItems = [
    { name: 'YouTube', handle: '@shironemika', jp: '動画チャンネル', url: siteContent.socials.youtube },
    { name: 'X (Twitter)', handle: '@shironemika', jp: '最新情報', url: siteContent.socials.x },
    { name: 'Facebook', handle: 'Shirone Mika Official', jp: 'コミュニティ', url: siteContent.socials.facebook },
    { name: 'TikTok', handle: '@shironemika', jp: 'ショート動画', url: siteContent.socials.tiktok },
  ];

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      <main>
        {/* A. Character Introduction */}
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            <div className="anime-halftone-contrast flex flex-col justify-between border border-[var(--border-strong)] bg-[var(--bg-contrast)] p-7 text-[var(--text-contrast)] sm:p-10 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border-contrast)] pb-4">
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--accent)]">
                    <StarOrnament size={12} />
                    <span>{t('about.eyebrow')}</span>
                  </div>
                  <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-contrast-muted)]">
                    人物紹介
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap items-baseline gap-4">
                  <h1 className="font-display text-5xl font-semibold tracking-tight sm:text-6xl">
                    {siteContent.heroTitle}
                  </h1>
                  <span className="font-jp text-2xl text-[var(--accent)]">
                    {siteContent.heroJapaneseName}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--text-contrast-muted)] sm:text-base">
                  {pickText(siteContent.aboutIntro, lang)}
                </p>
              </div>

              <dl className="mt-8 border-t-2 border-[var(--accent)] pt-2">
                {metaRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-12 items-baseline border-b border-[var(--border-contrast)] py-2.5 text-sm"
                  >
                    <dt className="col-span-5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--accent)] sm:col-span-4">
                      {row.label}
                    </dt>
                    <dd className="col-span-7 font-medium text-[var(--text-contrast)] sm:col-span-8">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5">
              <CharacterPortraitPlaceholder
                variant="about"
                className="h-full min-h-[440px] w-full"
              />
            </div>
          </div>
        </section>

        {/* B. Character Profile */}
        <section className="anime-celestial-bg border-t border-[var(--border-hairline)] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between border-b border-[var(--border-strong)] pb-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                <StarOrnament size={12} className="text-[var(--accent)]" />
                <span>{t('about.profile.eyebrow')}</span>
              </div>
              <span className="font-jp text-xs tracking-[0.24em] text-[var(--text-muted)]">
                プロフィール・目標
              </span>
            </div>

            <div className="mt-10 grid gap-10 lg:grid-cols-12">
              <div className="border-l-4 border-[var(--accent)] bg-[var(--bg-elevated)] p-6 sm:p-8 lg:col-span-5">
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">
                  {pickText(siteContent.aboutLoreTitle, lang)}
                </h2>
                <p className="mt-4 text-sm leading-loose text-[var(--text-muted)] sm:text-[15px]">
                  {pickText(siteContent.aboutLore, lang)}
                </p>
              </div>

              <div className="space-y-8 lg:col-span-7">
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8">
                  <h3 className="font-display text-2xl font-semibold">
                    {pickText(siteContent.aboutGoalsTitle, lang)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                    {pickText(siteContent.aboutGoals, lang)}
                  </p>
                </div>

                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8">
                  <h3 className="font-display text-2xl font-semibold">
                    {t('about.profile.directionTitle')}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                    {pickText(siteContent.aboutDirection, lang)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. News Section */}
        <section className="anime-halftone-contrast border-y-2 border-[var(--accent)] bg-[var(--bg-contrast)] py-16 text-[var(--text-contrast)]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-contrast)] pb-5">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>{t('about.news.eyebrow')}</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                  {t('about.news.title')}
                </h2>
              </div>
              <span className="font-jp text-sm tracking-[0.26em] text-[var(--accent)]">
                お知らせ
              </span>
            </div>

            <div className="mt-6 divide-y divide-[var(--border-contrast)]">
              {news.map((item) => (
                <article
                  key={item.id}
                  className="grid gap-3 py-6 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <div className="flex items-center gap-3 md:col-span-3">
                    <time className="text-xs font-medium tracking-[0.14em] text-[var(--text-contrast-muted)]">
                      {item.date}
                    </time>
                    <Badge variant="accent">{pickText(item.tag, lang)}</Badge>
                  </div>
                  <div className="md:col-span-9">
                    <h3 className="font-display text-2xl font-semibold leading-snug">
                      {pickText(item.title, lang)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-contrast-muted)]">
                      {pickText(item.summary, lang)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* D. Achievements & Milestones */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between border-b border-[var(--border-strong)] pb-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                <StarOrnament size={12} className="text-[var(--accent)]" />
                <span>{t('about.achievements.eyebrow')}</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                {t('about.achievements.title')}
              </h2>
            </div>
            <span className="font-jp hidden text-xs tracking-[0.24em] text-[var(--text-muted)] sm:inline">
              活動の軌跡
            </span>
          </div>

          <ol className="relative mt-10 space-y-6 border-l-2 border-[var(--border-strong)] pl-6 sm:pl-9">
            {achievements.map((ach) => (
              <li key={ach.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-5 -left-[33px] h-4 w-4 rotate-45 border-2 border-[var(--border-strong)] bg-[var(--accent)] sm:-left-[45px]"
                />
                <div className="grid overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)] sm:grid-cols-12">
                  <div className="p-6 sm:col-span-9">
                    <Badge variant="contrastLight">{ach.date}</Badge>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[var(--text-main)]">
                      {pickText(ach.title, lang)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {pickText(ach.description, lang)}
                    </p>
                  </div>
                  {(ach.imageUrl || ach.imageLabel) && (
                    <div className="relative flex min-h-[120px] items-center justify-center overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-contrast)] sm:col-span-3 sm:border-t-0 sm:border-l">
                      {ach.imageUrl && (
                        <img
                          src={ach.imageUrl}
                          alt={pickText(ach.title, lang)}
                          className="absolute inset-0 h-full w-full object-cover object-top opacity-75"
                        />
                      )}
                      {ach.imageLabel && (
                        <span className="relative z-10 bg-[var(--bg-contrast)]/90 px-3 py-1 font-display text-sm font-semibold tracking-[0.14em] uppercase text-[var(--accent)]">
                          {ach.imageLabel}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* E. Events & Festivals */}
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between border-b border-[var(--border-strong)] pb-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                  <StarOrnament size={12} className="text-[var(--accent)]" />
                  <span>{t('about.events.eyebrow')}</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                  {t('about.events.title')}
                </h2>
              </div>
              <span className="font-jp hidden text-xs tracking-[0.24em] text-[var(--text-muted)] sm:inline">
                イベント出演
              </span>
            </div>

            <div className="mt-8 space-y-5">
              {events.map((evt) => (
                <article
                  key={evt.id}
                  className="grid overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)] md:grid-cols-12"
                >
                  <div className="flex flex-col justify-between bg-[var(--bg-contrast)] p-5 text-[var(--text-contrast)] md:col-span-4">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="accent">{t(`about.events.${evt.category}`)}</Badge>
                      <Badge variant="contrastOutline">{t(`about.events.${evt.status}`)}</Badge>
                    </div>
                    <div className="mt-4 space-y-1.5 text-xs text-[var(--text-contrast-muted)]">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.6} />
                        <span>{evt.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.6} />
                        <span>{pickText(evt.location, lang)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center p-6 md:col-span-5">
                    <h3 className="font-display text-2xl font-semibold text-[var(--text-main)]">
                      {pickText(evt.name, lang)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {pickText(evt.description, lang)}
                    </p>
                  </div>

                  <div className="relative flex min-h-[140px] items-center justify-center overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-contrast)] text-center md:col-span-3 md:border-t-0 md:border-l">
                    {evt.imageUrl && (
                      <img
                        src={evt.imageUrl}
                        alt={pickText(evt.name, lang)}
                        className="absolute inset-0 h-full w-full object-cover opacity-80"
                      />
                    )}
                    <span className="relative z-10 border border-[var(--accent)] bg-[var(--bg-contrast)]/90 px-3 py-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--accent)]">
                      {evt.imageLabel || 'EVENT ARCHIVE'}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* F. Social Links & G. Contact */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-muted)]">
                <StarOrnament size={12} className="text-[var(--accent)]" />
                <span>{t('about.social.eyebrow')}</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold">
                {t('about.social.title')}
              </h2>

              <div className="mt-6 border-t-2 border-[var(--border-strong)]">
                {socialItems.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between border-b border-[var(--border-hairline)] py-4 transition hover:bg-[var(--bg-contrast)] hover:px-4 hover:text-[var(--text-contrast)]"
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

            <div className="anime-halftone-contrast flex flex-col justify-between border border-[var(--border-strong)] bg-[var(--bg-contrast)] p-7 text-[var(--text-contrast)] sm:p-9 lg:col-span-6">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--accent)]">
                  <StarOrnament size={12} />
                  <span>{t('about.contact.eyebrow')}</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-semibold">
                  {t('about.contact.title')}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-contrast-muted)]">
                  {pickText(siteContent.contactNote, lang)}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border border-[var(--border-contrast)] bg-[var(--bg-contrast-soft)] px-4 py-3.5">
                <div className="flex items-center gap-2.5 text-sm font-semibold">
                  <Mail className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.7} />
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
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
