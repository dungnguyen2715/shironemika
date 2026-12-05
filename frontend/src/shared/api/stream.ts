import { apiRequest } from './client';
import type { StreamTab, VideoCategory } from '../types';

export interface ApiStreamItem {
  id: string;
  type: 'video' | 'short' | 'live' | 'playlist';
  category: Exclude<VideoCategory, 'all'> | 'other';
  title: string;
  views: number;
  publishedAt: string | null;
  durationSeconds: number;
  durationOrCount: string;
  url: string;
  thumbnailUrl: string | null;
}

export interface StreamResponse {
  data: {
    channel: { name: string; handle: string; url: string; subscriberCount: number | null; description: string };
    items: ApiStreamItem[];
    nextPageToken?: string;
  };
  meta: { fetchedAt: string; stale: boolean };
}

export function toVideoItem(item: ApiStreamItem): import('../types').VideoItem {
  return {
    id: item.id,
    type: item.type,
    category: item.category,
    title: { vi: item.title, en: item.title },
    views: new Intl.NumberFormat().format(item.views),
    publishedAt: item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : '',
    durationOrCount: item.durationOrCount,
    url: item.url,
    thumbnailTone: 'ink',
    ...(item.thumbnailUrl ? { thumbnailUrl: item.thumbnailUrl } : {}),
  };
}

export function readStream(query: { tab?: StreamTab; q?: string; category?: VideoCategory; pageToken?: string } = {}): Promise<StreamResponse> {
  const params = new URLSearchParams();
  if (query.tab) params.set('tab', query.tab);
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  if (query.pageToken) params.set('pageToken', query.pageToken);
  return apiRequest<StreamResponse>(`/stream${params.size ? `?${params}` : ''}`);
}
