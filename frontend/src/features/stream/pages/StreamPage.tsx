import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, ListVideo, Mail, Play, Radio, Search } from 'lucide-react';
import { AnimeCornerReticles, StarOrnament } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useApp } from '@/shared/context/AppContext';
import { ApiError } from '@/shared/api/client';
import { readStream, type ApiStreamItem, type StreamResponse } from '@/shared/api/stream';
import type { StreamTab, VideoCategory } from '@/shared/types';

const CHANNEL_URL = 'https://www.youtube.com/channel/UCgbWEAdzyJvdTRHYscubh2g';

function formatNumber(value: number | null, locale: string): string {
  return value === null ? '—' : new Intl.NumberFormat(locale).format(value);
}

function formatDate(value: string | null, locale: string): string {
  return value ? new Date(value).toLocaleDateString(locale) : '';
}

function formatDateTime(value: string | null, locale: string): string {
  return value ? new Date(value).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : '';
}

interface FormattedChannelBio {
  summary: string;
  lines: string[];
  email: string | null;
}

/**
 * Normalizes raw multi-line YouTube channel descriptions by stripping ASCII/Unicode
 * divider bars, separating inline sections, and extracting business contact emails.
 */
function formatChannelBio(raw: string): FormattedChannelBio {
  const emailMatch = raw.match(/Business\s*Email\s*:\s*([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i);
  const email = emailMatch?.[1] ?? null;

  const withoutDividers = raw
    .replace(/[☽☾✦❄✨]*[═─━_~]{3,}[☽☾✦❄✨]*/g, '\n')
    .replace(/Business\s*Email\s*:\s*[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '');

  const rawLines = withoutDividers
    .split(/\r?\n+/)
    .flatMap((chunk) =>
      chunk
        .replace(/\s+(?=(?:🌟|💖|♥\s*Come\s+join|Lưu ý:|Tên Fandom:|Mascot:|Note:|Independent Vtuber))/g, '\n')
        .split('\n')
    )
    .map((line) => line.replace(/\s{2,}/g, ' ').trim())
    .filter((line) => line.length > 0 && !/^[☽☾═─━~_\s]+$/.test(line));

  const normalizedLines: string[] = [];
  for (let i = 0; i < rawLines.length; i++) {
    const cur = rawLines[i];
    if (/^[\p{Emoji_Presentation}\p{Extended_Pictographic}✦❄♥✌\s]+$/u.test(cur) && i + 1 < rawLines.length) {
      normalizedLines.push(`${cur} ${rawLines[i + 1]}`);
      i += 1;
    } else {
      normalizedLines.push(cur);
    }
  }

  const summary = normalizedLines[0] ?? raw.trim();
  return { summary, lines: normalizedLines, email };
}

export const StreamPage: React.FC = () => {
  const { theme, lang, t } = useApp();
  const isDark = theme === 'dark';
  const locale = lang === 'vi' ? 'vi-VN' : 'en-US';
  const [activeTab, setActiveTab] = useState<StreamTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<VideoCategory>('all');
  const [response, setResponse] = useState<StreamResponse | null>(null);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);
  const [streamError, setStreamError] = useState('');
  const [streamLoading, setStreamLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [bioExpanded, setBioExpanded] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearchQuery(searchQuery), 250);
    return () => window.clearTimeout(timeout);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    setStreamLoading(true);
    setStreamError('');
    void readStream({ tab: activeTab, q: debouncedSearchQuery.trim() || undefined, category: categoryFilter })
      .then((data) => { if (active) setResponse(data); })
      .catch((error: unknown) => {
        if (active) setStreamError(error instanceof ApiError && error.code === 'YOUTUBE_SYNC_PENDING' ? 'stream.pending' : 'stream.loadError');
      })
      .finally(() => { if (active) setStreamLoading(false); });
    return () => { active = false; };
  }, [activeTab, debouncedSearchQuery, categoryFilter, refreshCount, retryCount]);

  useEffect(() => {
    const interval = activeTab === 'live' ? 60_000 : 5 * 60_000;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') setRefreshCount((count) => count + 1);
    }, interval);
    return () => window.clearInterval(timer);
  }, [activeTab]);

  const tabs: Array<{ id: StreamTab; label: string }> = [
    { id: 'home', label: t('stream.tab.home') },
    { id: 'videos', label: t('stream.tab.videos') },
    { id: 'shorts', label: t('stream.tab.shorts') },
    { id: 'live', label: t('stream.tab.live') },
    { id: 'playlists', label: t('stream.tab.playlists') },
  ];
  const categories: Array<{ id: VideoCategory; label: string }> = [
    { id: 'all', label: t('stream.filter.all') },
    { id: 'singing', label: t('stream.filter.singing') },
    { id: 'cover', label: t('stream.filter.cover') },
    { id: 'chatting', label: t('stream.filter.chatting') },
    { id: 'gaming', label: t('stream.filter.gaming') },
    { id: 'collab', label: t('stream.filter.collab') },
  ];

  const data = response?.data;
  const channel = data?.channel;
  const formattedBio = useMemo(
    () => (channel?.description ? formatChannelBio(channel.description) : null),
    [channel?.description]
  );
  const hasExpandableBio = Boolean(
    formattedBio && (formattedBio.lines.length > 1 || formattedBio.summary.length > 140 || formattedBio.email)
  );
  const hasBannerImage = Boolean(channel?.bannerUrl);
  const bannerMainText = hasBannerImage ? 'text-[#F0F5FF]' : 'text-[var(--text-contrast)]';
  const bannerMutedText = hasBannerImage ? 'text-[#F0F5FF]/80' : 'text-[var(--text-contrast-muted)]';
  const bannerAccentText = hasBannerImage ? 'text-[#F7E4A4]' : 'text-[var(--text-contrast-accent)]';
  const bannerBorder = hasBannerImage ? 'border-[#F0F5FF]/25' : 'border-[var(--border-contrast)]';
  const searchText = searchQuery.trim().toLocaleLowerCase();
  const filterItems = (list: ApiStreamItem[]) => list.filter((item) =>
    (categoryFilter === 'all' || item.category === categoryFilter) &&
    (!searchText || (item.title + '\n' + item.description).toLocaleLowerCase().includes(searchText))
  );
  const items = useMemo(() => filterItems(data?.items ?? []), [data, searchText, categoryFilter]);
  const liveNow = useMemo(() => filterItems(data?.liveNow ?? []), [data, searchText, categoryFilter]);
  const upcoming = useMemo(() => filterItems(data?.upcoming ?? []), [data, searchText, categoryFilter]);
  const shorts = useMemo(() => filterItems(data?.shorts ?? []), [data, searchText, categoryFilter]);
  const playlists = useMemo(() => filterItems(data?.playlists ?? []), [data, searchText, categoryFilter]);
  const pageToken = data?.nextPageToken;
  const isFiltering = searchText.length > 0 || categoryFilter !== 'all';
  const changeTab = (tab: StreamTab) => {
    if (tab === activeTab) return;
    setResponse(null);
    setActiveTab(tab);
  };

  const loadMore = async () => {
    if (!pageToken || loadingMore) return;
    setLoadingMore(true);
    setStreamError('');
    try {
      const page = await readStream({
        tab: activeTab,
        q: debouncedSearchQuery.trim() || undefined,
        category: categoryFilter,
        pageToken,
      });
      setResponse((previous) => previous ? {
        ...page,
        data: { ...page.data, items: [...previous.data.items, ...page.data.items] },
      } : page);
    } catch {
      setStreamError('stream.loadError');
    } finally {
      setLoadingMore(false);
    }
  };

  const renderCard = (item: ApiStreamItem, isShort = item.type === 'short') => {
    const typeLabel = t('stream.type.' + item.type);
    const dateLabel = item.type === 'upcoming'
      ? formatDateTime(item.scheduledStartTime, locale)
      : formatDate(item.publishedAt, locale);
    const countLabel = item.type === 'playlist'
      ? item.itemCount === null ? typeLabel : formatNumber(item.itemCount, locale) + ' ' + t('stream.videosCount')
      : item.type === 'upcoming' ? dateLabel : item.durationOrCount;
    const primaryCount = item.type === 'live' && item.concurrentViewers !== null
      ? formatNumber(item.concurrentViewers, locale) + ' ' + t('stream.viewers')
      : formatNumber(item.views, locale) + ' ' + t('stream.views');
    return (
      <a
        key={item.id}
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col border border-[var(--border-strong)] bg-[var(--bg-elevated)] transition duration-200 hover:-translate-y-0.5"
      >
        <div className={'relative flex flex-col justify-between overflow-hidden border-b border-[var(--border-strong)] p-4 ' + (isShort ? 'aspect-[9/14]' : 'aspect-video') + ' bg-[#202A56]'}>
          {item.thumbnailUrl && <>
            <img src={item.thumbnailUrl} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]" />
            <div aria-hidden="true" className="absolute inset-0 bg-[#202A56]/35 transition group-hover:bg-[#202A56]/25" />
          </>}
          <AnimeCornerReticles contrast={Boolean(item.thumbnailUrl)} />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <Badge variant="contrast">{typeLabel}</Badge>
            <ExternalLink className="h-3.5 w-3.5 text-[#F0F5FF] opacity-85 transition group-hover:opacity-100" strokeWidth={1.7} />
          </div>
          <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center text-[#F0F5FF]">
            <div className="flex h-12 w-12 items-center justify-center border border-[#F7E4A4]/80 bg-[#202A56]/75 transition-transform group-hover:scale-105">
              {item.type === 'playlist' ? <ListVideo className="h-5 w-5 text-[#F7E4A4]" strokeWidth={1.6} /> : <Play className="h-4 w-4 translate-x-0.5 text-[#F7E4A4]" strokeWidth={1.7} />}
            </div>
            <span className="font-jp mt-2 text-xs tracking-[0.18em] text-[#F0F5FF]">白音ミカ</span>
          </div>
          <div className="relative z-10 flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.08em] text-[#F0F5FF]">
            <span className="max-w-[70%] truncate bg-[#202A56]/75 px-1.5 py-0.5">{item.category === 'other' ? typeLabel : t('stream.filter.' + item.category)}</span>
            {countLabel && <span className="max-w-[70%] truncate bg-[#F7E4A4] px-2 py-0.5 text-right font-bold text-[#202A56]">{countLabel}</span>}
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-between p-4">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-main)] group-hover:underline">{item.title}</h3>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5 text-xs text-[var(--text-muted)]">
            <span>{primaryCount}</span>
            <span>{dateLabel}</span>
          </div>
          {(item.likeCount !== null || item.commentCount !== null) && <div className="mt-1 flex gap-3 text-[10px] text-[var(--text-muted)]">
            {item.likeCount !== null && <span>{formatNumber(item.likeCount, locale)} {t('stream.likes')}</span>}
            {item.commentCount !== null && <span>{formatNumber(item.commentCount, locale)} {t('stream.comments')}</span>}
          </div>}
        </div>
      </a>
    );
  };

  const renderGrid = (list: ApiStreamItem[], shortCards = false) => (
    <div className={'grid gap-5 ' + (shortCards ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3')}>
      {list.map((item) => renderCard(item, shortCards || item.type === 'short'))}
    </div>
  );
  const renderSection = (title: string, list: ApiStreamItem[], shortCards = false, viewAll?: StreamTab) => {
    if (list.length === 0) return null;
    return <div className="border-t border-[var(--border-hairline)] pt-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold">{title}</h2>
        {viewAll && <Button type="button" variant="link" size="sm" onClick={() => changeTab(viewAll)}>{t('common.viewAll')}</Button>}
      </div>
      <div className="mt-4">{renderGrid(list, shortCards)}</div>
    </div>;
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      <section
        className={`anime-halftone-contrast relative overflow-hidden border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] ${bannerMainText}`}
        style={
          channel?.bannerUrl
            ? {
                backgroundImage: isDark
                  ? `linear-gradient(95deg, rgba(36, 22, 58, 0.96) 0%, rgba(36, 22, 58, 0.84) 60%, rgba(36, 22, 58, 0.72) 100%), url("${channel.bannerUrl}")`
                  : `linear-gradient(95deg, rgba(22, 28, 60, 0.96) 0%, rgba(22, 28, 60, 0.84) 60%, rgba(22, 28, 60, 0.72) 100%), url("${channel.bannerUrl}")`,
                backgroundPosition: 'center',
                backgroundSize: 'cover',
              }
            : undefined
        }
      >
        <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-start">
              <Avatar className="relative h-24 w-24 shrink-0">
                {channel?.avatarUrl && <AvatarImage src={channel.avatarUrl} alt={channel.name} />}
                <AvatarFallback className="relative"><StarOrnament size={30} /><span className="font-jp absolute right-1.5 bottom-1 text-[9px] tracking-widest text-[var(--text-contrast-muted)]">配信</span></AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`text-[11px] font-semibold tracking-[0.22em] uppercase ${bannerAccentText}`}>{t('stream.eyebrow')}</span>
                  <Badge variant="accent"><Radio className="h-3 w-3" strokeWidth={1.8} />{t('stream.synced')}</Badge>
                </div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
                  <h1 className="font-display text-4xl font-semibold sm:text-5xl">{channel?.name ?? t('stream.channelLoading')}</h1>
                  {channel?.handle && <span className={`text-sm ${bannerMutedText}`}>{channel.handle}</span>}
                </div>

                {formattedBio && (
                  <div className="mt-2.5 max-w-2xl">
                    {!bioExpanded ? (
                      <p className={`line-clamp-2 text-sm leading-relaxed ${bannerMutedText}`}>
                        {formattedBio.summary}
                      </p>
                    ) : (
                      <div className={`space-y-2 border-l-2 ${hasBannerImage ? 'border-[#F7E4A4]/65 bg-[#12162E]/45' : 'border-[var(--text-contrast-accent)]/50 bg-[var(--bg-contrast-soft)]/55'} py-2.5 pr-3 pl-3.5 text-sm leading-relaxed ${bannerMutedText}`}>
                        {formattedBio.lines.map((line, index) => (
                          <p key={index} className={index === 0 ? `font-medium ${bannerMainText}` : undefined}>
                            {line}
                          </p>
                        ))}
                        {formattedBio.email && (
                          <div className={`pt-1 text-xs ${bannerMainText}`}>
                            <a
                              href={`mailto:${formattedBio.email}`}
                              className={`inline-flex items-center gap-1.5 border ${bannerBorder} px-2.5 py-1 font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]`}
                            >
                              <Mail className="h-3.5 w-3.5" strokeWidth={1.7} />
                              <span>{formattedBio.email}</span>
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {hasExpandableBio && (
                      <button
                        type="button"
                        onClick={() => setBioExpanded((prev) => !prev)}
                        aria-expanded={bioExpanded}
                        className={`mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold tracking-[0.14em] uppercase transition hover:underline ${bannerAccentText}`}
                      >
                        <span>{bioExpanded ? t('stream.showLess') : t('stream.showMore')}</span>
                        {bioExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.9} />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.9} />
                        )}
                      </button>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                  <div><span className={bannerMutedText}>{t('stream.subscribers')}: </span><strong className={`font-semibold ${bannerAccentText}`}>{channel?.subscriberCountHidden ? t('stream.hidden') : channel?.subscriberCount == null ? '—' : '≈' + formatNumber(channel.subscriberCount, locale)}</strong></div>
                  <div><span className={bannerMutedText}>{t('stream.totalViews')}: </span><strong className={`font-semibold ${bannerAccentText}`}>{formatNumber(channel?.totalViews ?? null, locale)}</strong></div>
                  <div><span className={bannerMutedText}>{t('stream.totalVideos')}: </span><strong className={`font-semibold ${bannerAccentText}`}>{formatNumber(channel?.totalVideos ?? null, locale)}</strong></div>
                </div>
              </div>
            </div>
            <div className="shrink-0 md:pt-2">
              <Button asChild variant="accent" size="lg">
                <a href={(channel?.url ?? CHANNEL_URL) + '?sub_confirmation=1'} target="_blank" rel="noopener noreferrer">
                  <Play className="h-4 w-4" strokeWidth={1.8} /><span>{t('stream.subscribe')}</span><ExternalLink className="h-3.5 w-3.5" strokeWidth={1.7} />
                </a>
              </Button>
            </div>
          </div>

          <div className={`mt-6 flex flex-col gap-2 border-t ${bannerBorder} pt-3 text-xs ${bannerMutedText} sm:flex-row sm:items-center sm:justify-between`}>
            <p>{t('stream.roundedSubscribers')}</p>
            <p>{response?.meta.fetchedAt ? t(response.meta.stale ? 'stream.stale' : 'stream.updated') + ': ' + formatDateTime(response.meta.fetchedAt, locale) : t('stream.awaitingSync')}</p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <section>
          <Tabs value={activeTab} onValueChange={(value) => changeTab(value as StreamTab)}>
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-4 lg:flex-row lg:items-center">
              <TabsList aria-label={t('stream.tabsLabel')}>
                {tabs.map((tab) => <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>)}
              </TabsList>
              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" strokeWidth={1.6} />
                <Input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder={t('stream.searchPlaceholder')} aria-label={t('stream.searchPlaceholder')} className="pl-9" />
              </div>
            </div>
          </Tabs>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {categories.map((category) => <Button key={category.id} type="button" size="sm" variant={categoryFilter === category.id ? 'accent' : 'secondary'} onClick={() => setCategoryFilter(category.id)} aria-pressed={categoryFilter === category.id} className="h-7 px-3 text-[11px]">{category.label}</Button>)}
          </div>
        </section>

        {response?.meta.stale && <p role="status" className="mt-5 border border-[var(--border-strong)] bg-[var(--accent-surface)] px-4 py-3 text-sm">{t('stream.staleNotice')}</p>}

        <section className="mt-8 space-y-10">
          {streamLoading && !response ? <div role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="animate-pulse border border-[var(--border-strong)] bg-[var(--bg-elevated)]"><div className="aspect-video bg-[var(--border-hairline)]" /><div className="space-y-3 p-4"><div className="h-4 w-4/5 bg-[var(--border-hairline)]" /><div className="h-3 w-1/2 bg-[var(--border-hairline)]" /></div></div>)}</div>
            : streamError && !response ? <div role="alert" className="border border-[var(--border-strong)] bg-[var(--accent-surface)] p-8 text-center"><p className="text-sm">{t(streamError)}</p><Button type="button" variant="outline" className="mt-4" onClick={() => setRetryCount((count) => count + 1)}>{t('stream.retry')}</Button></div>
              : !data ? <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] p-12 text-center"><p className="font-display text-2xl font-medium">{t('stream.empty')}</p><Button type="button" variant="outline" className="mt-4" onClick={() => setRetryCount((count) => count + 1)}>{t('stream.retry')}</Button></div>
                : activeTab === 'home' && !isFiltering ? <>
                  {liveNow.length > 0 && renderSection(t('stream.section.liveNow'), liveNow)}
                  {upcoming.length > 0 && renderSection(t('stream.section.upcoming'), upcoming)}
                  {renderSection(t('stream.section.featured'), items.slice(0, 6))}
                  {renderSection(t('stream.section.shorts'), shorts, true, 'shorts')}
                  {renderSection(t('stream.section.playlists'), playlists, false, 'playlists')}
                  {items.length === 0 && liveNow.length === 0 && upcoming.length === 0 && shorts.length === 0 && playlists.length === 0 && <p className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] p-12 text-center">{t('stream.empty')}</p>}
                </> : activeTab === 'live' ? <div className="space-y-10">
                  <div><h2 className="font-display text-3xl font-semibold">{t('stream.section.liveNow')}</h2><div className="mt-4">{liveNow.length ? renderGrid(liveNow) : <p className="border border-dashed border-[var(--border-strong)] p-6 text-sm text-[var(--text-muted)]">{t('stream.noLive')}</p>}</div></div>
                  <div><h2 className="font-display text-3xl font-semibold">{t('stream.section.upcoming')}</h2><div className="mt-4">{upcoming.length ? renderGrid(upcoming) : <p className="border border-dashed border-[var(--border-strong)] p-6 text-sm text-[var(--text-muted)]">{t('stream.noUpcoming')}</p>}</div></div>
                  <div><h2 className="font-display text-3xl font-semibold">{t('stream.section.pastLives')}</h2><div className="mt-4">{items.length ? renderGrid(items) : <p className="border border-dashed border-[var(--border-strong)] p-6 text-sm text-[var(--text-muted)]">{t('stream.empty')}</p>}</div></div>
                </div> : items.length ? renderGrid(items, activeTab === 'shorts')
                  : <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] p-12 text-center"><p className="font-display text-2xl font-medium">{t('stream.empty')}</p></div>}

          {!streamLoading && pageToken && <div className="text-center"><Button type="button" variant="outline" disabled={loadingMore} onClick={() => void loadMore()}>{loadingMore ? t('stream.loading') : t('stream.loadMore')}</Button></div>}
          {streamError && response && <p role="alert" className="text-center text-xs text-[var(--text-muted)]">{t(streamError)} <button type="button" className="underline" onClick={() => setRetryCount((count) => count + 1)}>{t('stream.retry')}</button></p>}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
