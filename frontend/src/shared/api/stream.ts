import { apiRequest } from './client';
import type { StreamTab, VideoCategory, VideoItem } from '../types';

export type ApiStreamType = 'video' | 'short' | 'live' | 'upcoming' | 'past-live' | 'playlist';

export interface ApiStreamItem {
  id: string;
  type: ApiStreamType;
  category: Exclude<VideoCategory, 'all'> | 'other';
  title: string;
  description: string;
  views: number | null;
  likeCount: number | null;
  commentCount: number | null;
  concurrentViewers: number | null;
  publishedAt: string | null;
  scheduledStartTime: string | null;
  actualStartTime: string | null;
  actualEndTime: string | null;
  durationSeconds: number | null;
  durationOrCount: string;
  itemCount: number | null;
  url: string;
  thumbnailUrl: string | null;
}

export interface ApiStreamChannel {
  id: string;
  name: string;
  handle: string;
  url: string;
  description: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  subscriberCount: number | null;
  subscriberCountHidden: boolean;
  totalViews: number | null;
  totalVideos: number | null;
}

export interface StreamResponse {
  data: {
    channel: ApiStreamChannel;
    items: ApiStreamItem[];
    liveNow: ApiStreamItem[];
    upcoming: ApiStreamItem[];
    pastLives: ApiStreamItem[];
    shorts: ApiStreamItem[];
    playlists: ApiStreamItem[];
    nextPageToken?: string;
  };
  meta: { fetchedAt: string; stale: boolean };
}

export function toVideoItem(item: ApiStreamItem): VideoItem {
  return {
    id: item.id,
    type: item.type,
    category: item.category,
    title: { vi: item.title, en: item.title },
    views: item.views === null ? '—' : new Intl.NumberFormat().format(item.views),
    publishedAt: item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : '',
    durationOrCount: item.type === 'playlist' ? String(item.itemCount ?? '') : item.durationOrCount,
    url: item.url,
    thumbnailTone: 'ink',
    ...(item.thumbnailUrl ? { thumbnailUrl: item.thumbnailUrl } : {}),
  };
}

export function readStream(query: {
  tab?: StreamTab;
  q?: string;
  category?: VideoCategory;
  pageToken?: string;
  limit?: number;
} = {}): Promise<StreamResponse> {
  const params = new URLSearchParams();
  if (query.tab) params.set('tab', query.tab);
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  if (query.pageToken) params.set('pageToken', query.pageToken);
  if (query.limit) params.set('limit', String(query.limit));
  return apiRequest<StreamResponse>(`/stream${params.size ? `?${params}` : ''}`);
}
