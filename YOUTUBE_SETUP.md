# YouTube Stream setup

This integration reads public data from the Shironemika channel and stores short lived snapshots in Redis. The backend never downloads video files or writes YouTube content to MongoDB. Stream cards link to their original YouTube pages.

## 1. Create a YouTube Data API key

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project owned by the operator.
2. Enable [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com).
3. Create an API key under **APIs & Services → Credentials**.
4. Restrict the key to **YouTube Data API v3**. For a backend key, use an IP address restriction when the service has stable outbound IPs. Do not put this key in frontend variables or browser code.
5. Configure the backend environment:

   ```dotenv
   YOUTUBE_API_KEY=your-server-side-key
   YOUTUBE_CHANNEL_ID=UCgbWEAdzyJvdTRHYscubh2g
   ```

   Copy `backend/.env.example` to `backend/.env` for local development. On deployment, add the values through the platform's secret/environment settings. Do not commit `.env` or print the key in logs.

Google's [Data API getting started guide](https://developers.google.com/youtube/v3/getting-started) describes project and credential setup.

## 2. Configure Redis

Redis 7+ must be reachable from the backend. Provide either a URL (including `rediss://` when the managed service requires TLS):

```dotenv
REDIS_URL=rediss://:password@redis.example.net:6379/0
REDIS_REQUIRED=true
```

or the individual settings `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, and `REDIS_DB`. Keep Redis private to the application network and do not expose it publicly. In production, leave `REDIS_REQUIRED=true` so readiness detects a missing cache. Local development can use `REDIS_REQUIRED=false` to boot without Redis, but Stream data will not synchronize until Redis is available.

Redis holds public API snapshots, job status, backfill cursors, and distributed locks. Snapshots retain stale data for up to 14 days by default. The backend does not create or clean up MongoDB `stream_cache` collections; any old collection can be removed separately after the owner has reviewed it.

## 3. Sync cadence and freshness

Nest starts the initial sync in the background a few seconds after boot. Default schedules are:

| Data | Refresh schedule | Notes |
|---|---:|---|
| Channel profile and public counters | 1 hour | Subscriber count is the value returned by the public API. |
| Upload catalog | 15 minutes | Checks the newest page while backfill continues through older pages. |
| Video statistics | With upload sync | Rotates through up to 50 videos per refresh; a large catalog takes longer to cycle. |
| Public playlists | 6 hours | Paginated. |
| Current live discovery | 30 minutes | Uses `search.list`. |
| Upcoming live discovery | 1 hour | Uses `search.list`. |
| Viewer count and state for a known live | 1 minute | Only when YouTube provides live details. |

Polling variables are in `backend/.env.example`. The service enforces minimum intervals (15 minutes for channel, 5 minutes for uploads, 1 hour for playlists, 30 minutes for live discovery, 1 hour for upcoming streams, and 1 minute for known live status). This keeps scheduled discovery at 48 live plus 24 upcoming `search.list` requests per day, before the one-time initial sync at process start. YouTube documents request costs in its [quota calculator](https://developers.google.com/youtube/v3/determine_quota_cost); check Google Cloud Console for the project's actual quota and usage.

## 4. Data coverage and display limits

- The uploads playlist supplies public videos, Shorts candidates, and completed broadcasts. Playlist and video statistics are refreshed from YouTube; API failures preserve the last snapshot and its fetch timestamp.
- The Data API does not supply a general-purpose Shorts flag. This project marks a video as a Short only when its title or description includes `#shorts` or `#short`; other vertical videos may remain under Videos.
- Current/upcoming broadcasts are shown when they are public and discoverable to the API key. Past broadcasts require an upload with actual live start/end metadata. Private, deleted, hidden, or unavailable videos cannot be listed through this public integration; discovery of unlisted items is not guaranteed.
- The public `subscriberCount` is not an exact Studio count. YouTube rounds values above 1,000 down to three significant figures; see the [channel statistics documentation](https://developers.google.com/youtube/v3/docs/channels#statistics.subscriberCount). The UI displays the API value and marks it as approximate. The Data API does not provide an exact subscriber total for this integration.
- Selecting a video, Short, playlist, or broadcast opens its YouTube URL. The site does not embed or host a copy of the video.

## 5. Verify setup

After setting the API key and Redis environment, start the backend and check:

- `GET /api/v1/health/ready` — Redis readiness should be healthy when `REDIS_REQUIRED=true`.
- `GET /api/v1/stream/sync/status` — inspect the latest job outcome, timestamps, item counts, and safe error codes.
- `GET /api/v1/stream/channel` — inspect the cached public channel profile and counters.
- `GET /api/v1/stream` — inspect the channel, videos, Shorts, playlists, current/upcoming/past lives, and freshness metadata used by the Stream page.

If no snapshot exists yet, the Stream endpoint reports a retryable unavailable response while the initial background sync runs. If a sync fails after a snapshot exists, the API can continue serving that snapshot with stale metadata. The `YOUTUBE_API_KEY` is never returned by these endpoints.
