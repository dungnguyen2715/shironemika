import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConfigService } from '@nestjs/config';
import { RedisCacheService } from '../../src/common/redis/redis-cache.service';
import { YouTubeApiError } from '../../src/modules/stream/youtube-api.service';
import { YOUTUBE_CACHE_KEYS, YouTubeSnapshot } from '../../src/modules/stream/youtube-cache.keys';
import { YouTubeSyncService } from '../../src/modules/stream/youtube-sync.service';
import { YouTubeChannel, YouTubeVideo } from '../../src/modules/stream/youtube.types';

class FakeCache {
  readonly values = new Map<string, unknown>();
  lockAvailable = true;

  async getJson<T>(key: string): Promise<T | undefined> { return this.values.get(key) as T | undefined; }
  async setJson<T>(key: string, value: T): Promise<void> { this.values.set(key, value); }
  async delete(key: string): Promise<void> { this.values.delete(key); }
  async acquireLock(): Promise<string | null> { return this.lockAvailable ? 'test-token' : null; }
  async releaseLock(): Promise<void> {}
}

function makeVideo(id: string, type: YouTubeVideo['type'] = 'video'): YouTubeVideo {
  return {
    id,
    type,
    category: 'other',
    title: id,
    description: '',
    thumbnailUrl: null,
    publishedAt: '2026-12-01T00:00:00Z',
    durationSeconds: null,
    durationLabel: null,
    viewCount: 10,
    likeCount: null,
    commentCount: null,
    concurrentViewers: null,
    scheduledStartTime: null,
    actualStartTime: null,
    actualEndTime: null,
    url: `https://www.youtube.com/watch?v=${id}`,
  };
}

function makeChannel(): YouTubeChannel {
  return {
    id: 'UCgbWEAdzyJvdTRHYscubh2g',
    name: 'Shirone Mika',
    handle: '@shironemika',
    url: 'https://www.youtube.com/channel/UCgbWEAdzyJvdTRHYscubh2g',
    description: '',
    avatarUrl: null,
    bannerUrl: null,
    subscriberCount: 1230,
    subscriberCountHidden: false,
    totalViews: 9000,
    totalVideos: 12,
    uploadsPlaylistId: 'UU_uploads',
  };
}

function config(values: Record<string, unknown> = {}) {
  return { get: (key: string, fallback?: unknown) => values[key] ?? fallback } as unknown as ConfigService;
}

function createSync(overrides: {
  configValues?: Record<string, unknown>;
  channelService?: Record<string, unknown>;
  videoService?: Record<string, unknown>;
  playlistService?: Record<string, unknown>;
  livestreamService?: Record<string, unknown>;
  cache?: FakeCache;
} = {}) {
  const cache = overrides.cache ?? new FakeCache();
  const channelService = overrides.channelService ?? { getChannel: async () => makeChannel() };
  const videoService = overrides.videoService ?? {
    getUploadsPage: async () => ({ items: [makeVideo('clip-1', 'short'), makeVideo('archive-1', 'past-live')] }),
    getByIds: async (ids: string[]) => ids.map((id) => id === 'clip-1' ? makeVideo(id, 'short') : makeVideo(id, 'past-live')),
  };
  const playlistService = overrides.playlistService ?? { getPublicPage: async () => ({ items: [] }) };
  const livestreamService = overrides.livestreamService ?? {
    findLiveNow: async () => [],
    findUpcoming: async () => [],
  };
  return {
    cache,
    sync: new YouTubeSyncService(
      config(overrides.configValues),
      cache as unknown as RedisCacheService,
      channelService as never,
      videoService as never,
      playlistService as never,
      livestreamService as never,
    ),
  };
}

test('initial video sync stores the uploads catalog, confirmed Shorts and past broadcasts in Redis', async () => {
  const { cache, sync } = createSync();
  await sync.syncVideos();
  const catalog = await cache.getJson<YouTubeSnapshot<YouTubeVideo[]>>(YOUTUBE_CACHE_KEYS.videos);
  const shorts = await cache.getJson<YouTubeSnapshot<YouTubeVideo[]>>(YOUTUBE_CACHE_KEYS.shorts);
  const past = await cache.getJson<YouTubeSnapshot<YouTubeVideo[]>>(YOUTUBE_CACHE_KEYS.pastLives);
  assert.deepEqual(catalog?.data.map((video) => video.id), ['clip-1', 'archive-1']);
  assert.deepEqual(shorts?.data.map((video) => video.id), ['clip-1']);
  assert.deepEqual(past?.data.map((video) => video.id), ['archive-1']);
  assert.equal(await cache.getJson(YOUTUBE_CACHE_KEYS.uploadsComplete), true);
  assert.equal((await sync.getSyncStatus()).jobs.videos.status, 'success');
});

test('video sync checks newest uploads during historical backfill and advances the older cursor', async () => {
  const cache = new FakeCache();
  const existing: YouTubeSnapshot<YouTubeVideo[]> = {
    data: [makeVideo('already-cached')],
    fetchedAt: '2026-12-01T00:00:00Z',
    freshUntil: '2026-12-01T01:00:00Z',
  };
  cache.values.set(YOUTUBE_CACHE_KEYS.videos, existing);
  cache.values.set(YOUTUBE_CACHE_KEYS.uploadsCursor, 'older-page-2');
  const pageTokens: Array<string | undefined> = [];
  const { sync } = createSync({
    cache,
    configValues: { YOUTUBE_BACKFILL_PAGES_PER_RUN: 2 },
    videoService: {
      getUploadsPage: async (_playlistId: string, pageToken?: string) => {
        pageTokens.push(pageToken);
        if (!pageToken) return { items: [makeVideo('newest-video')], nextPageToken: 'older-page-2' };
        return { items: [makeVideo('older-video', 'past-live')], nextPageToken: 'older-page-3' };
      },
      getByIds: async (ids: string[]) => ids.map((id) => makeVideo(id)),
    },
  });

  await sync.syncVideos();

  const catalog = await cache.getJson<YouTubeSnapshot<YouTubeVideo[]>>(YOUTUBE_CACHE_KEYS.videos);
  assert.deepEqual(pageTokens, [undefined, 'older-page-2']);
  assert.deepEqual(catalog?.data.map((video) => video.id).sort(), ['already-cached', 'newest-video', 'older-video']);
  assert.equal(await cache.getJson(YOUTUBE_CACHE_KEYS.uploadsCursor), 'older-page-3');
});

test('sync failure keeps the previous channel snapshot and exposes a safe error code', async () => {
  const cache = new FakeCache();
  const stale: YouTubeSnapshot<YouTubeChannel> = {
    data: makeChannel(),
    fetchedAt: '2026-12-01T00:00:00Z',
    freshUntil: '2026-12-01T01:00:00Z',
  };
  cache.values.set(YOUTUBE_CACHE_KEYS.channel, stale);
  const { sync } = createSync({ cache, channelService: { getChannel: async () => { throw new YouTubeApiError('YOUTUBE_QUOTA_EXCEEDED', 503, true); } } });
  await sync.syncChannel();
  assert.equal((await cache.getJson<YouTubeSnapshot<YouTubeChannel>>(YOUTUBE_CACHE_KEYS.channel))?.data.name, 'Shirone Mika');
  assert.equal((await sync.getSyncStatus()).jobs.channel.errorCode, 'YOUTUBE_QUOTA_EXCEEDED');
});

test('sync does not call YouTube when another instance owns the Redis lock', async () => {
  let calls = 0;
  const cache = new FakeCache();
  cache.lockAvailable = false;
  const { sync } = createSync({ cache, channelService: { getChannel: async () => { calls += 1; return makeChannel(); } } });
  await sync.syncChannel();
  assert.equal(calls, 0);
});

test('sync interval configuration cannot exceed the planned API polling rates', () => {
  const { sync } = createSync({
    configValues: {
      YOUTUBE_SYNC_CONTENT_INTERVAL_MS: 1000,
      YOUTUBE_SYNC_LIVE_INTERVAL_MS: 1000,
      YOUTUBE_SYNC_UPCOMING_INTERVAL_MS: 1000,
    },
  });

  assert.equal(sync.getSyncInterval('YOUTUBE_SYNC_CONTENT_INTERVAL_MS', 900_000), 300_000);
  assert.equal(sync.getSyncInterval('YOUTUBE_SYNC_LIVE_INTERVAL_MS', 1000), 1_800_000);
  assert.equal(sync.getSyncInterval('YOUTUBE_SYNC_UPCOMING_INTERVAL_MS', 1000), 3_600_000);
});
