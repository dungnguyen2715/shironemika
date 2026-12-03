# Luồng dữ liệu và sơ đồ hệ thống

Xem SYSTEM_DESIGN.md để biết ranh giới hệ thống và MODULE_DESIGN.md để biết trách nhiệm từng module.

## Trình tự xác thực

```mermaid
sequenceDiagram
  participant B as Trình duyệt
  participant A as NestJS Auth
  participant G as Google OIDC
  participant M as MongoDB
  B->>A: GET /auth/google
  A->>A: Tạo state và nonce; cookie HttpOnly thời hạn ngắn
  A-->>B: 302 URL xác thực Google
  B->>G: Xác thực và đồng ý
  G-->>A: Callback kèm code và state
  A->>A: So sánh state; đổi code; kiểm tra issuer/audience/signature/nonce của ID token
  A->>M: Upsert theo Google subject; role chỉ lấy từ cấu hình server
  A->>M: Lưu phiên refresh dạng hash
  A-->>B: Cookie truy cập/refresh an toàn; chuyển hướng về frontend
```

## Trình tự checkout

```mermaid
sequenceDiagram
  participant B as Checkout React
  participant O as Orders service
  participant P as Product/payment models
  participant M as MongoDB
  participant N as Notification outbox
  B->>O: POST /orders/checkout + ID/số lượng + địa chỉ + idempotency key
  O->>O: Kiểm tra DTO/liên hệ; bỏ qua tổng tiền từ client
  O->>M: Bắt đầu transaction
  O->>P: Đọc giá và tồn sản phẩm đang bán
  O->>O: Tính bản chụp, giảm giá và tạm tính
  O->>M: Trừ tồn có điều kiện; lỗi nếu tồn không đủ
  O->>M: Tạo đơn, trạng thái/hướng dẫn thanh toán và notification outbox
  O->>M: Commit transaction
  O-->>B: Đơn, guest capability nếu có, hướng dẫn QR và trạng thái
  N-->>M: Gửi email bất đồng bộ; ghi trạng thái thành công/thất bại
```

## Trình tự xác minh thanh toán

```mermaid
sequenceDiagram
  participant B as Khách/khách hàng
  participant A as API
  participant M as Mika/admin
  participant DB as MongoDB
  B->>A: POST báo đã chuyển tiền cho đơn của mình
  A->>A: Xác minh user sở hữu hoặc guest capability đúng phạm vi
  A->>DB: Ghi nhận lời báo; payment = pending_verification
  M->>A: PATCH admin xác minh thanh toán kèm số tiền/mã tham chiếu
  A->>A: Bắt buộc admin; so số tiền thực nhận/dự kiến; kiểm tra chuyển trạng thái
  alt Amount and reference match
    A->>DB: Ghi người/thời điểm/mã tham chiếu; payment = paid; thêm audit event
  else Mismatch
    A->>DB: Ghi chú sai lệch; giữ pending_verification
  end
  A-->>M: DTO cập nhật an toàn và lịch sử audit
```

## Luồng nội dung công khai / admin quản lý

```mermaid
flowchart LR
  V[Trình duyệt công khai]
  C --> D[(MongoDB content docs)]
  A[Trình duyệt Mika]
  G --> S[Content/Product service]
  S -->|validate localized fields / business rules| D
  D --> S -->|phản hồi an toàn| A
```

## Vòng đời đơn hàng

Xử lý đơn và thanh toán là hai trạng thái độc lập. Vòng đời xử lý đề xuất: pending_payment -> pending -> confirmed -> packing -> shipped -> completed, admin có thể hủy với audit trong trạng thái cho phép. Thanh toán: unpaid -> pending_verification -> paid, hoặc vẫn chờ nếu có sai lệch. Website không có trạng thái hoàn tiền vì đổi/trả xử lý ngoài hệ thống. pending_payment là trạng thái đề xuất trước khi giữ hàng; thời hạn chưa được quyết định.
