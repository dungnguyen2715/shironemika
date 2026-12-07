import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { RedisCacheService } from '../../common/redis/redis-cache.service';
import { YOUTUBE_CACHE_KEYS, YouTubeSnapshot } from './youtube-cache.keys';
import { StreamQuery } from './stream.dto';
import { YouTubeChannel, YouTubePlaylist, YouTubeVideo } from './youtube.types';
import { YouTubeSyncService } from './youtube-sync.service';

export interface StreamItem {
  id: string;
  type: YouTubeVideo['type'] | 'playlist';
  category: YouTubeVideo['category'];
  title: string;
  description: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  durationSeconds: number | null;
  durationOrCount: string;
  views: number | null;
  likeCount: number | null;
  commentCount: number | null;
  concurrentViewers: number | null;
  scheduledStartTime: string | null;
  actualStartTime: string | null;
  actualEndTime: string | null;
  itemCount: number | null;
  url: string;
}

export interface StreamChannel {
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

function stale(snapshot: YouTubeSnapshot<unknown> | undefined): boolean {
  return !snapshot || !Number.isFinite(Date.parse(snapshot.freshUntil)) || Date.parse(snapshot.freshUntil) <= Date.now();
}

function videoItem(video: YouTubeVideo): StreamItem {
  return {
    id: video.id,
    type: video.type,
    category: video.category,
    title: video.title,
    description: video.description,
    thumbnailUrl: video.thumbnailUrl,
    publishedAt: video.publishedAt,
    durationSeconds: video.durationSeconds,
    durationOrCount: video.durationLabel ?? (video.type === 'live' ? 'LIVE' : ''),
    views: video.viewCount,
    likeCount: video.likeCount,
    commentCount: video.commentCount,
    concurrentViewers: video.concurrentViewers,
    scheduledStartTime: video.scheduledStartTime,
    actualStartTime: video.actualStartTime,
    actualEndTime: video.actualEndTime,
    itemCount: null,
    url: video.url,
  };
}

function playlistItem(playlist: YouTubePlaylist): StreamItem {
  return {
    id: playlist.id,
    type: 'playlist',
    category: 'other',
    title: playlist.title,
    description: playlist.description,
    thumbnailUrl: playlist.thumbnailUrl,
    publishedAt: playlist.publishedAt,
    durationSeconds: null,
    durationOrCount: playlist.itemCount === null ? '' : `${playlist.itemCount}`,
    views: null,
    likeCount: null,
    commentCount: null,
    concurrentViewers: null,
    scheduledStartTime: null,
    actualStartTime: null,
    actualEndTime: null,
    itemCount: playlist.itemCount,
    url: playlist.url,
  };
}

function publicChannel(channel: YouTubeChannel): StreamChannel {
  const { uploadsPlaylistId: _internal, ...result } = channel;
  return result;
}

function cursorOffset(token?: string): number {
  if (!token) return 0;
  try {
    if (!/^[A-Za-z0-9_-]+$/.test(token)) throw new Error();
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    if (!/^\d+$/.test(decoded)) throw new Error();
    const value = Number(decoded);
    if (!Number.isSafeInteger(value) || value < 0 || value > 100_000) throw new Error();
    return value;
  } catch {
    throw new BadRequestException('INVALID_PAGE_TOKEN');
  }
}

function pageToken(offset: number, total: number): string | undefined {
  return offset < total ? Buffer.from(String(offset)).toString('base64url') : undefined;
}

@Injectable()
export class StreamService {
  constructor(private readonly cache: RedisCacheService, private readonly sync: YouTubeSyncService) {}

  async read(query: StreamQuery) {
    const [channel, videos, shorts, playlists, live, upcoming, pastLives] = await Promise.all([
      this.readSnapshot<YouTubeChannel>(YOUTUBE_CACHE_KEYS.channel),
      this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.videos),
      this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.shorts),
      this.readSnapshot<YouTubePlaylist[]>(YOUTUBE_CACHE_KEYS.playlists),
      this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.live),
      this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.upcoming),
      this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.pastLives),
    ]);
    if (!channel) throw new ServiceUnavailableException('YOUTUBE_SYNC_PENDING');

    const allVideos = videos?.data ?? [];
    const shortVideos = shorts?.data ?? allVideos.filter((video) => video.type === 'short');
    const pastBroadcasts = pastLives?.data ?? allVideos.filter((video) => video.type === 'past-live');
    const allPlaylists = playlists?.data ?? [];
    let source: StreamItem[];
    switch (query.tab) {
      case 'shorts': source = shortVideos.map(videoItem); break;
      case 'live': source = pastBroadcasts.map(videoItem); break;
      case 'playlists': source = allPlaylists.map(playlistItem); break;
      case 'videos': source = allVideos.filter((video) => video.type === 'video').map(videoItem); break;
      default: source = allVideos.filter((video) => video.type === 'video' || video.type === 'past-live').slice(0, 12).map(videoItem);
    }

    const queryText = query.q?.toLocaleLowerCase() ?? '';
    if (queryText) source = source.filter((item) => `${item.title}\n${item.description}`.toLocaleLowerCase().includes(queryText));
    if (query.category !== 'all') source = source.filter((item) => item.category === query.category);

    const offset = query.tab === 'home' ? 0 : cursorOffset(query.pageToken);
    const pageSize = query.tab === 'home' ? Math.min(query.limit, 12) : query.limit;
    const items = source.slice(offset, offset + pageSize);
    const nextPageToken = pageToken(offset + pageSize, source.length);
    const relevant: Array<YouTubeSnapshot<unknown> | undefined> = [channel, videos];
    if (query.tab === 'home') relevant.push(shorts, playlists, live, upcoming, pastLives);
    else if (query.tab === 'shorts') relevant.push(shorts);
    else if (query.tab === 'playlists') relevant.push(playlists);
    else if (query.tab === 'live') relevant.push(live, upcoming, pastLives);
    const updatedValues = relevant.filter((value): value is YouTubeSnapshot<unknown> => Boolean(value));
    const fetchedAt = updatedValues.map((snapshot) => snapshot.fetchedAt).filter(Boolean).sort()[0] ?? channel.fetchedAt;
    // Missing optional sections are returned as empty arrays, not stale cache.
    // Only warn when an existing snapshot is past its freshness deadline.
    const isStale = relevant.some((snapshot) => snapshot !== undefined && stale(snapshot));

    return {
      data: {
        channel: publicChannel(channel.data),
        items,
        liveNow: (live?.data ?? []).map(videoItem),
        upcoming: (upcoming?.data ?? []).map(videoItem),
        pastLives: pastBroadcasts.slice(0, query.tab === 'home' ? 3 : 50).map(videoItem),
        shorts: shortVideos.slice(0, query.tab === 'home' ? 4 : 8).map(videoItem),
        playlists: allPlaylists.slice(0, query.tab === 'home' ? 3 : 8).map(playlistItem),
        ...(nextPageToken ? { nextPageToken } : {}),
      },
      meta: { fetchedAt, stale: isStale },
    };
  }

  async readChannel() {
    const snapshot = await this.readSnapshot<YouTubeChannel>(YOUTUBE_CACHE_KEYS.channel);
    if (!snapshot) throw new ServiceUnavailableException('YOUTUBE_SYNC_PENDING');
    return { data: publicChannel(snapshot.data), meta: { fetchedAt: snapshot.fetchedAt, stale: stale(snapshot) } };
  }

  readSyncStatus() {
    return this.sync.getSyncStatus();
  }

  private readSnapshot<T>(key: string): Promise<YouTubeSnapshot<T> | undefined> {
    return this.cache.getJson<YouTubeSnapshot<T>>(key);
  }
}
