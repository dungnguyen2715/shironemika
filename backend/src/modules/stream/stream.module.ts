import { Module } from '@nestjs/common';
import { StreamController } from './stream.controller';
import { StreamService } from './stream.service';
import { YouTubeApiService } from './youtube-api.service';
import { YouTubeChannelService } from './youtube-channel.service';
import { YouTubeVideoService } from './youtube-video.service';
import { YouTubePlaylistService } from './youtube-playlist.service';
import { YouTubeLivestreamService } from './youtube-livestream.service';

@Module({
  controllers: [StreamController],
  providers: [
    StreamService,
    YouTubeApiService,
    YouTubeChannelService,
    YouTubeVideoService,
    YouTubePlaylistService,
    YouTubeLivestreamService,
  ],
  exports: [StreamService, YouTubeApiService, YouTubeChannelService, YouTubeVideoService, YouTubePlaylistService, YouTubeLivestreamService],
})
export class StreamModule {}
