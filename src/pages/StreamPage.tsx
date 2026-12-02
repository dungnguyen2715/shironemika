import React, { useMemo, useState } from 'react';
import { ExternalLink, ListVideo, Play, Radio, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { channelInfo, mockVideos } from '../data/mockStream';
import type { StreamTab, VideoCategory, VideoItem } from '../types';
import { StarOrnament } from '../components/ArtPlaceholders';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { pickText } from '../utils/format';

export const StreamPage: React.FC = () => {
  const { lang, t } = useApp();
  const [activeTab, setActiveTab] = useState<StreamTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<VideoCategory>('all');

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

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mockVideos.filter((v) => {
      if (activeTab === 'videos' && v.type !== 'video') return false;
      if (activeTab === 'shorts' && v.type !== 'short') return false;
      if (activeTab === 'live' && v.type !== 'live') return false;
      if (activeTab === 'playlists' && v.type !== 'playlist') return false;
      if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
      if (q) {
        const title = pickText(v.title, lang).toLowerCase();
        if (!title.includes(q)) return false;
      }
      return true;
    });
  }, [activeTab, categoryFilter, searchQuery, lang]);

  const toneStyles: Record<VideoItem['thumbnailTone'], string> = {
    starlight: 'bg-[#F0F5FF] text-[#202A56] border-[#202A56]/25',
    nebula: 'bg-[#35234F] text-[#F0F5FF] border-[#F7E4A4]/40',
    gold: 'bg-[#F7E4A4] text-[#202A56] border-[#202A56]/30',
    ink: 'bg-[#202A56] text-[#F0F5FF] border-[#F7E4A4]/35',
  };

  const renderVideoCard = (video: VideoItem, isShort = false) => (
    <a
      key={video.id}
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col border border-[var(--border-hairline)] bg-[var(--bg-elevated)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
    >
      {/* Thumbnail Placeholder */}
      <div
        className={`relative overflow-hidden border-b border-[var(--border-hairline)] ${
          isShort ? 'aspect-[9/14]' : 'aspect-video'
        } ${toneStyles[video.thumbnailTone]} flex flex-col justify-between p-4`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="border border-current/25 px-2 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase">
            {t(`stream.filter.${video.category}`)}
          </span>
          <ExternalLink
            className="h-3.5 w-3.5 opacity-60 transition group-hover:opacity-100"
            strokeWidth={1.6}
          />
        </div>

        <div className="my-auto flex flex-col items-center justify-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-current/35 bg-current/10 transition-transform group-hover:scale-105">
            {video.type === 'playlist' ? (
              <ListVideo className="h-5 w-5" strokeWidth={1.5} />
            ) : (
              <Play className="h-4 w-4 translate-x-0.5" strokeWidth={1.6} />
            )}
          </div>
          <span className="mt-2 font-display text-sm italic opacity-80">Shirone Mika</span>
        </div>

        <div className="flex items-center justify-between text-[10px] tracking-[0.12em] uppercase opacity-85">
          <span>{video.type.toUpperCase()}</span>
          <span className="bg-[var(--brand-golden-star)] px-1.5 py-0.5 font-semibold text-[#202A56]">
            {video.durationOrCount}
          </span>
        </div>
      </div>

      {/* Metadata */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-main)] group-hover:underline">
          {pickText(video.title, lang)}
        </h3>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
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

      <main className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        {/* A. Channel Header */}
        <section className="border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {/* Channel Avatar Placeholder */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-page)]">
                <StarOrnament size={26} className="text-[var(--brand-golden-star)]" />
                <span className="absolute right-1 bottom-1 text-[8px] tracking-widest uppercase text-[var(--text-muted)]">
                  AVATAR
                </span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-[var(--text-muted)]">
                    {t('stream.eyebrow')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--accent-ink)]">
                    <Radio className="h-3 w-3" strokeWidth={1.8} />
                    {t('stream.lastActive')}: {t('stream.lastActiveValue')}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
                  <h1 className="font-display text-4xl font-semibold sm:text-5xl">
                    {channelInfo.name}
                  </h1>
                  <span className="text-sm text-[var(--text-muted)]">{channelInfo.handle}</span>
                </div>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
                  {pickText(channelInfo.description, lang)}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                  <div>
                    <span className="text-[var(--text-muted)]">{t('stream.subscribers')}: </span>
                    <strong className="font-semibold text-[var(--text-main)]">
                      ~{channelInfo.subscribers}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">{t('stream.debut')}: </span>
                    <strong className="font-semibold text-[var(--text-main)]">
                      {lang === 'vi' ? channelInfo.debutDate : channelInfo.debutDateEn}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <a
                href={channelInfo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-5 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[var(--text-contrast)] transition hover:opacity-90"
              >
                <Play className="h-4 w-4" strokeWidth={1.6} />
                <span>{t('stream.visitChannel')}</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
              </a>
            </div>
          </div>

          <p className="mt-5 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)]">
            {t('stream.autoSyncNote')}
          </p>
        </section>

        {/* B. YouTube-Style Navigation Tabs + D. Search & Filtering */}
        <section className="mt-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-4 lg:flex-row lg:items-center">
            <div role="tablist" aria-label="YouTube sections" className="flex flex-wrap gap-1">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition ${
                      active
                        ? 'border-[var(--border-strong)] bg-[var(--accent)] font-semibold text-[var(--accent-ink)]'
                        : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border-hairline)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.6}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('stream.searchPlaceholder')}
                aria-label={t('stream.searchPlaceholder')}
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2 pr-3 pl-9 text-sm text-[var(--text-main)] placeholder:text-[var(--text-soft)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>
          </div>

          {/* Category Filter Chips (Mock Automatic Classification) */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  aria-pressed={active}
                  className={`border px-3 py-1 text-[11px] font-medium tracking-[0.12em] uppercase transition ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* C. Video Grid */}
        <section className="mt-8">
          {filteredVideos.length === 0 ? (
            <div className="border border-dashed border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-12 text-center">
              <p className="font-display text-2xl font-medium text-[var(--text-main)]">
                {t('stream.empty')}
              </p>
            </div>
          ) : activeTab === 'home' && !isFiltering ? (
            <div className="space-y-12">
              {/* Featured Videos & Lives */}
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  {t('stream.section.featured')}
                </h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredVideos
                    .filter((v) => v.type === 'video' || v.type === 'live')
                    .slice(0, 6)
                    .map((v) => renderVideoCard(v))}
                </div>
              </div>

              {/* Shorts Strip */}
              <div className="border-t border-[var(--border-hairline)] pt-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-semibold">
                    {t('stream.section.shorts')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('shorts')}
                    className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] underline hover:text-[var(--text-main)]"
                  >
                    {t('common.viewAll')}
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredVideos
                    .filter((v) => v.type === 'short')
                    .map((v) => renderVideoCard(v, true))}
                </div>
              </div>

              {/* Playlists */}
              <div className="border-t border-[var(--border-hairline)] pt-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-semibold">
                    {t('stream.section.playlists')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('playlists')}
                    className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] underline hover:text-[var(--text-main)]"
                  >
                    {t('common.viewAll')}
                  </button>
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
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
