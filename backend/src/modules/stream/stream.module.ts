import { Module } from '@nestjs/common';
import { StreamController } from './stream.controller';
import { StreamService } from './stream.service';
import { YouTubeApiService } from './youtube-api.service';
import { YouTubeChannelService } from './youtube-channel.service';
import { YouTubeVideoService } from './youtube-video.service';
import { YouTubePlaylistService } from './youtube-playlist.service';
import { YouTubeLivestreamService } from './youtube-livestream.service';
import { YouTubeSyncService } from './youtube-sync.service';
import { YouTubeSchedulerService } from './youtube-scheduler.service';

@Module({
  controllers: [StreamController],
  providers: [
    StreamService,
    YouTubeApiService,
    YouTubeChannelService,
    YouTubeVideoService,
    YouTubePlaylistService,
    YouTubeLivestreamService,
    YouTubeSchedulerService,
    YouTubeSyncService,
  ],
  exports: [StreamService, YouTubeApiService, YouTubeChannelService, YouTubeVideoService, YouTubePlaylistService, YouTubeLivestreamService, YouTubeSyncService],
})
export class StreamModule {}
