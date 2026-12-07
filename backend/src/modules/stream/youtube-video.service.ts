import { Injectable } from '@nestjs/common';
import { YouTubeApiService } from './youtube-api.service';
import { YouTubePage, YouTubeSearchVideo, YouTubeSnippet, YouTubeVideo, YouTubeVideoResource } from './youtube.types';

interface PlaylistItemsResponse {
  items?: Array<{ snippet?: YouTubeSnippet; contentDetails?: { videoId?: string }; resourceId?: { videoId?: string } }>;
  nextPageToken?: string;
}

interface VideosResponse { items?: YouTubeVideoResource[]; }
interface DurationParts { days?: string; hours?: string; minutes?: string; seconds?: string; }

export function youtubeDurationSeconds(value: string | undefined): number | null {
  if (!value) return null;
  const match = value.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!match) return null;
  const parts: DurationParts = { days: match[1], hours: match[2], minutes: match[3], seconds: match[4] };
  return Number(parts.days ?? 0) * 86_400 + Number(parts.hours ?? 0) * 3600 + Number(parts.minutes ?? 0) * 60 + Number(parts.seconds ?? 0);
}

function numberOrNull(value: string | undefined): number | null {
  if (value === undefined || !/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function thumbnail(snippet?: YouTubeSnippet): string | null {
  const images = snippet?.thumbnails ?? {};
  return images.maxres?.url ?? images.high?.url ?? images.medium?.url ?? images.default?.url ?? null;
}

function category(title: string): YouTubeVideo['category'] {
  const text = title.toLowerCase();
  if (/collab|duet|guest|relay/.test(text)) return 'collab';
  if (/game|gaming|let.?s play|gris|gameplay/.test(text)) return 'gaming';
  if (/zatsudan|chat|talk|unbox|tâm sự/.test(text)) return 'chatting';
  if (/cover|original|song/.test(text)) return 'cover';
  if (/sing|karaoke|acoustic|hát/.test(text)) return 'singing';
  return 'other';
}

function durationLabel(seconds: number | null): string | null {
  if (seconds === null) return null;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
    : `${minutes}:${String(remainder).padStart(2, '0')}`;
}

@Injectable()
export class YouTubeVideoService {
  constructor(private readonly api: YouTubeApiService) {}

  async getUploadsPage(uploadsPlaylistId: string, pageToken?: string): Promise<YouTubePage<YouTubeVideo>> {
    const parameters: Record<string, string> = {
      part: 'snippet,contentDetails',
      playlistId: uploadsPlaylistId,
      maxResults: '50',
    };
    if (pageToken) parameters.pageToken = pageToken;
    const page = await this.api.get<PlaylistItemsResponse>('playlistItems', parameters);
    const fallback = new Map<string, YouTubeSnippet>();
    const ids = (page.items ?? []).flatMap((item) => {
      const id = item.contentDetails?.videoId ?? item.resourceId?.videoId;
      if (!id) return [];
      if (item.snippet) fallback.set(id, item.snippet);
      return [id];
    });
    const videos = await this.getByIds(ids, fallback);
    return { items: videos, ...(page.nextPageToken ? { nextPageToken: page.nextPageToken } : {}) };
  }

  async getByIds(ids: string[], fallbacks: Map<string, YouTubeSnippet> = new Map()): Promise<YouTubeVideo[]> {
    const uniqueIds = [...new Set(ids)].filter(Boolean);
    const results: YouTubeVideo[] = [];
    for (let index = 0; index < uniqueIds.length; index += 50) {
      const batch = uniqueIds.slice(index, index + 50);
      const response = await this.api.get<VideosResponse>('videos', {
        part: 'snippet,contentDetails,statistics,liveStreamingDetails,status',
        id: batch.join(','),
      });
      const found = new Set<string>();
      for (const video of response.items ?? []) {
        found.add(video.id);
        results.push(this.mapVideo(video, fallbacks.get(video.id)));
      }
      for (const id of batch) {
        if (found.has(id)) continue;
        const fallback = fallbacks.get(id);
        if (fallback) results.push(this.mapVideo({ id, snippet: fallback }, fallback));
      }
    }
    return results;
  }

  mapVideo(video: YouTubeVideoResource, fallback?: YouTubeSnippet): YouTubeVideo {
    const snippet = video.snippet ?? fallback ?? {};
    const live = video.liveStreamingDetails;
    const text = `${snippet.title ?? ''}\n${snippet.description ?? ''}`;
    const hasShortsTag = /(^|\s)#shorts?(?=$|\s|[.,!?])/i.test(text);
    let type: YouTubeVideo['type'] = 'video';
    if (snippet.liveBroadcastContent === 'live' || (live?.actualStartTime && !live.actualEndTime)) type = 'live';
    else if (snippet.liveBroadcastContent === 'upcoming' || (live?.scheduledStartTime && !live.actualStartTime)) type = 'upcoming';
    else if (live?.actualStartTime && live.actualEndTime) type = 'past-live';
    else if (hasShortsTag) type = 'short';

    const title = snippet.title ?? '';
    const durationSeconds = youtubeDurationSeconds(video.contentDetails?.duration);
    return {
      id: video.id,
      type,
      category: category(title),
      title,
      description: snippet.description ?? '',
      thumbnailUrl: thumbnail(snippet),
      publishedAt: snippet.publishedAt ?? null,
      durationSeconds,
      durationLabel: durationLabel(durationSeconds),
      viewCount: numberOrNull(video.statistics?.viewCount),
      likeCount: numberOrNull(video.statistics?.likeCount),
      commentCount: numberOrNull(video.statistics?.commentCount),
      concurrentViewers: numberOrNull(live?.concurrentViewers),
      scheduledStartTime: live?.scheduledStartTime ?? null,
      actualStartTime: live?.actualStartTime ?? null,
      actualEndTime: live?.actualEndTime ?? null,
      url: type === 'short'
        ? `https://www.youtube.com/shorts/${encodeURIComponent(video.id)}`
        : `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`,
    };
  }
}
