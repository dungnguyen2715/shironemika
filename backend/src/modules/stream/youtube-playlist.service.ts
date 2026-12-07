import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { YouTubeApiService } from './youtube-api.service';
import { YouTubePage, YouTubePlaylist } from './youtube.types';

interface PlaylistResponse {
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      description?: string;
      publishedAt?: string;
      thumbnails?: Record<string, { url?: string }>;
    };
    contentDetails?: { itemCount?: number };
    status?: { privacyStatus?: string };
  }>;
  nextPageToken?: string;
}

function itemCount(value: number | undefined): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

@Injectable()
export class YouTubePlaylistService {
  constructor(private readonly api: YouTubeApiService, private readonly config: ConfigService) {}

  async getPublicPage(pageToken?: string): Promise<YouTubePage<YouTubePlaylist>> {
    const channelId = this.config.get<string>('YOUTUBE_CHANNEL_ID', 'UCgbWEAdzyJvdTRHYscubh2g');
    const parameters: Record<string, string> = {
      part: 'snippet,contentDetails,status',
      channelId,
      maxResults: '50',
    };
    if (pageToken) parameters.pageToken = pageToken;
    const response = await this.api.get<PlaylistResponse>('playlists', parameters);
    const items = (response.items ?? [])
      .filter((playlist) => !playlist.status?.privacyStatus || playlist.status.privacyStatus === 'public')
      .map((playlist) => {
        const snippet = playlist.snippet ?? {};
        const thumbnails = snippet.thumbnails ?? {};
        return {
          id: playlist.id,
          title: snippet.title ?? '',
          description: snippet.description ?? '',
          thumbnailUrl: thumbnails.maxres?.url ?? thumbnails.high?.url ?? thumbnails.medium?.url ?? thumbnails.default?.url ?? null,
          publishedAt: snippet.publishedAt ?? null,
          itemCount: itemCount(playlist.contentDetails?.itemCount),
          url: `https://www.youtube.com/playlist?list=${encodeURIComponent(playlist.id)}`,
        };
      });
    return { items, ...(response.nextPageToken ? { nextPageToken: response.nextPageToken } : {}) };
  }
}
