# Chiến lược index MongoDB

Index được chọn theo đường truy cập thực tế của dashboard, xác thực, catalog và đơn. Không index mọi field vì mỗi index làm tăng chi phí ghi và dung lượng. Chỉ giữ pattern truy vấn đã được xác minh qua metric production.

| Collection | Index | Loại | Truy vấn/ràng buộc | Chi phí/ghi chú |
|---|---|---|---|---|
| users | `{ email: 1 }` | unique | Chuẩn hóa và ngăn trùng tài khoản password/Google theo email chính. | Bắt buộc. Liên kết tài khoản Google vẫn phải dùng subject đã xác minh. |
| users | `{ googleSubject: 1 }` | unique sparse | Tra cứu callback OIDC. | Sparse cho phép user chỉ có email; không index Google token. |
| sessions | `{ refreshTokenHash: 1 }` | unique | Tra cứu khi luân chuyển/kiểm tra phát lại refresh token. | Hash có cardinality cao. |
| sessions | `{ expiresAt: 1 }` | TTL at 0 seconds | Dọn session hết hạn. | Ứng dụng vẫn kiểm tra expiry; xóa TTL chạy bất đồng bộ. |
| sessions | `{ userId: 1, revokedAt: 1 }` | compound | Liệt kê/thu hồi session đang hoạt động của user. | Giữ index nếu triển khai logout-all/quản lý session. |
| site_contents | `{ key: 1 }` | unique | Đọc/cập nhật singleton default. | Bắt buộc, một tài liệu. |
| news | `{ publishState: 1, date: -1, _id: -1 }` | compound | Danh sách tin đã xuất bản và danh sách admin theo ngày. | Admin có thể cần filter riêng; collection nhỏ. |
| achievements | `{ publishState: 1, date: -1, _id: -1 }` | compound | Thứ tự thành tựu công khai. | Hỗ trợ sort mà không quét toàn bộ bản ghi. |
| events | `{ publishState: 1, date: -1, _id: -1 }` | compound | Lưu trữ sự kiện công khai theo ngày. | Tách eventStatus/category khỏi publishState. |
| products | `{ status: 1, category: 1, createdAt: -1, _id: -1 }` | compound | Danh mục/phân trang catalog và danh sách admin. | Chỉ thêm index status riêng nếu metric cho thấy cần. |
| products | `{ sku: 1 }` | unique sparse | Tra cứu SKU admin; field có thể chưa có cho đến khi được gán. | Migration tùy chọn cho đến khi Mika cung cấp SKU. |
| products | `{ name.vi: "text", name.en: "text", description.vi: "text", description.en: "text" }` | text, proposed | Tìm catalog đơn giản nếu bật. | Mỗi collection chỉ có một text index và index làm tăng chi phí ghi. Source chưa có UI tìm sản phẩm; có thể hoãn đến khi được duyệt. |
| orders | `{ orderNumber: 1 }` | unique | Tra cứu chi tiết đơn cho khách/admin. | Mã hiển thị không phải bí mật. |
| orders | `{ idempotencyScope: 1, idempotencyKey: 1 }` | unique | Chống phát lại ở checkout. | Scope là member ID hoặc guest session đã hash, không lưu raw token. |
| orders | `{ userId: 1, createdAt: -1, _id: -1 }` | compound | Lịch sử đơn của khách hàng. | Đơn khách vãng lai không có userId. |
| orders | `{ fulfillmentStatus: 1, createdAt: -1, _id: -1 }` | compound | Lọc/tổng quan đơn của admin. | Chỉ gộp với payment sau khi đo được pattern truy vấn. |
| orders | `{ customer.email: 1, createdAt: -1 }` | compound | Tóm tắt mua hàng/tìm hỗ trợ của khách ở admin. | Index PII, chỉ admin được truy cập. Không dùng để xác thực quyền khách. |
| payments | `{ orderId: 1 }` | unique | Một payment cho mỗi đơn và join khi xem chi tiết đơn. | Bắt buộc. |
| payments | `{ status: 1, createdAt: -1 }` | compound | Hàng đợi admin xác minh đang chờ. | Bắt buộc cho luồng kiểm tra thủ công. |
| payments | `{ transferMemo: 1 }` | unique | Đối chiếu sao kê ngân hàng thủ công. | Sinh mã tham chiếu cần xử lý va chạm và thử lại. |
| notification_logs | `{ eventKey: 1 }` | unique | Tạo outbox idempotent. | Bắt buộc. |
| notification_logs | `{ status: 1, nextAttemptAt: 1 }` | compound | Worker lấy việc/thử lại. | Polling có giới hạn; ban đầu không cần dịch vụ queue riêng. |
| stream_cache | `{ key: 1 }` | unique | Upsert bản ghi cache. | Key theo channel/filter/page token. |
| stream_cache | `{ expiresAt: 1 }` | TTL at 0 seconds | Dọn item cache cũ có thể thay thế. | Thời điểm TTL chỉ tương đối; service vẫn kiểm tra fetchedAt. |
| audit_logs | `{ targetType: 1, targetId: 1, createdAt: -1 }` | compound | Lịch sử đơn/sản phẩm do admin thao tác. | Nhiều thao tác append; giới hạn chi tiết lưu. |
| audit_logs | `{ actorId: 1, createdAt: -1 }` | compound | Audit thao tác theo Mika. | Cần quyết định chính sách lưu giữ/lưu trữ. |

## Quyết định về tìm kiếm

Cửa hàng hiện chỉ lọc theo danh mục, chưa có điều khiển tìm sản phẩm. Không thêm Elasticsearch. Chỉ tạo text index MongoDB nếu xác nhận cần tìm sản phẩm. Với YouTube, dùng chức năng tìm kiếm/khám phá playlist của provider và cache có giới hạn; chưa tạo text index Mongo cho đến khi cache video đủ lớn hoặc có bằng chứng truy vấn. Atlas Search trong tương lai là quyết định về nền tảng quản lý, không phải phụ thuộc MVP.
