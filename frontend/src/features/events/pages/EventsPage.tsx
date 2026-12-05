import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Calendar, MapPin, Sparkles } from 'lucide-react';
import { AnimeCornerReticles, StarOrnament } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useApp } from '@/shared/context/AppContext';
import { MOCK_MEDIA } from '@/shared/data/mockMedia';
import { pickText } from '@/shared/utils/format';

type EventsTab = 'all' | 'events' | 'news';

export const EventsPage: React.FC = () => {
  const { events, news, lang, theme, t, resourceStatus } = useApp();
  const isDark = theme === 'dark';
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab: EventsTab =
    tabParam === 'events' || tabParam === 'news' ? tabParam : 'all';

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => b.date.localeCompare(a.date)),
    [events]
  );

  const sortedNews = useMemo(
    () => [...news].sort((a, b) => b.date.localeCompare(a.date)),
    [news]
  );

  const handleTabChange = (next: string) => {
    if (next === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: next });
    }
  };

  const renderEventsGrid = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--border-strong)] pb-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[var(--text-muted)]">
          <StarOrnament size={11} className="text-[var(--text-main)]" />
          <span>{t('about.events.tabEvents')} ({sortedEvents.length})</span>
        </div>
        <span className="font-jp text-xs tracking-[0.22em] text-[var(--text-muted)]">
          イベント一覧
        </span>
      </div>

      <div className="space-y-6">
        {resourceStatus.events.loading && <p role="status" className="border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải sự kiện…' : 'Loading events…'}</p>}
        {!resourceStatus.events.loading && sortedEvents.length === 0 && <p className="border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Hiện chưa có sự kiện.' : 'No events are available.'}</p>}
        {sortedEvents.map((evt) => {
          const imgSrc =
            isDark && evt.imageUrl === MOCK_MEDIA.celestialStage
              ? MOCK_MEDIA.celestialStageGalaxy
              : evt.imageUrl;
          return (
            <Link
              key={evt.id}
              to={`/events/${evt.id}`}
              className="group grid overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)] transition hover:-translate-y-0.5 hover:border-[var(--accent)] lg:grid-cols-12"
            >
              <div className={`relative min-h-[220px] overflow-hidden ${isDark ? 'bg-[#35234F]' : 'bg-[#202A56]'} lg:col-span-4`}>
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
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${isDark ? 'from-[#35234F]/85 via-[#35234F]/15' : 'from-[#202A56]/80 via-[#202A56]/15'} to-transparent`} />
                <span className={`absolute bottom-3 left-3 z-10 border border-[#F7E4A4]/70 ${isDark ? 'bg-[#35234F]/92' : 'bg-[#202A56]/90'} px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#F7E4A4]`}>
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

                  <h2 className="mt-4 font-display text-3xl font-semibold leading-snug text-[var(--text-main)] group-hover:underline">
                    {pickText(evt.name, lang)}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                    {pickText(evt.description, lang)}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-end gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--text-main)]">
                  <span>{t('about.events.viewDetail')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );

  const renderNewsList = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--border-strong)] pb-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[var(--text-muted)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--text-main)]" strokeWidth={1.7} />
          <span>{t('about.events.tabNews')} ({sortedNews.length})</span>
        </div>
        <span className="font-jp text-xs tracking-[0.22em] text-[var(--text-muted)]">
          お知らせ · DISPATCHES
        </span>
      </div>

      <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-strong)] bg-[var(--bg-elevated)]">
        {resourceStatus.news.loading ? <p role="status" className="p-8 text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải tin tức…' : 'Loading news…'}</p> : sortedNews.length === 0 ? <p className="p-8 text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Hiện chưa có tin tức.' : 'No news is available.'}</p> : sortedNews.map((item, idx) => (
          <Link
            key={item.id}
            to={`/events/news/${item.id}`}
            className="group relative block p-6 transition-colors hover:bg-[var(--bg-subtle)] sm:px-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-display text-lg font-semibold text-[var(--text-soft)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <time className="text-xs font-medium tracking-[0.14em] text-[var(--text-muted)]">
                  {item.date}
                </time>
                <Badge variant="accent">{pickText(item.tag, lang)}</Badge>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--text-muted)] group-hover:text-[var(--text-main)]">
                <span>{t('about.events.viewDetail')}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            <h3 className="mt-3 font-display text-2xl font-semibold leading-snug text-[var(--text-main)] group-hover:underline">
              {pickText(item.title, lang)}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
              {pickText(item.summary, lang)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      {/* Contrast Editorial Banner */}
      <section className="anime-halftone-contrast border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] py-12 text-[var(--text-contrast)] sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Button
            asChild
            variant="contrastOutline"
            size="sm"
            className="mb-6"
          >
            <Link to="/about">
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span>{t('about.events.backToAbout')}</span>
            </Link>
          </Button>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
                <span className="inline-flex h-5 w-5 items-center justify-center bg-[var(--accent)] text-[var(--accent-ink)]">
                  <StarOrnament size={10} />
                </span>
                <span>ARCHIVE · {t('about.events.eyebrow')}</span>
              </div>
              <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                {t('about.events.allTitle')}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-contrast-muted)] sm:text-[15px]">
                {t('about.events.allSubtitle')}
              </p>
            </div>
            <span className="font-jp text-xs tracking-[0.26em] text-[var(--text-contrast-muted)]">
              イベント・お知らせ
            </span>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="mb-10 flex flex-wrap gap-2 bg-transparent p-0">
            <TabsTrigger value="all">
              {t('about.events.tabAll')} ({sortedEvents.length + sortedNews.length})
            </TabsTrigger>
            <TabsTrigger value="events">
              {t('about.events.tabEvents')} ({sortedEvents.length})
            </TabsTrigger>
            <TabsTrigger value="news">
              {t('about.events.tabNews')} ({sortedNews.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-16">
            {renderEventsGrid()}
            {renderNewsList()}
          </TabsContent>

          <TabsContent value="events">{renderEventsGrid()}</TabsContent>
          <TabsContent value="news">{renderNewsList()}</TabsContent>
        </Tabs>
      </main>

      <SiteFooter />
    </div>
  );
};
