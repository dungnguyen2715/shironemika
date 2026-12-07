# Xử lý lỗi API

## Phong bì lỗi

Mọi lỗi đều dùng cấu trúc sau:

    {
      "error": {
        "code": "INSUFFICIENT_STOCK",
        "message": "Một hoặc nhiều sản phẩm không còn đủ số lượng được yêu cầu.",
        "details": [{"field": "items.0.quantity", "code": "stock_changed"}],
        "requestId": "..."
      }
    }

Trường message an toàn để hiển thị hoặc dịch; code ổn định để giao diện xử lý. Không trả stack trace, chuỗi lỗi Mongo, secret hoặc tài liệu database.

## Các mã lỗi dự kiến

| HTTP | Code | Cách frontend xử lý |
|---:|---|---|
| 400 | `VALIDATION_FAILED` | Hiển thị lỗi theo field; giữ nguyên giá trị biểu mẫu. |
| 400 | `INVALID_QUERY` | Đặt lại bộ lọc sai hoặc hiển thị thông báo thử lại đơn giản. |
| 400 | `INVALID_PAGE_TOKEN` | Đặt lại phân trang và nạp lại danh sách từ đầu. |
| 401 | `AUTH_REQUIRED` / `INVALID_CREDENTIALS` | Yêu cầu đăng nhập hoặc hiển thị lỗi thông tin xác thực chung. |
| 403 | `FORBIDDEN` / `CSRF_FAILED` | Dừng thao tác ghi; không tự thử lại. |
| 404 | `NOT_FOUND` | Hiển thị trạng thái không tìm thấy hiện có. Với đơn của người khác, không xác nhận đơn tồn tại. |
| 409 | `INSUFFICIENT_STOCK` | Tải lại sản phẩm/giỏ và yêu cầu khách điều chỉnh. |
| 409 | `IDEMPOTENCY_CONFLICT` | Lấy kết quả từ lần gửi ban đầu; không tạo đơn thứ hai. |
| 409 | `INVALID_STATUS_TRANSITION` | Làm mới giao diện admin và hiển thị trạng thái hiện tại. |
| 409 | `PAYMENT_AMOUNT_MISMATCH` | Giữ trạng thái chờ và yêu cầu Mika kiểm tra lại. |
| 429 | `RATE_LIMITED` | Tuân theo Retry-After; không gửi checkout/auth liên tục. |
| 503 | `PAYMENT_NOT_CONFIGURED` | Không hiển thị QR hoặc báo checkout có thể hoàn tất; hướng khách liên hệ hỗ trợ. |
| 503 | `YOUTUBE_SYNC_PENDING` | Hiển thị trạng thái đang đồng bộ và nút thử lại; không thay bằng nội dung giả. |
| 500 | `INTERNAL_ERROR` | Hiển thị request ID và hướng dẫn thử lại an toàn; không ghi lặp nếu không dùng cùng Idempotency-Key. |

Lỗi validation cần ổn định và có giới hạn. React API layer nên nhận cả JSON và phản hồi thành công không có body để tương thích sau này; nếu timeout mạng xảy ra sau khi server tạo đơn, phải thử lại cùng Idempotency-Key. API hiện tại luôn trả JSON.
