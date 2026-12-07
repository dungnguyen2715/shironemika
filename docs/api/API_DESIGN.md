# Thiết kế REST API

Đường dẫn gốc: /api/v1. JSON qua HTTPS. Phản hồi dùng DTO an toàn, không trả tài liệu MongoDB thô. Thao tác ghi dùng DTO được mô tả và validation toàn cục. Phiên trình duyệt dùng cookie HttpOnly an toàn; route ghi từ trình duyệt phải kiểm tra Origin được phép và áp dụng chính sách CSRF/origin trong SECURITY_DESIGN.md.

## Danh sách endpoint

| Method | Path | Quyền truy cập | Mục đích |
|---|---|---|---|
| GET | `/health/live` | Công khai | Báo tiến trình còn hoạt động. |
| GET | `/health/ready` | Công khai/nội bộ | Báo API/MongoDB và trạng thái Redis cache. |
| GET | `/docs` | Theo cấu hình triển khai | Swagger/OpenAPI; giới hạn hoặc tắt tài liệu vận hành nhạy cảm nếu cần. |
| GET | `/auth/google` | Công khai | Bắt đầu đăng nhập Google Authorization Code. |
| GET | `/auth/google/callback` | Công khai + kiểm tra state | Đổi và xác minh OAuth response; đặt cookie và chuyển hướng. |
| POST | `/auth/register` | Công khai, giới hạn tốc độ | Đăng ký customer email/mật khẩu tùy chọn. |
| POST | `/auth/login` | Công khai, giới hạn tốc độ | Đăng nhập email/mật khẩu. |
| POST | `/auth/refresh` | Refresh cookie | Luân chuyển refresh token và access cookie. |
| POST | `/auth/logout` | Đã xác thực | Thu hồi phiên và xóa cookie. |
| GET | `/auth/me` | Khách hàng/admin | Hồ sơ an toàn của người đã đăng nhập. |
| GET | `/content/site` | Công khai | Đọc tài liệu nội dung site singleton hiện tại. |
| GET | `/content/news` | Công khai | Danh sách tin đã xuất bản. |
| GET | `/content/news/:id` | Công khai | Một tin đã xuất bản. |
| GET | `/content/achievements` | Công khai | Danh sách thành tựu đã xuất bản. |
| GET | `/content/events` | Công khai | Danh sách sự kiện đã xuất bản. |
| GET | `/content/events/:id` | Công khai | Chi tiết sự kiện đã xuất bản. |
| GET | `/stream` | Công khai | Chỉ đọc Redis snapshots của kênh, video, Shorts, live/upcoming/past live và playlist; lọc loại/danh mục/tiêu đề. |
| GET | `/stream/channel` | Công khai | Hồ sơ và thống kê kênh từ Redis snapshot. |
| GET | `/stream/sync/status` | Công khai | Tình trạng từng job đồng bộ; chỉ error code an toàn, không có secret. |
| GET | `/products` | Công khai | Catalog đang hoạt động, có danh mục/tìm kiếm/sắp xếp/phân trang. |
| GET | `/products/:id` | Công khai | Chi tiết sản phẩm đang hoạt động. |
| POST | `/orders/checkout` | Khách vãng lai/khách hàng | Tính lại giá, giữ tồn, tạo đơn/hướng dẫn thanh toán idempotent. |
| GET | `/orders/:id` | Chủ đơn/admin hoặc cookie guest đúng phạm vi | Đọc tóm tắt đơn/thanh toán an toàn theo quyền sở hữu hoặc cookie guest. |
| POST | `/orders/:id/payment-submissions` | Chủ đơn hoặc cookie guest đúng phạm vi | Ghi nhận khách báo đã chuyển tiền; không tự đánh dấu paid. |
| GET | `/me/orders` | Khách hàng | Lịch sử đơn của chính khách hàng, có phân trang. |
| GET | `/admin/overview` | Admin | Số liệu dashboard, tạm tính đơn đã paid và tồn thấp. |
| GET/POST | `/admin/products` | Admin | Liệt kê/tạo sản phẩm. |
| PATCH/DELETE | /admin/products/:id | Admin | Cập nhật/lưu trữ sản phẩm. |
| POST | `/admin/products/:id/inventory-adjustments` | Admin | Điều chỉnh tồn nguyên tử kèm lý do và audit. |
| GET/PUT | `/admin/content/site` | Admin | Đọc/cập nhật hồ sơ site singleton. |
| POST/PATCH/DELETE | `/admin/content/news[/:id]` | Admin | Tạo/cập nhật/lưu trữ tin. |
| POST/PATCH/DELETE | `/admin/content/achievements[/:id]` | Admin | Tạo/cập nhật/lưu trữ thành tựu. |
| POST/PATCH/DELETE | `/admin/content/events[/:id]` | Admin | Tạo/cập nhật/lưu trữ sự kiện. |
| GET | `/admin/orders` | Admin | Đơn đã lọc/phân trang và trạng thái thanh toán. |
| GET | `/admin/orders/:id` | Admin | Chi tiết vận hành đầy đủ của đơn/thanh toán. |
| PATCH | `/admin/orders/:id/status` | Admin | Chuyển trạng thái xử lý đã kiểm tra, kèm lý do. |
| POST | `/admin/orders/:id/payment-verification` | Admin | Lệnh xác minh thủ công; bắt buộc số tiền/mã tham chiếu. |
| GET | `/admin/customers` | Admin | Danh sách/tóm tắt thành viên và khách, có phân trang. |
| GET | `/admin/customers/:id` | Admin | Chi tiết khách hàng và lịch sử mua. |
| GET | `/admin/notifications` | Admin | Thao tác thông báo lỗi/đang chờ. |
| POST | `/admin/notifications/:id/retry` | Admin | Thử gửi lại một thông báo lỗi. |

Đường dẫn có ngoặc vuông biểu thị đoạn route parameter tùy chọn trong danh sách, không phải dấu ngoặc theo nghĩa đen. Không có endpoint /cart, /discounts, /categories, /uploads, /videos/admin hoặc /payments/gateway vì prototype chưa có hoặc đã loại trừ các tính năng đó.

## Quy ước truy vấn

- Danh sách: page=1, limit=20 (tối đa 100), order=asc|desc; sản phẩm nhận sort=createdAt|price|name.vi|name.en và từ chối field sắp xếp không hợp lệ.
- Sản phẩm: category=albums|standee|prints|keychains, q=<văn bản có giới hạn>, inStock=true|false.
- Stream: tab=home|videos|shorts|live|playlists, category=..., q=..., limit=1..50, pageToken=<opaque Redis-snapshot cursor>. API request chỉ đọc Redis, không gọi YouTube.
- Đơn admin: fulfillmentStatus, paymentStatus, q để tìm chính xác mã đơn/khách, page/limit.
- Phản hồi danh sách: { data: [...], meta: { page, limit, total, pages } }; Stream có `fetchedAt` và `stale` trong `meta`.
- View đơn/thanh toán của khách không trả ghi chú nhân viên, database actor ID hoặc mã giao dịch ngân hàng. Chi tiết đơn cho admin có bằng chứng cần để đối soát.

## Mã trạng thái HTTP

200: đọc, cập nhật, lưu trữ và đăng xuất; 201: thao tác POST tạo dữ liệu/lệnh; 400: DTO/query sai; 401: thiếu đăng nhập/đăng nhập không hợp lệ; 403: đã xác thực nhưng không được phép; 404: tài nguyên không có hoặc không thể truy cập (không tiết lộ đơn của người khác); 409: xung đột tồn/idempotency/trạng thái; 429: vượt giới hạn; 503: provider/cấu hình bắt buộc chưa sẵn sàng; 500: lỗi nội bộ bất ngờ kèm request ID. Endpoint hiện trả JSON; chưa endpoint nào dùng 204.

Swagger bật trong development và có thể tắt bằng SWAGGER_ENABLED=false; production mặc định tắt trừ khi bật rõ ràng.

## Yêu cầu OpenAPI

Swagger mô tả schema DTO, ví dụ, bảo mật cookie auth, quyền admin/customer, phân trang, endpoint, lỗi validation và conflict. Không nhúng secret hoặc thông tin ngân hàng thật vào ví dụ.
