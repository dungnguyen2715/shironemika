# Kế hoạch tích hợp YouTube cho Stream

## 1. Kết quả kiểm tra source hiện tại

- Repository là monorepo Git duy nhất trên branch `main`; working tree sạch tại thời điểm rà soát và branch đang ahead `origin/main` 7 commit.
- Frontend dùng React 19, TypeScript, Vite, React Router. `/stream` đã có tab Home, Videos, Shorts, Live, Playlists, bộ lọc, trạng thái tải và nút tải thêm. Giao diện hiện lấy dữ liệu qua `frontend/src/shared/api/stream.ts`.
- Trang Stream đang nhập `mockStream.ts` làm fallback sau khi API lỗi, hiển thị số người đăng ký viết cứng, và chỉ nhận mẫu phản hồi cũ gồm channel + items.
- Backend là NestJS modular monolith, tiền tố `/api/v1`, MongoDB/Mongoose. Đã có `GET /stream`, nhưng `StreamService` gọi YouTube `search.list` theo request người dùng và lưu từng kết quả lọc vào collection `stream_cache` trong MongoDB.
- Luồng backend hiện chưa có Redis, scheduler, đồng bộ nền, khóa phân tán, endpoint trạng thái đồng bộ hay tests cho YouTube. `backend/.env.example` có YouTube API key/channel ID nhưng chưa có Redis variables. Không tìm thấy Docker Compose hay cấu hình triển khai Redis trong repository.
- Backend đã dùng Node `fetch` nên không cần YouTube SDK. Redis cần một adapter server-side; kế hoạch dùng `ioredis`, với cache service tách biệt khỏi các dịch vụ YouTube. Scheduler dùng timer có vòng đời Nest để tránh thêm thư viện cron không cần thiết.
- Không được đưa dữ liệu Stream vào MongoDB. Schema/model `StreamCache` hiện có sẽ bị gỡ khỏi danh sách model và service.

## 2. Kiến trúc đích

`YouTube Data API v3 -> YouTubeApiService -> Sync/normalization services -> RedisCacheService -> public REST API -> React Stream page`.

YouTube là nguồn dữ liệu chuẩn. Redis giữ snapshot tạm thời và trạng thái đồng bộ; MongoDB vẫn giữ nguyên vai trò hiện tại cho tài khoản, nội dung CMS, sản phẩm và đơn hàng. Frontend không giữ API key, không gọi YouTube trực tiếp và không dùng fixtures khi endpoint lỗi.

`RedisCacheService` là adapter duy nhất cho đọc/ghi JSON, TTL, health và distributed lock. Các service nghiệp vụ nhận interface/cache adapter thay vì phụ thuộc cấu hình Redis. Nếu Redis gián đoạn, tiến trình có thể phục vụ snapshot gần nhất đã đọc được trong bộ nhớ; khi chưa có snapshot thì API báo lỗi có thể thử lại và không tạo dữ liệu giả.

## 3. YouTube API và phân loại nội dung

- `channels.list` lấy tên, mô tả, ảnh đại diện/banner, uploads playlist ID, tổng lượt xem, tổng video và subscriber count do API công khai trả về.
- `playlistItems.list` đọc uploads playlist để phát hiện video mới và xây dựng mục lục video công khai theo trang. `videos.list` batch tối đa 50 ID/lần để lấy thời lượng, thumbnails, lượt xem/like/comment và `liveStreamingDetails`.
- `playlists.list` lấy danh sách playlist công khai của channel.
- `search.list` với `eventType=live` và `eventType=upcoming` tìm livestream đang phát và lịch công khai. Past livestream được nhận diện từ `liveStreamingDetails.actualStartTime` và `actualEndTime` trên các video trong uploads playlist, không phải vì mọi video cũ đều là livestream.
- YouTube API không cung cấp cờ Shorts tổng quát. Chỉ gắn loại `short` khi tiêu đề hoặc mô tả có hashtag `#shorts`/`#short`; không dùng ngưỡng thời lượng làm phân loại. Các video không đủ tín hiệu vẫn nằm ở danh sách video thường.
- Chỉ có thể đồng bộ nội dung công khai, có thể truy cập bằng API key. Nội dung private, unlisted, bị xoá/ẩn hoặc không có bản ghi phát lại không được hứa hẹn hiển thị.
- `subscriberCount` trên API bị làm tròn xuống 3 chữ số có nghĩa khi trên 1.000; giao diện phải trình bày đúng số API trả về và không tuyên bố đây là số chính xác tuyệt đối. Số chính xác trong YouTube Studio cần quyền chủ kênh và không có trong public Data API.

## 4. Redis cache, keys và TTL ban đầu

Mỗi value là envelope có `data`, `fetchedAt` và `freshUntil`. Value được giữ lâu hơn thời hạn fresh để trả cache cũ khi upstream lỗi; TTL mặc định stale tối đa 14 ngày. Sync chỉ thay snapshot sau khi request upstream thành công, tránh xoá dữ liệu tốt khi lỗi.

| Redis key | Nội dung | Fresh TTL |
|---|---|---:|
| `youtube:channel` | Hồ sơ và thống kê kênh | 60 phút |
| `youtube:videos:catalog` | Mục lục video công khai đã đồng bộ | 15 phút; phần stats được luân phiên cập nhật |
| `youtube:shorts` | Shorts có hashtag xác nhận | 15 phút |
| `youtube:playlists` | Playlist công khai | 6 giờ |
| `youtube:livestreams:live` | Livestream đang diễn ra và viewer count nếu API cung cấp | 1 phút |
| `youtube:livestreams:upcoming` | Livestream được lên lịch công khai | 60 phút |
| `youtube:livestreams:past` | Bản ghi livestream hoàn tất | 60 phút |
| `youtube:sync:status` | Lần chạy, kết quả, thời lượng, item count, lỗi an toàn | 1 ngày |
| `youtube:lock:<job>` | Token khóa kèm expiry để tránh chạy trùng | Theo job, tối đa 15 phút |

TTLs, khoảng chạy và thời hạn stale được cấu hình qua biến môi trường. Cache có thể thay thế bằng adapter khác mà không đổi quy tắc ánh xạ YouTube.

## 5. Đồng bộ và khóa

- Khi Nest khởi động, scheduler kích hoạt initial sync nền, không chặn API bootstrap. Request công khai chỉ đọc Redis snapshot.
- Đồng bộ channel mỗi giờ; uploads và thống kê video theo batch mỗi 15 phút; playlist mỗi 6 giờ; live discovery mỗi 30 phút; upcoming discovery mỗi giờ; trạng thái video live đã biết mỗi phút.
- Scheduler chặn cấu hình thấp hơn: channel 15 phút, uploads 5 phút, playlist 1 giờ, live 30 phút, upcoming 1 giờ, live status 1 phút. Việc này giữ chu kỳ tìm live/upcoming ở mức 48/24 lượt `search.list` mỗi ngày theo mặc định.
- Lịch dùng distributed lock `SET key token NX PX ttl`; khi giải phóng, Lua script chỉ xoá lock nếu token vẫn thuộc job. Expiry xử lý process crash; mỗi loại job có key riêng.
- Video uploads được đồng bộ gia tăng bằng uploads playlist, không chạy lại full historical search. Mỗi lượt backfill luôn đọc trang mới nhất rồi tiếp tục cursor lịch sử; initial/backfill đi tối đa 20 trang theo cấu hình (mặc định 3), stats video được cập nhật theo batch xoay vòng để không gọi `videos.list` cho toàn bộ lịch sử mỗi chu kỳ.
- Cache stale được trả kèm `meta.stale` và `fetchedAt`; sync trạng thái không trả API key, endpoint nội bộ hay thông tin kết nối.

## 6. Quota ước tính và giới hạn

Theo quota mặc định được tài liệu YouTube công bố: `search.list` có bucket 100 request/ngày; các read endpoint chính như `channels.list`, `playlistItems.list`, `videos.list`, `playlists.list` thường tốn 1 unit/request trong bucket 10.000 unit/ngày. Với lịch trên, dự kiến 48 lần tìm live + 24 lần tìm upcoming mỗi ngày, còn tối đa 28 lượt search cho kiểm tra thủ công/biến động; các endpoint còn lại dùng request đọc 1 unit và batch đến 50 video ID. Đồng bộ stats theo batch, discovery theo playlist và không dùng search để phân trang lịch sử.

Ước tính trên chưa tính số trang backfill ban đầu, nhiều instance/triển khai trùng cấu hình, các lần retry ngoài quota và thay đổi hạn mức của Google. Quota status/error sẽ ghi rõ trong sync status và không retry liên tục khi bị quota-exceeded. Cần theo dõi Google Cloud Console sau khi có API key thật.

## 7. API backend và hành vi giao diện

- `GET /api/v1/stream?tab=home|videos|shorts|live|playlists` trả dữ liệu tương ứng đã cache, channel statistics, thời gian cập nhật, trạng thái stale và cursor tiếp trang.
- `GET /api/v1/stream/channel` trả hồ sơ kênh + thống kê.
- `GET /api/v1/stream/sync/status` trả trạng thái đồng bộ an toàn.
- Tab Live hiển thị riêng LIVE NOW, UPCOMING và PAST STREAMS; Home hiển thị nội dung gần nhất và các nhóm nổi bật. Video/Short/playlist đều liên kết đến URL YouTube gốc bằng tab mới với `noopener noreferrer`.
- Giao diện giữ theme và VI/EN hiện tại; thêm loading, empty, retry, stale notice, số lượt xem, ngày đăng, thời lượng, viewer count nếu có, channel views/video count và nút subscribe.
- Khi không có API key/Redis snapshot, UI hiển thị trạng thái lỗi và nút thử lại, không fallback sang `mockStream.ts`.

## 8. Triển khai

Thêm `ioredis` và cấu hình `REDIS_URL` hoặc `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_DB`; giữ `YOUTUBE_API_KEY` chỉ trong backend và mặc định `YOUTUBE_CHANNEL_ID=UCgbWEAdzyJvdTRHYscubh2g`. Cập nhật `.env.example`, setup guide và tài liệu cache. Production cần Redis reachable từ API, API key giới hạn theo YouTube Data API v3 và network/IP phù hợp, theo dõi quota, backup/config riêng cho Redis và đồng bộ clock.

## 9. Xác minh

Backend unit tests mock HTTP, Redis và thời gian; kiểm tra mapping API, Shorts confidence, public broadcast status, stale fallback, lỗi quota, lock token và endpoint DTO. Chạy frontend/backend typecheck, production builds, backend unit suite; chạy e2e nếu Mongo replica-set test harness khả dụng. Không chạy real YouTube calls nếu chưa cấu hình credential, và không in giá trị secret ra log.

## 10. Mốc commit

1. `docs(youtube): define YouTube and Redis architecture`
2. `feat(cache): integrate Redis caching infrastructure`
3. `feat(youtube): implement YouTube Data API integration`
4. `feat(youtube): implement Redis synchronization and caching`
5. `feat(youtube): expose cached YouTube content APIs`
6. `feat(stream): integrate dynamic YouTube channel content`
7. `test(stream): validate and finalize YouTube integration`

