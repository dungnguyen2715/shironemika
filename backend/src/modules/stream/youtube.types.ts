export type YouTubeContentType = 'video' | 'short' | 'live' | 'upcoming' | 'past-live';
export type YouTubeVideoCategory = 'singing' | 'gaming' | 'chatting' | 'cover' | 'collab' | 'other';

export interface YouTubeChannel {
  id: string;
  name: string;
  handle: string;
  url: string;
  description: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  subscriberCount: number | null;
  subscriberCountHidden: boolean;
  totalViews: number | null;
  totalVideos: number | null;
  uploadsPlaylistId: string;
}

export interface YouTubeVideo {
  id: string;
  type: YouTubeContentType;
  category: YouTubeVideoCategory;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  durationSeconds: number | null;
  durationLabel: string | null;
  viewCount: number | null;
  likeCount: number | null;
  commentCount: number | null;
  concurrentViewers: number | null;
  scheduledStartTime: string | null;
  actualStartTime: string | null;
  actualEndTime: string | null;
  url: string;
}

export interface YouTubePlaylist {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  itemCount: number | null;
  url: string;
}

export interface YouTubePage<T> {
  items: T[];
  nextPageToken?: string;
}

export interface YouTubeSearchVideo {
  id?: { videoId?: string };
  snippet?: YouTubeSnippet;
}

export interface YouTubeSnippet {
  title?: string;
  description?: string;
  publishedAt?: string;
  channelId?: string;
  channelTitle?: string;
  liveBroadcastContent?: string;
  thumbnails?: Record<string, { url?: string }>;
}

export interface YouTubeVideoResource {
  id: string;
  snippet?: YouTubeSnippet;
  contentDetails?: { duration?: string };
  statistics?: { viewCount?: string; likeCount?: string; commentCount?: string };
  liveStreamingDetails?: {
    scheduledStartTime?: string;
    actualStartTime?: string;
    actualEndTime?: string;
    concurrentViewers?: string;
  };
}
