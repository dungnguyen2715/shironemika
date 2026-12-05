import { createHash } from 'node:crypto';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { StreamCache } from '../../database/schemas';
import { StreamQuery } from './stream.dto';

interface CachedEnvelope { data: Record<string, unknown>; fetchedAt: string; nextPageToken?: string; }
interface YoutubeSearchItem { id?: { videoId?: string; playlistId?: string }; snippet?: Record<string, unknown>; }
interface YoutubeSearchResponse { items?: YoutubeSearchItem[]; nextPageToken?: string; }
interface YoutubeVideo { id: string; snippet?: Record<string, unknown>; contentDetails?: { duration?: string }; statistics?: { viewCount?: string }; }

function classify(title: string): string {
  const text = title.toLowerCase();
  if (/collab|duet|guest|relay/.test(text)) return 'collab';
  if (/game|gaming|let.?s play|gris|gameplay/.test(text)) return 'gaming';
  if (/zatsudan|chat|talk|unbox|tâm sự/.test(text)) return 'chatting';
  if (/cover|mv cover|original|song/.test(text)) return 'cover';
  if (/sing|karaoke|acoustic|hát/.test(text)) return 'singing';
  return 'other';
}

function durationSeconds(value: string | undefined): number {
  if (!value) return 0;
  const match = value.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;
  return Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
}

@Injectable()
export class StreamService {
  constructor(
    @InjectModel(StreamCache.name) private readonly cache: Model<StreamCache>,
    private readonly config: ConfigService,
  ) {}

  async read(query: StreamQuery) {
    const apiKey = this.config.get<string>('YOUTUBE_API_KEY');
    const channelId = this.config.get<string>('YOUTUBE_CHANNEL_ID');
    const cacheKey = createHash('sha256').update(JSON.stringify({
      channelId, tab: query.tab, q: query.q?.toLowerCase() ?? '', category: query.category,
      pageToken: query.pageToken ?? '',
    })).digest('hex');
    const cached = await this.cache.findOne({ key: cacheKey }).lean();
    const now = new Date();
    if (cached && cached.expiresAt > now) return { data: cached.payload, meta: { fetchedAt: cached.fetchedAt, stale: false } };
    if (!apiKey || !channelId) {
      if (cached) return { data: cached.payload, meta: { fetchedAt: cached.fetchedAt, stale: true } };
      throw new ServiceUnavailableException('YOUTUBE_NOT_CONFIGURED');
    }

    try {
      const [channel, items] = await Promise.all([
        this.getChannel(channelId, apiKey),
        this.fetchItems(query, channelId, apiKey),
      ]);
      const itemList = items.items ?? [];
      const videoIds = itemList.map((item) => item.id?.videoId).filter((id): id is string => Boolean(id));
      const detailMap = await this.fetchVideoDetails(videoIds, apiKey);
      let videos = itemList.map((item) => this.mapItem(item, detailMap));
      if (query.tab === 'shorts') videos = videos.filter((item) => item.durationSeconds <= 60);
      if (query.category && query.category !== 'all') videos = videos.filter((item) => item.category === query.category);
      const payload: CachedEnvelope = {
        data: { channel, items: videos, nextPageToken: items.nextPageToken },
        fetchedAt: new Date().toISOString(),
        ...(items.nextPageToken ? { nextPageToken: items.nextPageToken } : {}),
      };
      const ttlMinutes = Math.min(240, Math.max(1, Number(this.config.get('YOUTUBE_CACHE_MINUTES', 15))));
      await this.cache.findOneAndUpdate(
        { key: cacheKey },
        { $set: { key: cacheKey, payload: payload.data, fetchedAt: now, expiresAt: new Date(now.getTime() + ttlMinutes * 60_000) } },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
      );
      return { data: payload.data, meta: { fetchedAt: payload.fetchedAt, stale: false } };
    } catch (error) {
      if (cached) return { data: cached.payload, meta: { fetchedAt: cached.fetchedAt, stale: true } };
      if (error instanceof ServiceUnavailableException) throw error;
      throw new ServiceUnavailableException('YOUTUBE_UNAVAILABLE');
    }
  }

  private async getChannel(channelId: string, apiKey: string) {
    const result = await this.youtube<{ items?: Array<{ snippet?: Record<string, unknown>; statistics?: { subscriberCount?: string; hiddenSubscriberCount?: boolean } }> }>(
      'channels', { part: 'snippet,statistics', id: channelId, key: apiKey },
    );
    const channel = result.items?.[0];
    if (!channel) throw new ServiceUnavailableException('YOUTUBE_CHANNEL_NOT_FOUND');
    return {
      name: String(channel.snippet?.title ?? ''),
      handle: String(channel.snippet?.customUrl ?? ''),
      url: `https://www.youtube.com/channel/${encodeURIComponent(channelId)}`,
      subscriberCount: channel.statistics?.hiddenSubscriberCount ? null : Number(channel.statistics?.subscriberCount ?? 0),
      description: channel.snippet?.description ?? '',
    };
  }

  private async fetchItems(query: StreamQuery, channelId: string, apiKey: string): Promise<YoutubeSearchResponse> {
    const params: Record<string, string> = {
      part: 'snippet', channelId, maxResults: '25', order: 'date', key: apiKey,
      type: query.tab === 'playlists' ? 'playlist' : 'video',
    };
    if (query.q) params.q = query.q;
    if (query.pageToken) params.pageToken = query.pageToken;
    if (query.tab === 'shorts') params.videoDuration = 'short';
    if (query.tab === 'live') params.eventType = 'completed';
    return this.youtube<YoutubeSearchResponse>('search', params);
  }

  private async fetchVideoDetails(ids: string[], apiKey: string): Promise<Map<string, YoutubeVideo>> {
    if (ids.length === 0) return new Map();
    const result = await this.youtube<{ items?: YoutubeVideo[] }>('videos', {
      part: 'snippet,contentDetails,statistics', id: ids.join(','), key: apiKey,
    });
    return new Map((result.items ?? []).map((item) => [item.id, item]));
  }

  private mapItem(item: YoutubeSearchItem, details: Map<string, YoutubeVideo>) {
    const id = item.id?.videoId ?? item.id?.playlistId ?? '';
    const snippet = item.snippet ?? {};
    const detail = details.get(id);
    const title = String(snippet.title ?? detail?.snippet?.title ?? '');
    const thumbnails = snippet.thumbnails as Record<string, { url?: string }> | undefined;
    const videoDuration = detail?.contentDetails?.duration;
    const duration = durationSeconds(videoDuration);
    const type = item.id?.playlistId ? 'playlist' : 'video';
    const liveContent = (snippet.liveBroadcastContent as string | undefined) === 'live';
    const effectiveType = type === 'playlist' ? type : liveContent ? 'live' : 'video';
    return {
      id,
      type: effectiveType,
      category: classify(title),
      title,
      views: Number(detail?.statistics?.viewCount ?? 0),
      publishedAt: snippet.publishedAt ?? null,
      durationSeconds: duration,
      durationOrCount: type === 'playlist' ? 'playlist' : this.formatDuration(duration),
      url: type === 'playlist' ? `https://www.youtube.com/playlist?list=${encodeURIComponent(id)}` : `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`,
      thumbnailUrl: thumbnails?.high?.url ?? thumbnails?.medium?.url ?? thumbnails?.default?.url ?? null,
    };
  }

  private formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}` : `${minutes}:${String(remainder).padStart(2, '0')}`;
  }

  private async youtube<T>(resource: string, values: Record<string, string>): Promise<T> {
    const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
    for (const [key, value] of Object.entries(values)) url.searchParams.set(key, value);
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`YOUTUBE_HTTP_${response.status}`);
    return response.json() as Promise<T>;
  }
}
