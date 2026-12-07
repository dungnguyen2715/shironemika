export const YOUTUBE_CACHE_KEYS = {
  channel: 'youtube:channel',
  videos: 'youtube:videos:catalog',
  shorts: 'youtube:shorts',
  playlists: 'youtube:playlists',
  live: 'youtube:livestreams:live',
  upcoming: 'youtube:livestreams:upcoming',
  pastLives: 'youtube:livestreams:past',
  syncStatus: 'youtube:sync:status',
  uploadsCursor: 'youtube:sync:uploads:cursor',
  uploadsComplete: 'youtube:sync:uploads:complete',
  videoStatsCursor: 'youtube:sync:videos:statsCursor',
  playlistsCursor: 'youtube:sync:playlists:cursor',
} as const;

export interface YouTubeSnapshot<T> {
  data: T;
  fetchedAt: string;
  freshUntil: string;
}

export interface YouTubeJobStatus {
  status: 'running' | 'success' | 'error';
  startedAt: string;
  finishedAt?: string;
  durationMs?: number;
  itemCount?: number;
  errorCode?: string;
}

export interface YouTubeSyncStatus {
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  jobs: Record<string, YouTubeJobStatus>;
}
