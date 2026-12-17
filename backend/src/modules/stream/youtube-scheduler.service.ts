import { Injectable } from '@nestjs/common';
import { YouTubeSyncService } from './youtube-sync.service';

const MIN_CRON_INTERVAL_MS = 60_000;

@Injectable()
export class YouTubeSchedulerService {
  constructor(private readonly sync: YouTubeSyncService) {}

  async runDueTasks(): Promise<void> {
    const status = await this.sync.getSyncStatus();
    const now = Date.now();
    const tasks = [
      { job: 'channel', configKey: 'YOUTUBE_SYNC_CHANNEL_INTERVAL_MS', fallback: 60 * 60 * 1000, run: () => this.sync.syncChannel() },
      { job: 'videos', configKey: 'YOUTUBE_SYNC_CONTENT_INTERVAL_MS', fallback: 15 * 60 * 1000, run: () => this.sync.syncVideos() },
      { job: 'playlists', configKey: 'YOUTUBE_SYNC_PLAYLIST_INTERVAL_MS', fallback: 6 * 60 * 60 * 1000, run: () => this.sync.syncPlaylists() },
      { job: 'live', configKey: 'YOUTUBE_SYNC_LIVE_INTERVAL_MS', fallback: 30 * 60 * 1000, run: () => this.sync.syncLiveNow() },
      { job: 'upcoming', configKey: 'YOUTUBE_SYNC_UPCOMING_INTERVAL_MS', fallback: 60 * 60 * 1000, run: () => this.sync.syncUpcoming() },
      { job: 'liveStatus', configKey: 'YOUTUBE_SYNC_LIVE_STATUS_INTERVAL_MS', fallback: 60 * 1000, run: () => this.sync.refreshLiveStatus() },
    ];

    const dueTasks = tasks.filter(({ job, configKey, fallback }) => {
      const startedAt = status.jobs[job]?.startedAt;
      if (!startedAt) return true;
      const lastAttempt = Date.parse(startedAt);
      if (!Number.isFinite(lastAttempt)) return true;
      const interval = Math.max(MIN_CRON_INTERVAL_MS, this.sync.getSyncInterval(configKey, fallback));
      return now - lastAttempt >= interval;
    });

    await Promise.all(dueTasks.map((task) => task.run()));
  }
}
