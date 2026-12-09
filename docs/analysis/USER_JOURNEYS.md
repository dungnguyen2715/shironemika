# Hành trình người dùng và quy trình nghiệp vụ

Các hành vi đã xác nhận dưới đây dựa trên frontend/src/ và PROJECT_BRIEF.md. Xử lý backend minh họa là đề xuất để quy trình an toàn hơn. Chính sách vận hành chưa rõ được ghi trong BUSINESS_RULES.md.

## Duyệt sản phẩm và checkout

```mermaid
flowchart TD
  G[Guest or customer] --> C[Browse catalog]
  C --> D[Open product detail]
  D --> V{Stock available?}
  V -- no --> O[Show out of stock]
  V -- yes --> Q[Select quantity]
  Q --> A[Add to local cart]
  A --> F[Enter contact and address]
  F --> X{Server validates items, price, stock and fields?}
  X -- no --> E[Return field or stock error]
  X -- yes --> T[Create order and atomically reserve stock]
  T --> R[Return amount, unique reference and configured QR instructions]
  R --> P[Customer transfers outside the site]
  P --> S[Customer reports transfer submitted]
  S --> M[Payment remains pending manual verification]
  M --> Z[Mika verifies bank record and advances order]
```

**Kích hoạt/đầu vào:** khách gửi product ID/số lượng, tên, điện thoại, email, tỉnh, phường và địa chỉ. Giỏ hiện tại vẫn nằm trong trình duyệt. **Quy tắc:** backend đọc lại sản phẩm đang bán, giá áp dụng và tồn; bỏ qua giá/tạm tính do client gửi; chưa tính phí giao hàng; mỗi lần checkout có một idempotency key. **Ghi dữ liệu:** bản chụp đơn, trạng thái hướng dẫn thanh toán và giữ tồn trong một Mongo transaction. **Lỗi:** liên hệ sai định dạng, sản phẩm ngừng bán, thiếu tồn, yêu cầu trùng/phát lại, lỗi transaction hoặc thiếu cấu hình thanh toán. Trường hợp cuối phải dừng trước khi hiển thị QR giả.

## Truy cập đơn khách vãng lai và tài khoản khách hàng

```mermaid
sequenceDiagram
  participant C as Customer browser
  participant A as NestJS API
  participant G as Google OIDC
  participant M as MongoDB
  C->>A: GET /auth/google (begin OAuth)
  A->>A: Create state/nonce; set short-lived secure cookie
  A-->>C: Redirect to Google
  C->>G: Consent and authenticate
  G-->>A: Callback with code and state
  A->>A: Verify state, exchange code, validate Google ID token
  A->>M: Find/link user by verified identity; assign configured admin only
  A->>M: Create/rotate hashed refresh session
  A-->>C: Set HttpOnly session cookies; redirect to account
```

Đăng nhập Google được đề xuất dựa trên nút ở trang Account thật. Đăng nhập mock cố định của prototype không chứng minh đã có OAuth. Đăng nhập email/mật khẩu hiện chỉ là UI; có thể triển khai thành luồng tài khoản thật. Cách nhận đơn khách vãng lai vẫn **Chưa rõ**; không tự gắn đơn theo email. Cần xác minh email hoặc chính sách claim một lần rõ ràng.

## Admin quản lý nội dung/sản phẩm

```mermaid
flowchart TD
  A[Admin signs in] --> G[Guard authenticates and checks admin role]
  G --> R{Valid admin?}
  R -- no --> D[401 or 403; no write]
  R -- yes --> I[Submit validated admin DTO]
  I --> B[Service enforces business rule and records actor]
  B --> DB[(MongoDB content/product document)]
  DB --> O[Return safe response DTO]
```

Thay đổi sản phẩm của admin gồm danh mục, tên/mô tả đa ngôn ngữ, giá, giá giảm thấp hơn tùy chọn, tồn, URL media và trạng thái hoạt động/lưu trữ. Thao tác nội dung gồm trang chủ/Giới thiệu, tin tức, thành tựu và sự kiện. Lưu trữ sản phẩm giữ nguyên bản chụp trong đơn cũ. Source không có và không yêu cầu tải media lên.

## Xác minh thanh toán và vòng đời đơn hàng

```mermaid
stateDiagram-v2
  [*] --> pending_payment: checkout order + stock reservation
  pending_payment --> pending_verification: customer reports transfer
  pending_verification --> confirmed: Mika verifies amount/reference
  confirmed --> packing: Mika begins packing
  packing --> shipped: Mika dispatches
  shipped --> completed: delivery finished
  pending_payment --> cancelled: unpaid for 15 minutes / admin cancels
  pending_verification --> cancelled: admin cancels with reason
```

Thanh toán có vòng đời riêng: unpaid -> pending_verification -> paid; chỉ Mika đặt paid sau khi ghi số tiền dự kiến/nhận được, người xác minh, thời điểm và mã giao dịch/ghi chú bằng chứng. Đơn unpaid tự hủy sau 15 phút và hoàn tồn kho; thao tác thêm vào giỏ không khởi chạy thời hạn. Sai lệch vẫn chờ xác minh để xử lý thủ công. Xử lý đơn đi theo pending -> confirmed -> packing -> shipped -> completed; hủy đơn quản trị và hủy tự động đều được lưu trong lịch sử đơn. Các nhãn kết hợp phía trên thể hiện hai dòng trạng thái riêng, không phải một trường duy nhất. Website không xử lý hoàn tiền/đổi trả.

## Thông báo email

Yêu cầu đã xác nhận: sau khi đặt hàng, gửi email cho Mika gồm đơn hàng, liên hệ khách, bản chụp sản phẩm, tạm tính và trạng thái thanh toán; không cần email cho khách. Đề xuất: lưu bản ghi outbox/thông báo cùng đơn rồi gửi bất đồng bộ; đánh dấu gửi thành công/thất bại và hỗ trợ thử lại an toàn. SMTP/nhà cung cấp/người gửi chưa rõ. Không đưa thông tin ngân hàng, mật khẩu, token hoặc dữ liệu cá nhân không cần thiết vào email.
