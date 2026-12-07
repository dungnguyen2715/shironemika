import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { YouTubeSyncService } from './youtube-sync.service';

@Injectable()
export class YouTubeSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(YouTubeSchedulerService.name);
  private readonly timers: NodeJS.Timeout[] = [];

  constructor(private readonly sync: YouTubeSyncService) {}

  onModuleInit(): void {
    const startup = setTimeout(() => this.runInitialSync(), 3000);
    startup.unref();
    this.timers.push(startup);
    this.schedule(() => this.sync.syncChannel(), 'YOUTUBE_SYNC_CHANNEL_INTERVAL_MS', 60 * 60 * 1000);
    this.schedule(() => this.sync.syncVideos(), 'YOUTUBE_SYNC_CONTENT_INTERVAL_MS', 15 * 60 * 1000);
    this.schedule(() => this.sync.syncPlaylists(), 'YOUTUBE_SYNC_PLAYLIST_INTERVAL_MS', 6 * 60 * 60 * 1000);
    this.schedule(() => this.sync.syncLiveNow(), 'YOUTUBE_SYNC_LIVE_INTERVAL_MS', 30 * 60 * 1000);
    this.schedule(() => this.sync.syncUpcoming(), 'YOUTUBE_SYNC_UPCOMING_INTERVAL_MS', 60 * 60 * 1000);
    this.schedule(() => this.sync.refreshLiveStatus(), 'YOUTUBE_SYNC_LIVE_STATUS_INTERVAL_MS', 60 * 1000);
  }

  onModuleDestroy(): void {
    for (const timer of this.timers) clearInterval(timer);
    this.timers.length = 0;
  }

  private runInitialSync(): void {
    this.logger.log('Starting background YouTube synchronization.');
    void this.sync.syncChannel();
    void this.sync.syncVideos();
    void this.sync.syncPlaylists();
    void this.sync.syncLiveNow();
    void this.sync.syncUpcoming();
  }

  private schedule(callback: () => Promise<void>, configKey: string, fallback: number): void {
    const interval = this.sync.getSyncInterval(configKey, fallback);
    const timer = setInterval(() => void callback(), interval);
    timer.unref();
    this.timers.push(timer);
  }
}
