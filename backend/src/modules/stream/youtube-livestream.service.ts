import { Injectable } from '@nestjs/common';
import { YouTubeApiService } from './youtube-api.service';
import { YouTubeVideoService } from './youtube-video.service';
import { YouTubeVideo } from './youtube.types';

interface LiveSearchResponse {
  items?: Array<{ id?: { videoId?: string } }>;
}

@Injectable()
export class YouTubeLivestreamService {
  constructor(private readonly api: YouTubeApiService, private readonly videos: YouTubeVideoService) {}

  findLiveNow(channelId: string): Promise<YouTubeVideo[]> {
    return this.findBroadcasts(channelId, 'live', 'live');
  }

  findUpcoming(channelId: string): Promise<YouTubeVideo[]> {
    return this.findBroadcasts(channelId, 'upcoming', 'upcoming');
  }

  private async findBroadcasts(channelId: string, eventType: 'live' | 'upcoming', expectedType: 'live' | 'upcoming') {
    const response = await this.api.get<LiveSearchResponse>('search', {
      part: 'snippet',
      channelId,
      type: 'video',
      eventType,
      order: 'date',
      maxResults: '50',
    });
    const ids = [...new Set((response.items ?? []).map((item) => item.id?.videoId).filter((id): id is string => Boolean(id)))];
    const results = await this.videos.getByIds(ids);
    return results.filter((video) => video.type === expectedType);
  }
}
