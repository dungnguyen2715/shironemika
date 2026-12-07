import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisCacheService } from '../../common/redis/redis-cache.service';
import { YouTubeApiError } from './youtube-api.service';
import { YouTubeChannelService } from './youtube-channel.service';
import { YouTubeLivestreamService } from './youtube-livestream.service';
import { YouTubePlaylistService } from './youtube-playlist.service';
import { YOUTUBE_CACHE_KEYS, YouTubeJobStatus, YouTubeSnapshot, YouTubeSyncStatus } from './youtube-cache.keys';
import { YouTubeVideo } from './youtube.types';
import { YouTubeVideoService } from './youtube-video.service';

const RETAIN_SECONDS = 14 * 24 * 60 * 60;
const CURSOR_TTL_SECONDS = 90 * 24 * 60 * 60;
const VIDEO_BATCH_SIZE = 50;
const SYNC_JOBS = ['channel', 'videos', 'playlists', 'live', 'upcoming', 'liveStatus'] as const;

function validInterval(config: ConfigService, key: string, fallback: number): number {
  const value = Number(config.get(key, fallback));
  const minimums: Record<string, number> = {
    YOUTUBE_SYNC_CHANNEL_INTERVAL_MS: 15 * 60 * 1000,
    YOUTUBE_SYNC_CONTENT_INTERVAL_MS: 5 * 60 * 1000,
    YOUTUBE_SYNC_PLAYLIST_INTERVAL_MS: 60 * 60 * 1000,
    YOUTUBE_SYNC_LIVE_INTERVAL_MS: 30 * 60 * 1000,
    YOUTUBE_SYNC_UPCOMING_INTERVAL_MS: 60 * 60 * 1000,
    YOUTUBE_SYNC_LIVE_STATUS_INTERVAL_MS: 60 * 1000,
  };
  const minimum = minimums[key] ?? 15_000;
  return Number.isFinite(value) ? Math.min(86_400_000, Math.max(minimum, Math.floor(value))) : Math.max(minimum, fallback);
}

function validPageLimit(config: ConfigService, key: string, fallback: number, maximum: number): number {
  const value = Number(config.get(key, fallback));
  return Number.isSafeInteger(value) ? Math.min(maximum, Math.max(1, value)) : fallback;
}

function validTtl(config: ConfigService, key: string, fallback: number): number {
  const value = Number(config.get(key, fallback));
  return Number.isSafeInteger(value) ? Math.min(30 * 24 * 60 * 60, Math.max(1, value)) : fallback;
}

@Injectable()
export class YouTubeSyncService {
  private readonly logger = new Logger(YouTubeSyncService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly cache: RedisCacheService,
    private readonly channelService: YouTubeChannelService,
    private readonly videoService: YouTubeVideoService,
    private readonly playlistService: YouTubePlaylistService,
    private readonly livestreamService: YouTubeLivestreamService,
  ) {}

  async syncChannel(): Promise<void> {
    await this.runJob('channel', async () => {
      const channel = await this.channelService.getChannel();
      await this.publish(YOUTUBE_CACHE_KEYS.channel, channel, 60 * 60);
      return 1;
    });
  }

  async syncVideos(): Promise<void> {
    await this.runJob('videos', async () => {
      const channel = await this.getChannelForSync();
      const previous = await this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.videos);
      const byId = new Map((previous?.data ?? []).map((video) => [video.id, video]));
      const complete = Boolean(previous) && (await this.cache.getJson<boolean>(YOUTUBE_CACHE_KEYS.uploadsComplete) ?? false);
      let pageToken = complete ? undefined : await this.cache.getJson<string>(YOUTUBE_CACHE_KEYS.uploadsCursor);
      const pageLimit = validPageLimit(this.config, 'YOUTUBE_BACKFILL_PAGES_PER_RUN', 3, 20);
      let pagesRead = 0;
      let foundExisting = false;
      let reachedEnd = false;

      const mergePage = (items: YouTubeVideo[]) => {
        for (const video of items) {
          if (byId.has(video.id)) foundExisting = true;
          byId.set(video.id, video);
        }
      };

      if (!complete) {
        // Always check the newest uploads page so new videos appear while an
        // initial historical backfill is still walking older pages.
        const latestPage = await this.videoService.getUploadsPage(channel.uploadsPlaylistId);
        pagesRead += 1;
        mergePage(latestPage.items);
        if (!latestPage.nextPageToken) reachedEnd = true;
        else if (!pageToken) pageToken = latestPage.nextPageToken;
      }

      while (!reachedEnd && pagesRead < Math.min(20, pageLimit)) {
        const page = await this.videoService.getUploadsPage(channel.uploadsPlaylistId, pageToken);
        pagesRead += 1;
        mergePage(page.items);
        if (!page.nextPageToken) {
          reachedEnd = true;
          pageToken = undefined;
          break;
        }
        pageToken = page.nextPageToken;
        if (complete && foundExisting) break;
      }

      let catalog = this.sortVideos([...byId.values()]);
      if (catalog.length > 0) {
        const offset = (await this.cache.getJson<number>(YOUTUBE_CACHE_KEYS.videoStatsCursor) ?? 0) % catalog.length;
        const batch = catalog.slice(offset, offset + VIDEO_BATCH_SIZE);
        const wrappedBatch = batch.length < VIDEO_BATCH_SIZE && catalog.length > VIDEO_BATCH_SIZE
          ? [...batch, ...catalog.slice(0, VIDEO_BATCH_SIZE - batch.length)]
          : batch;
        if (wrappedBatch.length > 0) {
          const refreshed = await this.videoService.getByIds(wrappedBatch.map((video) => video.id));
          const updated = new Map(refreshed.map((video) => [video.id, video]));
          catalog = this.sortVideos(catalog.map((video) => updated.get(video.id) ?? video));
          await this.cache.setJson(YOUTUBE_CACHE_KEYS.videoStatsCursor, (offset + wrappedBatch.length) % catalog.length, CURSOR_TTL_SECONDS);
        }
      }

      await this.publish(YOUTUBE_CACHE_KEYS.videos, catalog, 15 * 60);
      await this.publish(YOUTUBE_CACHE_KEYS.shorts, catalog.filter((video) => video.type === 'short'), 15 * 60);
      await this.publish(YOUTUBE_CACHE_KEYS.pastLives, catalog.filter((video) => video.type === 'past-live'), 60 * 60);

      if (!complete) {
        if (reachedEnd) {
          await this.cache.setJson(YOUTUBE_CACHE_KEYS.uploadsComplete, true, CURSOR_TTL_SECONDS);
          await this.cache.delete(YOUTUBE_CACHE_KEYS.uploadsCursor);
        } else if (pageToken) {
          await this.cache.setJson(YOUTUBE_CACHE_KEYS.uploadsCursor, pageToken, CURSOR_TTL_SECONDS);
        }
      }
      return catalog.length;
    });
  }

  async syncPlaylists(): Promise<void> {
    await this.runJob('playlists', async () => {
      const previous = await this.readSnapshot<Awaited<ReturnType<YouTubePlaylistService['getPublicPage']>>['items']>(YOUTUBE_CACHE_KEYS.playlists);
      const byId = new Map((previous?.data ?? []).map((playlist) => [playlist.id, playlist]));
      let pageToken = await this.cache.getJson<string>(YOUTUBE_CACHE_KEYS.playlistsCursor);
      let pagesRead = 0;
      const maxPages = validPageLimit(this.config, 'YOUTUBE_PLAYLIST_PAGES_PER_RUN', 10, 10);
      let reachedEnd = false;
      while (pagesRead < maxPages) {
        const page = await this.playlistService.getPublicPage(pageToken);
        pagesRead += 1;
        for (const playlist of page.items) byId.set(playlist.id, playlist);
        pageToken = page.nextPageToken;
        if (!pageToken) {
          reachedEnd = true;
          break;
        }
      }
      if (reachedEnd) await this.cache.delete(YOUTUBE_CACHE_KEYS.playlistsCursor);
      else if (pageToken) await this.cache.setJson(YOUTUBE_CACHE_KEYS.playlistsCursor, pageToken, CURSOR_TTL_SECONDS);
      const playlists = [...byId.values()];
      await this.publish(YOUTUBE_CACHE_KEYS.playlists, playlists, 6 * 60 * 60);
      return playlists.length;
    });
  }

  async syncLiveNow(): Promise<void> {
    await this.runJob('live', async () => {
      const channelId = this.config.get<string>('YOUTUBE_CHANNEL_ID', 'UCgbWEAdzyJvdTRHYscubh2g');
      const live = await this.livestreamService.findLiveNow(channelId);
      await this.publish(YOUTUBE_CACHE_KEYS.live, live, 60);
      return live.length;
    });
  }

  async syncUpcoming(): Promise<void> {
    await this.runJob('upcoming', async () => {
      const channelId = this.config.get<string>('YOUTUBE_CHANNEL_ID', 'UCgbWEAdzyJvdTRHYscubh2g');
      const upcoming = await this.livestreamService.findUpcoming(channelId);
      await this.publish(YOUTUBE_CACHE_KEYS.upcoming, upcoming, 60 * 60);
      return upcoming.length;
    });
  }

  async refreshLiveStatus(): Promise<void> {
    await this.runJob('liveStatus', async () => {
      const liveSnapshot = await this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.live);
      const existing = liveSnapshot?.data ?? [];
      if (existing.length === 0) {
        await this.publish(YOUTUBE_CACHE_KEYS.live, [], 60);
        return 0;
      }
      const refreshed = await this.videoService.getByIds(existing.map((video) => video.id));
      const refreshedMap = new Map(refreshed.map((video) => [video.id, video]));
      const active: YouTubeVideo[] = [];
      const ended: YouTubeVideo[] = [];
      for (const prior of existing) {
        const current = refreshedMap.get(prior.id) ?? prior;
        if (current.type === 'past-live') ended.push(current);
        else if (current.type === 'live') active.push(current);
        else active.push(prior);
      }
      await this.publish(YOUTUBE_CACHE_KEYS.live, active, 60);
      if (ended.length > 0) await this.mergePastLives(ended);
      return active.length;
    });
  }

  async getSyncStatus(): Promise<YouTubeSyncStatus> {
    const entries = await Promise.all(SYNC_JOBS.map(async (job) => [
      job,
      await this.cache.getJson<YouTubeSyncStatus['jobs'][string]>(`${YOUTUBE_CACHE_KEYS.syncStatus}:${job}`),
    ] as const));
    const jobs: Record<string, YouTubeJobStatus> = {};
    for (const [name, status] of entries) if (status) jobs[name] = status;
    const values = Object.values(jobs);
    const lastAttemptAt = values.map((job) => job.startedAt).sort().at(-1) ?? null;
    const lastSuccessAt = values
      .filter((job) => job.status === 'success' && job.finishedAt)
      .map((job) => job.finishedAt!)
      .sort()
      .at(-1) ?? null;
    return { lastAttemptAt, lastSuccessAt, jobs };
  }

  getSyncInterval(key: string, fallback: number): number {
    return validInterval(this.config, key, fallback);
  }

  private async getChannelForSync() {
    const snapshot = await this.readSnapshot<Awaited<ReturnType<YouTubeChannelService['getChannel']>>>(YOUTUBE_CACHE_KEYS.channel);
    if (snapshot) return snapshot.data;
    const channel = await this.channelService.getChannel();
    await this.publish(YOUTUBE_CACHE_KEYS.channel, channel, 60 * 60);
    return channel;
  }

  private async mergePastLives(ended: YouTubeVideo[]): Promise<void> {
    const snapshot = await this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.pastLives);
    const byId = new Map((snapshot?.data ?? []).map((video) => [video.id, video]));
    for (const video of ended) byId.set(video.id, video);
    await this.publish(YOUTUBE_CACHE_KEYS.pastLives, this.sortVideos([...byId.values()]), 60 * 60);
    const all = await this.readSnapshot<YouTubeVideo[]>(YOUTUBE_CACHE_KEYS.videos);
    if (all) {
      const catalog = new Map(all.data.map((video) => [video.id, video]));
      for (const video of ended) catalog.set(video.id, video);
      await this.publish(YOUTUBE_CACHE_KEYS.videos, this.sortVideos([...catalog.values()]), 15 * 60);
    }
  }

  private sortVideos(videos: YouTubeVideo[]): YouTubeVideo[] {
    return videos.sort((left, right) => (right.publishedAt ?? '').localeCompare(left.publishedAt ?? ''));
  }

  private async readSnapshot<T>(key: string): Promise<YouTubeSnapshot<T> | undefined> {
    return this.cache.getJson<YouTubeSnapshot<T>>(key);
  }

  private async publish<T>(key: string, data: T, freshSeconds: number): Promise<void> {
    const now = Date.now();
    const ttlKey: Record<string, string> = {
      [YOUTUBE_CACHE_KEYS.channel]: 'YOUTUBE_CACHE_CHANNEL_TTL_SECONDS',
      [YOUTUBE_CACHE_KEYS.videos]: 'YOUTUBE_CACHE_VIDEOS_TTL_SECONDS',
      [YOUTUBE_CACHE_KEYS.shorts]: 'YOUTUBE_CACHE_SHORTS_TTL_SECONDS',
      [YOUTUBE_CACHE_KEYS.playlists]: 'YOUTUBE_CACHE_PLAYLISTS_TTL_SECONDS',
      [YOUTUBE_CACHE_KEYS.live]: 'YOUTUBE_CACHE_LIVE_TTL_SECONDS',
      [YOUTUBE_CACHE_KEYS.upcoming]: 'YOUTUBE_CACHE_UPCOMING_TTL_SECONDS',
      [YOUTUBE_CACHE_KEYS.pastLives]: 'YOUTUBE_CACHE_PAST_LIVES_TTL_SECONDS',
    };
    const freshTtl = validTtl(this.config, ttlKey[key] ?? '', freshSeconds);
    const retention = validTtl(this.config, 'YOUTUBE_CACHE_RETAIN_SECONDS', RETAIN_SECONDS);
    const snapshot: YouTubeSnapshot<T> = {
      data,
      fetchedAt: new Date(now).toISOString(),
      freshUntil: new Date(now + freshTtl * 1000).toISOString(),
    };
    await this.cache.setJson(key, snapshot, Math.max(retention, freshTtl));
  }

  private async runJob(job: string, operation: () => Promise<number>): Promise<void> {
    const lockKey = `youtube:lock:${job}`;
    const token = await this.cache.acquireLock(lockKey, 15 * 60 * 1000);
    if (!token) return;
    const startedAt = new Date().toISOString();
    const start = Date.now();
    await this.updateJobStatus(job, { status: 'running', startedAt });
    try {
      const itemCount = await operation();
      const finishedAt = new Date().toISOString();
      await this.updateJobStatus(job, { status: 'success', startedAt, finishedAt, durationMs: Date.now() - start, itemCount });
    } catch (error) {
      const errorCode = error instanceof YouTubeApiError
        ? error.code
        : typeof error === 'object' && error !== null && 'response' in error
          ? 'YOUTUBE_SYNC_UNAVAILABLE'
          : 'YOUTUBE_SYNC_FAILED';
      const finishedAt = new Date().toISOString();
      this.logger.warn(`YouTube sync job ${job} failed (${errorCode}).`);
      await this.updateJobStatus(job, { status: 'error', startedAt, finishedAt, durationMs: Date.now() - start, errorCode });
    } finally {
      await this.cache.releaseLock(lockKey, token);
    }
  }

  private async updateJobStatus(
    job: string,
    value: YouTubeSyncStatus['jobs'][string],
  ): Promise<void> {
    await this.cache.setJson(`${YOUTUBE_CACHE_KEYS.syncStatus}:${job}`, value, 24 * 60 * 60);
  }
}
