import React, { useState } from 'react';
import { ArrowUpRight, Calendar, Check, Copy, Mail, MapPin, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CharacterPortraitPlaceholder, StarOrnament } from '../components/ArtPlaceholders';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { pickText } from '../utils/format';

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
    { name: 'YouTube', handle: '@shironemika', url: siteContent.socials.youtube },
    { name: 'X (Twitter)', handle: '@shironemika', url: siteContent.socials.x },
    { name: 'Facebook', handle: 'Shirone Mika Official', url: siteContent.socials.facebook },
    { name: 'TikTok', handle: '@shironemika', url: siteContent.socials.tiktok },
  ];

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      <main>
        {/* A. Character Introduction */}
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16">
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
            <StarOrnament size={12} className="text-[var(--brand-golden-star)]" />
            <span>{t('about.eyebrow')}</span>
          </div>

          <div className="mt-6 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <CharacterPortraitPlaceholder
                variant="about"
                className="aspect-[4/5] w-full"
              />
            </div>

            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-baseline gap-4">
                <h1 className="font-display text-5xl font-semibold tracking-tight sm:text-6xl">
                  {siteContent.heroTitle}
                </h1>
                <span className="font-display text-2xl italic text-[var(--text-muted)]">
                  {siteContent.heroJapaneseName}
                </span>
              </div>

              <p className="mt-5 text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                {pickText(siteContent.aboutIntro, lang)}
              </p>

              {/* Editorial Key-Value Dossier */}
              <div className="mt-8 border-t border-[var(--border-strong)]">
                {metaRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-12 items-baseline border-b border-[var(--border-hairline)] py-3 text-sm"
                  >
                    <dt className="col-span-5 text-xs font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] sm:col-span-4">
                      {row.label}
                    </dt>
                    <dd className="col-span-7 font-medium text-[var(--text-main)] sm:col-span-8">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* B. Character Profile (Lore, Goals, Activities) */}
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
              <StarOrnament size={12} className="text-[var(--brand-golden-star)]" />
              <span>{t('about.profile.eyebrow')}</span>
            </div>

            <div className="mt-8 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">
                  {pickText(siteContent.aboutLoreTitle, lang)}
                </h2>
                <p className="mt-4 text-sm leading-loose text-[var(--text-muted)] sm:text-[15px]">
                  {pickText(siteContent.aboutLore, lang)}
                </p>
              </div>

              <div className="space-y-8 border-t border-[var(--border-hairline)] pt-8 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    {pickText(siteContent.aboutGoalsTitle, lang)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                    {pickText(siteContent.aboutGoals, lang)}
                  </p>
                </div>

                <div className="border-t border-[var(--border-hairline)] pt-6">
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

        {/* C. News Section — Visually Distinct Contrast Editorial Band */}
        <section className="border-y border-[var(--border-strong)] bg-[var(--bg-contrast)] py-16 text-[var(--text-contrast)]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--text-contrast)]/20 pb-6">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--brand-golden-star)]">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{t('about.news.eyebrow')}</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                  {t('about.news.title')}
                </h2>
              </div>
            </div>

            <div className="mt-8 divide-y divide-[var(--text-contrast)]/18">
              {news.map((item) => (
                <article
                  key={item.id}
                  className="grid gap-3 py-6 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <div className="flex items-center gap-3 md:col-span-3">
                    <time className="text-xs tracking-[0.14em] opacity-80">{item.date}</time>
                    <span className="bg-[var(--brand-golden-star)] px-2 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#202A56]">
                      {pickText(item.tag, lang)}
                    </span>
                  </div>
                  <div className="md:col-span-9">
                    <h3 className="font-display text-2xl font-semibold leading-snug">
                      {pickText(item.title, lang)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed opacity-85">
                      {pickText(item.summary, lang)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* D. Achievements and Milestones — Editorial Timeline */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
            <StarOrnament size={12} className="text-[var(--brand-golden-star)]" />
            <span>{t('about.achievements.eyebrow')}</span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            {t('about.achievements.title')}
          </h2>

          <ol className="relative mt-10 space-y-8 border-l border-[var(--border-strong)] pl-6 sm:pl-8">
            {achievements.map((ach) => (
              <li key={ach.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[31px] flex h-3.5 w-3.5 items-center justify-center border border-[var(--border-strong)] bg-[var(--accent)] sm:-left-[39px]"
                />
                <div className="grid gap-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-9">
                    <time className="text-xs font-medium tracking-[0.16em] uppercase text-[var(--text-muted)]">
                      {ach.date}
                    </time>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--text-main)]">
                      {pickText(ach.title, lang)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {pickText(ach.description, lang)}
                    </p>
                  </div>
                  {ach.imageLabel && (
                    <div className="flex aspect-[4/3] items-center justify-center border border-dashed border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-center sm:col-span-3">
                      <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-[var(--text-muted)]">
                        {ach.imageLabel}
                      </span>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* E. Events and Festivals */}
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
              <StarOrnament size={12} className="text-[var(--brand-golden-star)]" />
              <span>{t('about.events.eyebrow')}</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {t('about.events.title')}
            </h2>

            <div className="mt-8 space-y-5">
              {events.map((evt) => (
                <article
                  key={evt.id}
                  className="grid gap-5 border border-[var(--border-hairline)] bg-[var(--bg-page)] p-6 md:grid-cols-12 md:items-center"
                >
                  <div className="md:col-span-3">
                    <div className="flex flex-wrap gap-2">
                      <span className="bg-[var(--accent)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--accent-ink)]">
                        {t(`about.events.${evt.category}`)}
                      </span>
                      <span className="border border-[var(--border-hairline)] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--text-muted)]">
                        {t(`about.events.${evt.status}`)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>{evt.date}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>{pickText(evt.location, lang)}</span>
                    </div>
                  </div>

                  <div className="md:col-span-6">
                    <h3 className="font-display text-2xl font-semibold text-[var(--text-main)]">
                      {pickText(evt.name, lang)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {pickText(evt.description, lang)}
                    </p>
                  </div>

                  <div className="flex aspect-[16/10] items-center justify-center border border-dashed border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 text-center md:col-span-3">
                    <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-[var(--text-muted)]">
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
          <div className="grid gap-12 lg:grid-cols-12">
            {/* F. Social Links */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
                <StarOrnament size={12} className="text-[var(--brand-golden-star)]" />
                <span>{t('about.social.eyebrow')}</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold">
                {t('about.social.title')}
              </h2>

              <div className="mt-6 border-t border-[var(--border-strong)]">
                {socialItems.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between border-b border-[var(--border-hairline)] py-4 transition hover:bg-[var(--accent-surface)] hover:px-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-main)]">{item.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">{item.handle}</p>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-main)]"
                      strokeWidth={1.5}
                    />
                  </a>
                ))}
              </div>
            </div>

            {/* G. Contact */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
                <StarOrnament size={12} className="text-[var(--brand-golden-star)]" />
                <span>{t('about.contact.eyebrow')}</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold">
                {t('about.contact.title')}
              </h2>

              <div className="mt-6 border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8">
                <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                  {pickText(siteContent.contactNote, lang)}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3">
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-main)]">
                    <Mail className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.6} />
                    <span>{siteContent.contactEmail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-3 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={1.7} />
                        <span>{t('common.copied')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>{t('about.contact.copyEmail')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
