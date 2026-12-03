# Quan hệ cơ sở dữ liệu

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : sở_hữu
  USERS ||--o{ ORDERS : đặt
  USERS ||--o{ CONTENT_RECORDS : tạo
  USERS ||--o{ AUDIT_LOGS : thực_hiện
  PRODUCTS ||--o{ ORDERS : được_tham_chiếu_trong_snapshot
  ORDERS ||--|| PAYMENTS : có_một
  ORDERS ||--o{ NOTIFICATION_LOGS : phát_sinh
  PRODUCTS ||--o{ AUDIT_LOGS : đổi_tồn
  ORDERS ||--o{ AUDIT_LOGS : đổi_vòng_đời
  SITE_CONTENTS ||--|| SITE_CONTENTS : singleton
```

Sơ đồ kiểu ER phía trên chỉ thể hiện các tham chiếu. Snapshot nhúng được mô tả riêng:

```mermaid
flowchart LR
  U[(users)] -->|Tham chiếu ObjectId, tùy chọn với khách| O[(orders)]
  P[(products)] -->|Tham chiếu productId để truy xuất| O
  O -->|nhúng snapshot bất biến người mua + địa chỉ + dòng hàng + statusHistory| O
  O -->|ObjectId, duy nhất một-một| PAY[(payments)]
  O -->|tham chiếu ObjectId, sự kiện outbox| N[(notification_logs)]
  O -->|tham chiếu ObjectId, đối tượng audit| A[(audit_logs)]
  P -->|ID nguồn được cache, không tham chiếu quyền sở hữu| S[(stream_cache)]
```

SITE_CONTENTS có key cố định duy nhất là default; mũi tên quay lại biểu thị singleton, không phải quan hệ user đệ quy. CONTENT_RECORDS ở sơ đồ đầu là cách gọi chung cho news, events và achievements; mỗi loại lưu createdBy/updatedBy dạng ObjectId reference.

## Trường nhúng và tham chiếu

| Quan hệ | Cách lưu | Lý do |
|---|---|---|
| User → sessions | Tham chiếu | Session hết hạn/thu hồi độc lập và cần vô hiệu hóa theo user. |
| User → orders | Tham chiếu tùy chọn | Truy vấn lịch sử thành viên; đơn khách không có user. Thông tin người mua được snapshot riêng trong order. |
| Product → order line | Tham chiếu Product ObjectId và snapshot nhúng | Tham chiếu hỗ trợ admin tra cứu; snapshot giữ tên/SKU/giá/giảm giá lịch sử kể cả khi sản phẩm bị sửa/lưu trữ. Không hydrate giá lịch sử từ Product. |
| Order → payment | Collection payment riêng, quan hệ một-một | Payment có status, truy vấn, actor/lịch sử xác minh và thời gian lưu nghiệp vụ riêng. orderId duy nhất đảm bảo cardinality MVP. |
| Order → status history | Event nhúng, chỉ thêm và có giới hạn | Thường đọc cùng order; một cửa hàng nhỏ có ít sự kiện lịch sử. |
| Payment → verification history | Event nhúng, có giới hạn | Đọc cùng payment; quy trình xác minh thủ công lưu lượng thấp chưa cần collection transaction riêng. |
| CMS item → chuỗi đa ngôn ngữ/ảnh | Giá trị/URL nhúng | Form và trang công khai dùng nội dung đồng bộ; không cần lưu binary trong DB. |
| Product → category | Chuỗi enum | Chỉ có bốn danh mục cố định, không có CRUD danh mục. |
| Notification → order | Tham chiếu | Tránh nhân đôi dữ liệu đơn nhạy cảm; renderer đọc snapshot bất biến. |
| Stream cache → YouTube | Trường ID nguồn ngoài | Cache có thể xóa; YouTube vẫn là nguồn dữ liệu chuẩn. |
