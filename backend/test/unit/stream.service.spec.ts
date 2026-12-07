import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { RedisCacheService } from '../../src/common/redis/redis-cache.service';
import { YOUTUBE_CACHE_KEYS, YouTubeSnapshot } from '../../src/modules/stream/youtube-cache.keys';
import { StreamQuery } from '../../src/modules/stream/stream.dto';
import { StreamService } from '../../src/modules/stream/stream.service';
import { YouTubeChannel, YouTubeVideo } from '../../src/modules/stream/youtube.types';

class FakeCache {
  readonly values = new Map<string, unknown>();
  async getJson<T>(key: string): Promise<T | undefined> { return this.values.get(key) as T | undefined; }
}

function snapshot<T>(data: T, fresh = true): YouTubeSnapshot<T> {
  return {
    data,
    fetchedAt: '2026-12-01T00:00:00.000Z',
    freshUntil: fresh ? '2099-01-01T00:00:00.000Z' : '2026-11-30T00:00:00.000Z',
  };
}

function channel(): YouTubeChannel {
  return {
    id: 'UCgbWEAdzyJvdTRHYscubh2g',
    name: 'Shirone Mika',
    handle: '@shironemika',
    url: 'https://www.youtube.com/channel/UCgbWEAdzyJvdTRHYscubh2g',
    description: 'Official channel',
    avatarUrl: 'https://img.example/avatar.jpg',
    bannerUrl: null,
    subscriberCount: 123000,
    subscriberCountHidden: false,
    totalViews: 456789,
    totalVideos: 73,
    uploadsPlaylistId: 'UU_internal_only',
  };
}

function video(id: string, type: YouTubeVideo['type'] = 'video'): YouTubeVideo {
  return {
    id,
    type,
    category: 'other',
    title: `Title ${id}`,
    description: 'Description',
    thumbnailUrl: null,
    publishedAt: '2026-11-30T00:00:00Z',
    durationSeconds: 300,
    durationLabel: '5:00',
    viewCount: 120,
    likeCount: 10,
    commentCount: 2,
    concurrentViewers: type === 'live' ? 44 : null,
    scheduledStartTime: type === 'upcoming' ? '2026-12-10T12:00:00Z' : null,
    actualStartTime: null,
    actualEndTime: null,
    url: `https://www.youtube.com/watch?v=${id}`,
  };
}

function createService(cache = new FakeCache()) {
  const sync = { getSyncStatus: async () => ({ lastAttemptAt: null, lastSuccessAt: null, jobs: {} }) };
  return { cache, service: new StreamService(cache as unknown as RedisCacheService, sync as never) };
}

test('StreamService returns cached channel and all Stream sections without internal IDs', async () => {
  const { cache, service } = createService();
  cache.values.set(YOUTUBE_CACHE_KEYS.channel, snapshot(channel()));
  cache.values.set(YOUTUBE_CACHE_KEYS.videos, snapshot([video('regular'), video('short-1', 'short'), video('archive-1', 'past-live')]));
  cache.values.set(YOUTUBE_CACHE_KEYS.shorts, snapshot([video('short-1', 'short')]));
  cache.values.set(YOUTUBE_CACHE_KEYS.playlists, snapshot([{ id: 'playlist-1', title: 'Mix', description: '', thumbnailUrl: null, publishedAt: null, itemCount: 8, url: 'https://www.youtube.com/playlist?list=playlist-1' }]));
  cache.values.set(YOUTUBE_CACHE_KEYS.live, snapshot([video('live-1', 'live')]));
  cache.values.set(YOUTUBE_CACHE_KEYS.upcoming, snapshot([video('next-1', 'upcoming')]));
  cache.values.set(YOUTUBE_CACHE_KEYS.pastLives, snapshot([video('archive-1', 'past-live')]));

  const response = await service.read(new StreamQuery());
  assert.equal(response.data.channel.name, 'Shirone Mika');
  assert.equal(response.data.channel.totalViews, 456789);
  assert.equal('uploadsPlaylistId' in response.data.channel, false);
  assert.deepEqual(response.data.items.map((item) => item.id), ['regular', 'archive-1']);
  assert.equal(response.data.liveNow[0].concurrentViewers, 44);
  assert.equal(response.data.upcoming[0].scheduledStartTime, '2026-12-10T12:00:00Z');
  assert.equal(response.data.shorts[0].type, 'short');
  assert.equal(response.data.playlists[0].itemCount, 8);
  assert.equal(response.meta.stale, false);
});

test('StreamService paginates cached video results using an opaque offset cursor', async () => {
  const { cache, service } = createService();
  cache.values.set(YOUTUBE_CACHE_KEYS.channel, snapshot(channel()));
  cache.values.set(YOUTUBE_CACHE_KEYS.videos, snapshot(Array.from({ length: 25 }, (_, index) => video(String(index)))));
  const query = Object.assign(new StreamQuery(), { tab: 'videos', limit: 10, pageToken: Buffer.from('10').toString('base64url') });
  const response = await service.read(query);
  assert.deepEqual(response.data.items.map((item) => item.id), Array.from({ length: 10 }, (_, index) => String(index + 10)));
  assert.equal(Buffer.from(response.data.nextPageToken!, 'base64url').toString('utf8'), '20');
});

test('StreamService reports stale cache and does not call YouTube on the request path', async () => {
  const { cache, service } = createService();
  cache.values.set(YOUTUBE_CACHE_KEYS.channel, snapshot(channel(), false));
  cache.values.set(YOUTUBE_CACHE_KEYS.videos, snapshot([video('clip')], false));
  const response = await service.read(new StreamQuery());
  assert.equal(response.meta.stale, true);
  assert.equal(response.data.items[0].views, 120);
});

test('StreamService does not mark fresh content stale when optional sections have no snapshot yet', async () => {
  const { cache, service } = createService();
  cache.values.set(YOUTUBE_CACHE_KEYS.channel, snapshot(channel()));
  cache.values.set(YOUTUBE_CACHE_KEYS.videos, snapshot([video('clip')]));

  const response = await service.read(new StreamQuery());

  assert.equal(response.meta.stale, false);
  assert.equal(response.data.items[0].id, 'clip');
  assert.deepEqual(response.data.playlists, []);
});

test('StreamService returns 503 while the initial sync has not populated channel cache', async () => {
  const { service } = createService();
  await assert.rejects(service.read(new StreamQuery()), (error: unknown) => error instanceof ServiceUnavailableException);
});

test('StreamService rejects malformed pagination cursors', async () => {
  const { cache, service } = createService();
  cache.values.set(YOUTUBE_CACHE_KEYS.channel, snapshot(channel()));
  cache.values.set(YOUTUBE_CACHE_KEYS.videos, snapshot([video('clip')]));
  const query = Object.assign(new StreamQuery(), { tab: 'videos', pageToken: '@@@' });
  await assert.rejects(service.read(query), (error: unknown) => error instanceof BadRequestException);
});
