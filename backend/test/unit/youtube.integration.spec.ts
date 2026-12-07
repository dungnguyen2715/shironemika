import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConfigService } from '@nestjs/config';
import { YouTubeApiError, YouTubeApiService } from '../../src/modules/stream/youtube-api.service';
import { YouTubeChannelService } from '../../src/modules/stream/youtube-channel.service';
import { YouTubePlaylistService } from '../../src/modules/stream/youtube-playlist.service';
import { YouTubeVideoService } from '../../src/modules/stream/youtube-video.service';

function config(values: Record<string, string> = {}) {
  return { get: (key: string, fallback?: string) => values[key] ?? fallback } as unknown as ConfigService;
}

test('YouTube API client rejects missing credentials with a safe code', async () => {
  const client = new YouTubeApiService(config());
  await assert.rejects(client.get('channels', { id: 'UCgbWEAdzyJvdTRHYscubh2g' }), (error: unknown) =>
    error instanceof YouTubeApiError && error.code === 'YOUTUBE_NOT_CONFIGURED' && !error.message.includes('key'));
});

test('YouTube API client identifies quota errors without exposing the API key', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { errors: [{ reason: 'quotaExceeded' }] } }), { status: 403 });
  try {
    const client = new YouTubeApiService(config({ YOUTUBE_API_KEY: 'never-log-this' }));
    await assert.rejects(client.get('search', { channelId: 'UCgbWEAdzyJvdTRHYscubh2g' }), (error: unknown) =>
      error instanceof YouTubeApiError && error.code === 'YOUTUBE_QUOTA_EXCEEDED' && error.quotaExceeded && !error.message.includes('never-log-this'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('channel mapper preserves API stats and represents hidden subscribers as unavailable', async () => {
  const api = { get: async () => ({ items: [{
    id: 'UCgbWEAdzyJvdTRHYscubh2g',
    snippet: { title: 'Shirone Mika', customUrl: '@shironemika', thumbnails: { high: { url: 'https://img.example/avatar.jpg' } } },
    contentDetails: { relatedPlaylists: { uploads: 'UU_uploads' } },
    statistics: { hiddenSubscriberCount: true, subscriberCount: '123000', viewCount: '987654', videoCount: '42' },
  }] }) };
  const service = new YouTubeChannelService(api as never, config({ YOUTUBE_CHANNEL_ID: 'UCgbWEAdzyJvdTRHYscubh2g' }));
  const channel = await service.getChannel();
  assert.equal(channel.id, 'UCgbWEAdzyJvdTRHYscubh2g');
  assert.equal(channel.handle, '@shironemika');
  assert.equal(channel.subscriberCount, null);
  assert.equal(channel.subscriberCountHidden, true);
  assert.equal(channel.totalViews, 987654);
  assert.equal(channel.totalVideos, 42);
  assert.equal(channel.uploadsPlaylistId, 'UU_uploads');
});

test('video mapper classifies Shorts by hashtag and recognizes live metadata', async () => {
  const api = {
    get: async (resource: string) => {
      if (resource === 'playlistItems') return { items: [
        { contentDetails: { videoId: 'tagged' }, snippet: { title: 'Song #Shorts', publishedAt: '2026-12-01T00:00:00Z' } },
        { contentDetails: { videoId: 'brief' }, snippet: { title: 'Brief video', publishedAt: '2026-12-01T00:00:00Z' } },
        { contentDetails: { videoId: 'past' }, snippet: { title: 'Archive', publishedAt: '2026-11-01T00:00:00Z' } },
        { contentDetails: { videoId: 'live' }, snippet: { title: 'Live now', liveBroadcastContent: 'live' } },
      ] };
      return { items: [
        { id: 'tagged', snippet: { title: 'Song #Shorts' }, contentDetails: { duration: 'PT2M30S' }, statistics: { viewCount: '9012', likeCount: '123', commentCount: '6' } },
        { id: 'brief', snippet: { title: 'Brief video' }, contentDetails: { duration: 'PT30S' }, statistics: { viewCount: '15' } },
        { id: 'past', snippet: { title: 'Archive' }, liveStreamingDetails: { actualStartTime: '2026-11-01T00:00:00Z', actualEndTime: '2026-11-01T02:00:00Z' } },
        { id: 'live', snippet: { title: 'Live now', liveBroadcastContent: 'live' }, liveStreamingDetails: { actualStartTime: '2026-12-01T00:00:00Z', concurrentViewers: '84' } },
      ] };
    },
  };
  const service = new YouTubeVideoService(api as never);
  const page = await service.getUploadsPage('UU_uploads');
  assert.equal(page.items.find((video) => video.id === 'tagged')?.type, 'short');
  assert.equal(page.items.find((video) => video.id === 'tagged')?.durationSeconds, 150);
  assert.equal(page.items.find((video) => video.id === 'brief')?.type, 'video');
  assert.equal(page.items.find((video) => video.id === 'brief')?.durationSeconds, 30);
  assert.equal(page.items.find((video) => video.id === 'past')?.type, 'past-live');
  assert.equal(page.items.find((video) => video.id === 'live')?.concurrentViewers, 84);
  assert.equal(page.items.find((video) => video.id === 'tagged')?.viewCount, 9012);
});

test('playlist mapper filters non-public playlists and keeps YouTube URLs', async () => {
  const api = { get: async () => ({ items: [
    { id: 'public-list', status: { privacyStatus: 'public' }, snippet: { title: 'Public set', thumbnails: { high: { url: 'https://img.example/list.jpg' } } }, contentDetails: { itemCount: 7 } },
    { id: 'private-list', status: { privacyStatus: 'private' }, snippet: { title: 'Private set' }, contentDetails: { itemCount: 2 } },
  ] }) };
  const service = new YouTubePlaylistService(api as never, config({ YOUTUBE_CHANNEL_ID: 'UCgbWEAdzyJvdTRHYscubh2g' }));
  const page = await service.getPublicPage();
  assert.equal(page.items.length, 1);
  assert.equal(page.items[0].itemCount, 7);
  assert.equal(page.items[0].url, 'https://www.youtube.com/playlist?list=public-list');
});
