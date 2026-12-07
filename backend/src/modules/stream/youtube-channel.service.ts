import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { YouTubeApiService } from './youtube-api.service';
import { YouTubeChannel } from './youtube.types';

interface ChannelResponse {
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      customUrl?: string;
      description?: string;
      thumbnails?: Record<string, { url?: string }>;
    };
    contentDetails?: { relatedPlaylists?: { uploads?: string } };
    statistics?: {
      subscriberCount?: string;
      hiddenSubscriberCount?: boolean;
      viewCount?: string;
      videoCount?: string;
    };
    brandingSettings?: { image?: { bannerExternalUrl?: string } };
  }>;
}

function integer(value: string | undefined): number | null {
  if (value === undefined || !/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

@Injectable()
export class YouTubeChannelService {
  constructor(private readonly api: YouTubeApiService, private readonly config: ConfigService) {}

  async getChannel(): Promise<YouTubeChannel> {
    const channelId = this.config.get<string>('YOUTUBE_CHANNEL_ID', 'UCgbWEAdzyJvdTRHYscubh2g');
    const response = await this.api.get<ChannelResponse>('channels', {
      part: 'snippet,statistics,contentDetails,brandingSettings',
      id: channelId,
    });
    const resource = response.items?.[0];
    const uploadsPlaylistId = resource?.contentDetails?.relatedPlaylists?.uploads;
    if (!resource || !uploadsPlaylistId) throw new ServiceUnavailableException('YOUTUBE_CHANNEL_NOT_FOUND');
    const snippet = resource.snippet ?? {};
    const thumbnails = snippet.thumbnails ?? {};
    const hidden = resource.statistics?.hiddenSubscriberCount ?? false;
    return {
      id: resource.id,
      name: snippet.title ?? '',
      handle: snippet.customUrl ?? '',
      url: `https://www.youtube.com/channel/${encodeURIComponent(resource.id)}`,
      description: snippet.description ?? '',
      avatarUrl: thumbnails.high?.url ?? thumbnails.medium?.url ?? thumbnails.default?.url ?? null,
      bannerUrl: resource.brandingSettings?.image?.bannerExternalUrl ?? null,
      subscriberCount: hidden ? null : integer(resource.statistics?.subscriberCount),
      subscriberCountHidden: hidden,
      totalViews: integer(resource.statistics?.viewCount),
      totalVideos: integer(resource.statistics?.videoCount),
      uploadsPlaylistId,
    };
  }
}
