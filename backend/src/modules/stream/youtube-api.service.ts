import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export class YouTubeApiError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    readonly quotaExceeded = false,
  ) {
    super(code);
    this.name = 'YouTubeApiError';
  }
}

interface GoogleErrorResponse {
  error?: { errors?: Array<{ reason?: string }> };
}

@Injectable()
export class YouTubeApiService {
  constructor(private readonly config: ConfigService) {}

  async get<T>(resource: string, parameters: Record<string, string>): Promise<T> {
    const apiKey = this.config.get<string>('YOUTUBE_API_KEY')?.trim();
    if (!apiKey) throw new YouTubeApiError('YOUTUBE_NOT_CONFIGURED', 503);

    const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
    for (const [key, value] of Object.entries(parameters)) url.searchParams.set(key, value);
    url.searchParams.set('key', apiKey);

    let response: Response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    } catch (error) {
      const name = error instanceof Error ? error.name : '';
      throw new YouTubeApiError(name === 'TimeoutError' ? 'YOUTUBE_TIMEOUT' : 'YOUTUBE_NETWORK_ERROR', 503);
    }

    if (!response.ok) {
      let reason = '';
      try {
        const body = await response.json() as GoogleErrorResponse;
        reason = body.error?.errors?.[0]?.reason ?? '';
      } catch {
        // Ignore a non-JSON error body; only return a safe status code to callers.
      }
      const quotaExceeded = reason === 'quotaExceeded' || reason === 'dailyLimitExceeded' || reason === 'rateLimitExceeded';
      const code = quotaExceeded ? 'YOUTUBE_QUOTA_EXCEEDED' : `YOUTUBE_HTTP_${response.status}`;
      throw new YouTubeApiError(code, response.status === 429 || response.status >= 500 ? 503 : response.status, quotaExceeded);
    }

    try {
      return await response.json() as T;
    } catch {
      throw new YouTubeApiError('YOUTUBE_INVALID_RESPONSE', 503);
    }
  }
}
