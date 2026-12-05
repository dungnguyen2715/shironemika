import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Calendar, MapPin, Sparkles } from 'lucide-react';
import { AnimeCornerReticles } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { useApp } from '@/shared/context/AppContext';
import { MOCK_MEDIA } from '@/shared/data/mockMedia';
import { pickText } from '@/shared/utils/format';

interface EventDetailPageProps {
  kind?: 'event' | 'news';
}

export const EventDetailPage: React.FC<EventDetailPageProps> = ({ kind = 'event' }) => {
  const { eventId, newsId } = useParams<{ eventId?: string; newsId?: string }>();
  const { events, news, lang, theme, t, resourceStatus } = useApp();
  const isDark = theme === 'dark';

  const resolveThemeImg = (url?: string) => {
    if (!url) return undefined;
    if (isDark && url === MOCK_MEDIA.celestialStage) return MOCK_MEDIA.celestialStageGalaxy;
    return url;
  };

  const eventItem = kind === 'event' ? events.find((e) => e.id === eventId) : undefined;
  const newsItem = kind === 'news' ? news.find((n) => n.id === newsId) : undefined;

  const relatedEvents = useMemo(
    () =>
      events
        .filter((e) => e.id !== eventItem?.id)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 3),
    [events, eventItem?.id]
  );

  const relatedNews = useMemo(
    () =>
      news
        .filter((n) => n.id !== newsItem?.id)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 3),
    [news, newsItem?.id]
  );

  if (!eventItem && !newsItem && (resourceStatus.events.loading || resourceStatus.news.loading)) {
    return <main className="min-h-screen bg-[var(--bg-page)] p-10 text-center text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải nội dung…' : 'Loading content…'}</main>;
  }

  if (!eventItem && !newsItem) {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
        <SiteHeader />
        <main className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h1 className="font-display text-3xl font-semibold">404 — Not Found</h1>
          <Button asChild className="mt-6">
            <Link to="/events">
              <ArrowLeft className="h-4 w-4" />
              <span>{t('about.events.backToEvents')}</span>
            </Link>
          </Button>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="ghost" size="sm" className="px-0 hover:bg-transparent">
            <Link to={kind === 'news' ? '/events?tab=news' : '/events'}>
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span>{t('about.events.backToEvents')}</span>
            </Link>
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link to="/about">{t('about.events.backToAbout')}</Link>
          </Button>
        </div>

        {/* Event Detail */}
        {eventItem && (
          <article className="mt-6 border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
            <div className={`relative aspect-[16/8] w-full overflow-hidden border-b-2 border-[var(--accent)] ${isDark ? 'bg-[#35234F]' : 'bg-[#202A56]'}`}>
              <AnimeCornerReticles contrast />
              {resolveThemeImg(eventItem.imageUrl) && <img
                src={resolveThemeImg(eventItem.imageUrl)}
                alt={pickText(eventItem.name, lang)}
                className={`h-full w-full object-cover ${
                  eventItem.imageUrl?.includes('standee') || eventItem.imageUrl?.includes('mika-character') ? 'object-top' : 'object-center'
                }`}
              />}
              <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${isDark ? 'from-[#35234F]/85' : 'from-[#202A56]/80'} via-transparent to-transparent`} />
              <span className={`absolute bottom-4 left-5 z-10 border border-[#F7E4A4]/70 ${isDark ? 'bg-[#35234F]/92' : 'bg-[#202A56]/90'} px-3 py-1 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#F7E4A4]`}>
                {eventItem.imageLabel || 'EVENT ARCHIVE'}
              </span>
            </div>

            <div className="p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">{t(`about.events.${eventItem.category}`)}</Badge>
                  <Badge variant="contrastLight">{t(`about.events.${eventItem.status}`)}</Badge>
                </div>

                <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[var(--text-main)]" strokeWidth={1.6} />
                    {eventItem.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[var(--text-main)]" strokeWidth={1.6} />
                    {pickText(eventItem.location, lang)}
                  </span>
                </div>
              </div>

              <h1 className="mt-6 font-display text-4xl font-semibold leading-tight sm:text-5xl">
                {pickText(eventItem.name, lang)}
              </h1>

              <p className="mt-6 max-w-3xl text-base leading-loose text-[var(--text-muted)]">
                {pickText(eventItem.description, lang)}
              </p>

              <dl className="mt-8 grid gap-4 border-t border-[var(--border-hairline)] pt-6 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-soft)]">
                    {lang === 'vi' ? 'Thời gian' : 'Date'}
                  </dt>
                  <dd className="mt-1 font-semibold">{eventItem.date}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-soft)]">
                    {lang === 'vi' ? 'Địa điểm / Nền tảng' : 'Venue / Platform'}
                  </dt>
                  <dd className="mt-1 font-semibold">{pickText(eventItem.location, lang)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-soft)]">
                    {lang === 'vi' ? 'Trạng thái' : 'Status'}
                  </dt>
                  <dd className="mt-1 font-semibold">{t(`about.events.${eventItem.status}`)}</dd>
                </div>
              </dl>
            </div>
          </article>
        )}

        {/* News Detail */}
        {newsItem && (
          <article className="mt-6 border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-6 w-6 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
                </span>
                <Badge variant="accent">{pickText(newsItem.tag, lang)}</Badge>
              </div>
              <time className="text-xs font-medium tracking-[0.14em] text-[var(--text-muted)]">
                {newsItem.date}
              </time>
            </div>

            <h1 className="mt-6 font-display text-4xl font-semibold leading-tight sm:text-5xl">
              {pickText(newsItem.title, lang)}
            </h1>

            <p className="mt-6 max-w-3xl text-base leading-loose text-[var(--text-muted)]">
              {pickText(newsItem.summary, lang)}
            </p>
          </article>
        )}

        {/* Related Events / News */}
        {eventItem && relatedEvents.length > 0 && (
          <section className="mt-16 border-t border-[var(--border-strong)] pt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-3xl font-semibold">
                {t('about.events.otherEvents')}
              </h2>
              <Link
                to="/events"
                className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.16em] uppercase hover:underline"
              >
                <span>{t('about.events.viewAll')}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {relatedEvents.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/events/${rel.id}`}
                  className="group border border-[var(--border-strong)] bg-[var(--bg-elevated)] transition hover:-translate-y-0.5"
                >
                  <div className={`relative aspect-[16/10] overflow-hidden border-b border-[var(--border-strong)] ${isDark ? 'bg-[#35234F]' : 'bg-[#202A56]'}`}>
                    <img
                      src={resolveThemeImg(rel.imageUrl)}
                      alt={pickText(rel.name, lang)}
                      className={`h-full w-full object-cover transition duration-300 group-hover:scale-[1.03] ${
                        rel.imageUrl?.includes('standee') ||
                        rel.imageUrl?.includes('mika-character')
                          ? 'object-top'
                          : 'object-center'
                      }`}
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      {rel.date}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-semibold leading-snug group-hover:underline">
                      {pickText(rel.name, lang)}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {newsItem && relatedNews.length > 0 && (
          <section className="mt-16 border-t border-[var(--border-strong)] pt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-3xl font-semibold">
                {t('about.events.otherNews')}
              </h2>
              <Link
                to="/events?tab=news"
                className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.16em] uppercase hover:underline"
              >
                <span>{t('about.events.viewAll')}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-strong)]">
              {relatedNews.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/events/news/${rel.id}`}
                  className="group flex flex-wrap items-center justify-between gap-4 py-4 hover:bg-[var(--bg-subtle)] sm:px-4"
                >
                  <div>
                    <span className="text-xs text-[var(--text-muted)]">{rel.date}</span>
                    <h3 className="font-display text-xl font-semibold group-hover:underline">
                      {pickText(rel.title, lang)}
                    </h3>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
};
