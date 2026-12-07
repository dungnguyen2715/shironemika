# Thiết kế module NestJS

| Module | Trách nhiệm | Controllers / services | Collections | Phụ thuộc |
|---|---|---|---|---|
| App / Config | Cấu hình, database, pipe/filter/guard toàn cục, health, Swagger | HealthController | không có | Config, Mongoose, Common |
| Common | Auth decorator, guard, phong bì lỗi, logging/interceptor, DTO helper dùng chung | provider dùng xuyên module | không có | Config |
| Auth | Google OIDC, email/mật khẩu, phiên truy cập/refresh, đăng xuất, user hiện tại | AuthController, AuthService, SessionService | users, sessions | Users, JWT, Google Auth Library |
| Users | Hồ sơ khách hàng, danh bạ an toàn cho khách/admin và identity khởi tạo theo cấu hình | UsersController, UsersService | users, orders | Auth, Orders (service đọc) |
| Content | Site singleton công khai, tin tức, thành tựu, sự kiện; chỉnh sửa nội dung được bảo vệ | ContentController, ContentService | site_contents, news, achievements, events | Auth guard |
| Stream | YouTube Data API, đồng bộ nền, Redis snapshots, stale fallback và status | StreamController, StreamService, YouTubeSyncService, YouTubeSchedulerService, RedisCacheService | Redis keys `youtube:*`; không dùng MongoDB | Config; không phụ thuộc admin |
| Products | Danh sách/chi tiết công khai và CRUD/lưu trữ/điều chỉnh tồn của admin | ProductsController, ProductsService | products | Auth / Admin guard |
| Orders | Kiểm tra checkout, idempotency, bản chụp, transaction tồn kho, đọc đơn của chủ/khách/admin và vòng đời | OrdersController, OrdersService | orders, products, payments, notification_logs | Products, Payments, Notifications |
| Payments | Tạo hướng dẫn thanh toán; khách tự báo đã chuyển; admin xác minh thủ công | PaymentsController, PaymentsService | payments, orders | Auth, Config |
| Notifications | Outbox email đơn, gửi qua provider, ghi nhận lỗi/thử lại | NotificationsService, worker/processor | notification_logs | Config, SMTP adapter |
| Admin | Ranh giới ghép route/phân quyền cho dashboard của Mika | Không cần controller domain riêng nếu controller tính năng phù hợp hơn | không có | Users, Content, Products, Orders, Payments |

## Các module chủ ý không tạo

- Không có module/collection Cart: giỏ prototype nằm cục bộ, chỉ checkout cần server kiểm tra.
- Không có module Category: bốn danh mục cố định theo bản mô tả.
- Không có collection Inventory: một bộ đếm tồn thuộc về sản phẩm; cập nhật $inc trong transaction và adjustment log ngăn tồn âm.
- Không có module Discounts: chỉ có giá giảm ở cấp sản phẩm; chưa có quy tắc voucher/khuyến mãi.
- Không có Uploads/MediaAssets: không có thao tác tải lên hay dịch vụ lưu trữ; CMS nhận URL/đường dẫn tài nguyên tĩnh.
- Chưa có module cổng thanh toán hay webhook ngân hàng: theo bản mô tả chưa chọn/cho phép tích hợp nào.

## Hướng phụ thuộc

HTTP controller phụ thuộc application service. Domain service có thể dùng model provider và phương thức hẹp được export. Products không import Orders. Orders sở hữu transaction checkout, cập nhật tồn Product bằng model trong transaction, đồng thời tạo Payment và notification record. Notifications gửi sau khi commit. Auth quản lý danh tính; Content và Products không phụ thuộc chi tiết nội bộ OAuth.
