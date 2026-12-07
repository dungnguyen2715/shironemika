import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, ListVideo, Play, Radio, Search } from 'lucide-react';
import { AnimeCornerReticles, StarOrnament } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useApp } from '@/shared/context/AppContext';
import { readStream, toVideoItem, type StreamResponse } from '@/shared/api/stream';
import { channelInfo as mockChannelInfo, mockVideos } from '@/shared/data/mockStream';
import type { StreamTab, VideoCategory, VideoItem } from '@/shared/types';
import { pickText } from '@/shared/utils/format';

export const StreamPage: React.FC = () => {
  const { lang, t } = useApp();
  const [activeTab, setActiveTab] = useState<StreamTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<VideoCategory>('all');
  const [streamData, setStreamData] = useState<StreamResponse['data'] | null>(null);
  const [streamError, setStreamError] = useState('');
  const [streamLoading, setStreamLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>();

  useEffect(() => {
    let active = true;
    setStreamLoading(true); setStreamError(''); setNextPageToken(undefined);
    void readStream({ tab: activeTab, q: searchQuery.trim() || undefined, category: categoryFilter })
      .then((response) => {
        if (active) {
          setStreamData(response.data);
          setNextPageToken(response.data.nextPageToken);
        }
      })
      .catch(() => {
        if (active) {
          const query = searchQuery.trim().toLowerCase();
          const parseMockViews = (label: string): number => {
            const num = parseFloat(label.replace(/[^0-9.]/g, '')) || 0;
            return label.includes('K') ? Math.round(num * 1000) : Math.round(num);
          };
          const fallbackItems = mockVideos
            .filter((v) => {
              if (activeTab === 'videos') return v.type === 'video';
              if (activeTab === 'shorts') return v.type === 'short';
              if (activeTab === 'live') return v.type === 'live';
              if (activeTab === 'playlists') return v.type === 'playlist';
              return true;
            })
            .filter((v) => categoryFilter === 'all' || v.category === categoryFilter)
            .filter((v) => !query || v.title.vi.toLowerCase().includes(query) || v.title.en.toLowerCase().includes(query))
            .map((v) => ({
              id: v.id,
              type: v.type,
              category: v.category,
              title: pickText(v.title, lang),
              thumbnailUrl: v.thumbnailUrl ?? null,
              publishedAt: null,
              durationSeconds: 0,
              durationOrCount: v.durationOrCount,
              views: parseMockViews(v.views),
              url: v.url,
            }));
          setStreamData({
            channel: {
              name: mockChannelInfo.name,
              handle: mockChannelInfo.handle,
              description: pickText(mockChannelInfo.description, lang),
              subscriberCount: 24600,
              url: mockChannelInfo.url,
            },
            items: fallbackItems,
          });
          setNextPageToken(undefined);
          setStreamError('');
        }
      })
      .finally(() => { if (active) setStreamLoading(false); });
    return () => { active = false; };
  }, [activeTab, searchQuery, categoryFilter, lang]);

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

  const filteredVideos = useMemo(() => (streamData?.items ?? []).map(toVideoItem), [streamData]);
  const channelInfo = streamData?.channel;

  const loadMore = async () => {
    if (!nextPageToken) return;
    setLoadingMore(true); setStreamError('');
    try {
      const response = await readStream({ tab: activeTab, q: searchQuery.trim() || undefined, category: categoryFilter, pageToken: nextPageToken });
      setStreamData((prev) => prev ? { ...prev, items: [...prev.items, ...response.data.items] } : response.data);
      setNextPageToken(response.data.nextPageToken);
    } catch (error) { setStreamError(error instanceof Error ? error.message : 'Could not load more items.'); }
    finally { setLoadingMore(false); }
  };

  const toneStyles: Record<VideoItem['thumbnailTone'], string> = {
    starlight: 'bg-[#F0F5FF] text-[#202A56]',
    nebula: 'bg-[#35234F] text-[#F0F5FF]',
    gold: 'bg-[#F7E4A4] text-[#202A56]',
    ink: 'bg-[#202A56] text-[#F0F5FF]',
  };

  const renderVideoCard = (video: VideoItem, isShort = false) => (
    <a
      key={video.id}
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col border border-[var(--border-strong)] bg-[var(--bg-elevated)] transition duration-200 hover:-translate-y-0.5"
    >
      <div
        className={`relative overflow-hidden border-b border-[var(--border-strong)] ${
          isShort ? 'aspect-[9/14]' : 'aspect-video'
        } ${toneStyles[video.thumbnailTone]} flex flex-col justify-between p-4`}
      >
        {video.thumbnailUrl && (
          <>
            <img
              src={video.thumbnailUrl}
              alt={pickText(video.title, lang)}
              className="absolute inset-0 h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#202A56]/40 transition group-hover:bg-[#202A56]/30"
            />
          </>
        )}
        <AnimeCornerReticles contrast={Boolean(video.thumbnailUrl)} />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <Badge variant="contrast">{t(`stream.filter.${video.category}`)}</Badge>
          <ExternalLink
            className="h-3.5 w-3.5 text-[#F0F5FF] opacity-85 transition group-hover:opacity-100"
            strokeWidth={1.7}
          />
        </div>

        <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center text-[#F0F5FF]">
          <div className="flex h-12 w-12 items-center justify-center border border-[#F7E4A4]/80 bg-[#202A56]/75 transition-transform group-hover:scale-105">
            {video.type === 'playlist' ? (
              <ListVideo className="h-5 w-5 text-[#F7E4A4]" strokeWidth={1.6} />
            ) : (
              <Play className="h-4 w-4 translate-x-0.5 text-[#F7E4A4]" strokeWidth={1.7} />
            )}
          </div>
          <span className="font-jp mt-2 text-xs tracking-[0.18em] text-[#F0F5FF]">白音ミカ</span>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[10px] font-semibold tracking-[0.14em] uppercase text-[#F0F5FF]">
          <span className="bg-[#202A56]/75 px-1.5 py-0.5">{video.type}</span>
          <span className="bg-[#F7E4A4] px-2 py-0.5 font-bold text-[#202A56]">
            {video.durationOrCount}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-main)] group-hover:underline">
          {pickText(video.title, lang)}
        </h3>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5 text-xs text-[var(--text-muted)]">
          <span>
            {video.views} {t('stream.views')}
          </span>
          <span>{video.publishedAt}</span>
        </div>
      </div>
    </a>
  );

  const isFiltering = searchQuery.trim().length > 0 || categoryFilter !== 'all';

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      {/* A. Channel Header Banner */}
      <section className="anime-halftone-contrast border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar className="relative h-24 w-24">
                <AvatarFallback className="relative">
                  <StarOrnament size={30} />
                  <span className="font-jp absolute right-1.5 bottom-1 text-[9px] tracking-widest text-[var(--text-contrast-muted)]">
                    配信
                  </span>
                </AvatarFallback>
              </Avatar>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
                    {t('stream.eyebrow')}
                  </span>
                  <Badge variant="accent">
                    <Radio className="h-3 w-3" strokeWidth={1.8} />
                    {lang === 'vi' ? 'Đồng bộ từ YouTube' : 'Synced from YouTube'}
                  </Badge>
                </div>

                <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
                  <h1 className="font-display text-4xl font-semibold sm:text-5xl">
                    {channelInfo?.name ?? 'YouTube'}
                  </h1>
                  <span className="text-sm text-[var(--text-contrast-muted)]">
                    {channelInfo?.handle ?? ''}
                  </span>
                </div>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-contrast-muted)]">
                  {channelInfo?.description ?? ''}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                  <div>
                    <span className="text-[var(--text-contrast-muted)]">
                      {t('stream.subscribers')}:{' '}
                    </span>
                    <strong className="font-semibold text-[var(--text-contrast-accent)]">
                      {channelInfo?.subscriberCount == null ? '—' : new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US').format(channelInfo.subscriberCount)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <Button asChild variant="accent" size="lg">
                <a href={channelInfo?.url ?? '#'} target="_blank" rel="noopener noreferrer">
                  <Play className="h-4 w-4" strokeWidth={1.8} />
                  <span>{t('stream.visitChannel')}</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.7} />
                </a>
              </Button>
            </div>
          </div>

          <p className="mt-6 border-t border-[var(--border-contrast)] pt-3 text-xs text-[var(--text-contrast-muted)]">
            {t('stream.autoSyncNote')}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        {/* B. YouTube-Style Navigation Tabs + D. Search & Filtering */}
        <section>
          <Tabs
            value={activeTab}
            onValueChange={(val) => setActiveTab(val as StreamTab)}
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-4 lg:flex-row lg:items-center">
              <TabsList aria-label="YouTube sections">
                {tabs.map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <div className="relative w-full lg:w-72">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  strokeWidth={1.6}
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('stream.searchPlaceholder')}
                  aria-label={t('stream.searchPlaceholder')}
                  className="pl-9"
                />
              </div>
            </div>
          </Tabs>

          {/* Category Filter Chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <Button
                  key={cat.id}
                  type="button"
                  size="sm"
                  variant={active ? 'accent' : 'secondary'}
                  onClick={() => setCategoryFilter(cat.id)}
                  aria-pressed={active}
                  className="h-7 px-3 text-[11px]"
                >
                  {cat.label}
                </Button>
              );
            })}
          </div>
        </section>

        {/* C. Video Grid */}
        <section className="mt-8">
          {streamLoading ? (
            <p role="status" className="border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải nội dung từ YouTube…' : 'Loading YouTube content…'}</p>
          ) : streamError && filteredVideos.length === 0 ? (
            <p role="alert" className="border border-[var(--border-strong)] bg-[var(--accent-surface)] p-8 text-center text-sm">{streamError}</p>
          ) : filteredVideos.length === 0 ? (
            <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] p-12 text-center">
              <p className="font-display text-2xl font-medium text-[var(--text-main)]">
                {t('stream.empty')}
              </p>
            </div>
          ) : activeTab === 'home' && !isFiltering ? (
            <div className="space-y-12">
              <div>
                <h2 className="font-display text-3xl font-semibold">
                  {t('stream.section.featured')}
                </h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredVideos
                    .filter((v) => v.type === 'video' || v.type === 'live')
                    .slice(0, 6)
                    .map((v) => renderVideoCard(v))}
                </div>
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-3xl font-semibold">
                    {t('stream.section.shorts')}
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() => setActiveTab('shorts')}
                  >
                    {t('common.viewAll')}
                  </Button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredVideos
                    .filter((v) => v.type === 'short')
                    .map((v) => renderVideoCard(v, true))}
                </div>
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-3xl font-semibold">
                    {t('stream.section.playlists')}
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() => setActiveTab('playlists')}
                  >
                    {t('common.viewAll')}
                  </Button>
                </div>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredVideos
                    .filter((v) => v.type === 'playlist')
                    .map((v) => renderVideoCard(v))}
                </div>
              </div>
            </div>
          ) : (
            <div
              className={`grid gap-5 ${
                activeTab === 'shorts'
                  ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
                  : 'sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
                  {filteredVideos.map((v) => renderVideoCard(v, v.type === 'short'))}
            </div>
          )}
          {!streamLoading && nextPageToken && <div className="mt-8 text-center"><Button type="button" variant="outline" disabled={loadingMore} onClick={() => void loadMore()}>{loadingMore ? (lang === 'vi' ? 'Đang tải…' : 'Loading…') : (lang === 'vi' ? 'Tải thêm' : 'Load more')}</Button></div>}
          {streamError && filteredVideos.length > 0 && <p role="alert" className="mt-4 text-center text-xs text-[var(--text-muted)]">{streamError}</p>}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
