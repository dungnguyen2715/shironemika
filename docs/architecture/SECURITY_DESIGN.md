# Thiết kế bảo mật

Cần triển khai các biện pháp kiểm soát mối đe dọa trước production. Route admin chỉ có UI và thông tin thanh toán mock không phải biện pháp bảo mật hay thông tin dùng thật.

| Mối đe dọa | Biện pháp kiểm soát |
|---|---|
| Giả mạo user hoặc role admin từ frontend | Chỉ lấy actor/role từ phiên server đã xác minh; mọi controller được bảo vệ đều có admin guard. Khởi tạo một admin Mika từ identity đã cấu hình/xác minh; không cho gán role công khai. |
| CSRF/nhầm tài khoản Google OAuth | Authorization Code flow; state và nonce ngẫu nhiên mật mã gắn cookie bảo mật ngắn hạn; xác minh đổi code, chữ ký ID token, issuer, audience, expiry, nonce và email đã xác minh. Chỉ cho phép redirect URI chính xác. Không lưu access token. |
| Mất cắp/dùng lại mật khẩu | Chỉ hỗ trợ email/mật khẩu nếu còn trong phạm vi; hash thích ứng bcryptjs (điều chỉnh cost khi triển khai); lỗi đăng nhập chung, độ dài tối thiểu, giới hạn tốc độ, không lưu rõ/ghi log. Chưa mở reset mật khẩu khi chưa có quy trình xác minh email/gửi email giao dịch. |
| Phát lại/đánh cắp phiên | JWT truy cập ngắn hạn trong cookie HttpOnly, Secure, SameSite; refresh token opaque được luân chuyển và chỉ lưu dạng hash; mỗi request kiểm tra bản ghi phiên để logout/thu hồi có hiệu lực ngay; giới hạn path/domain cookie. Dùng HTTPS. |
| CSRF và CORS quá rộng | Allowlist origin chính xác, chỉ bật credentials cho frontend đã cấu hình; kiểm tra Origin ở phương thức ghi từ trình duyệt; cookie SameSite; dùng CSRF token nếu frontend/API khác site. Không dùng wildcard cùng credentials. |
| NoSQL injection / mass assignment | DTO class validation, whitelist và từ chối field lạ; dựng filter từ giá trị đã kiểm tra (không chuyển nguyên query/body sang Mongoose); tránh $where và toán tử raw. |
| XSS/chèn nội dung | Xem text CMS/user là văn bản; không render raw HTML; encode output; sanitize rich text nếu bổ sung; URL media ngoài chỉ chấp nhận HTTP(S) theo scheme/host an toàn. |
| Brute force/lạm dụng | Giới hạn tốc độ với auth, checkout và guest order access; chuẩn hóa dữ liệu; giới hạn page size/độ dài tìm kiếm; cấu hình reverse proxy tin cậy ở production. |
| Sửa giá/giảm giá | Request checkout chỉ chứa product ID và quantity; đọc lại sản phẩm đang hoạt động rồi tính lại giảm giá/tạm tính ở server. |
| Tranh chấp tồn/checkout trùng | Idempotency key duy nhất theo actor/session/guest; transaction replica set; trừ tồn có điều kiện (stock >= requested); rollback đơn/payment nếu dòng nào lỗi; phát lại trả kết quả xác định. |
| Giả mạo thanh toán | Thao tác của khách chỉ ghi nhận lời báo; chỉ admin đặt paid; đối chiếu số tiền và memo/mã tham chiếu dự kiến/thực nhận; audit chỉ thêm; không tin trang return/success của QR. |
| Truy cập đơn trái phép | Truy vấn thành viên dùng user ID đã xác thực; khách vãng lai dùng capability entropy cao theo từng đơn và chỉ lưu hash; không cấp quyền chỉ bằng email người gọi; giảm PII trên trang xác nhận. |
| Rò rỉ dữ liệu nhạy cảm | DTO trả cho khách loại hash, token, database ID, mã xác minh nội bộ và ghi chú nhân viên; log che cookie/auth/email/địa chỉ khi phù hợp; email cho chủ shop chỉ gồm dữ liệu vận hành cần thiết. |
| Tải file không đáng tin | Chưa thuộc tính năng hiện tại. Nếu bổ sung, kiểm tra size/MIME/nội dung, tạo object key, quét malware và lưu private; không nhận đường dẫn filesystem tùy ý. |
| Lộ bí mật | Bỏ qua .env trong Git, .env.example chỉ chứa placeholder, dùng secret store khi deploy và luân chuyển khóa; không commit OAuth secret, Mongo URI, JWT key, SMTP hoặc thông tin ngân hàng. |
| Tính toàn vẹn audit/dữ liệu | Bản chụp dòng hàng/địa chỉ đơn là bất biến; sự kiện đơn chỉ thêm; thay đổi tồn/thanh toán của admin phải ghi actor và lý do. Sao lưu database và diễn tập khôi phục là điều kiện vận hành. |

## Ghi chú triển khai cookie và CORS

Ưu tiên dùng một origin cùng site hoặc proxy ở môi trường phát triển. Nếu frontend/API tách site, đặt COOKIE_SAME_SITE=none (bắt buộc cookie Secure), dùng CSRF rõ ràng và CORS origin chính xác. Chỉ cho phép cookie không Secure trong cấu hình phát triển HTTP cục bộ, không dùng production. Kiểm tra cấu hình trusted proxy để logic cookie Secure/IP client không thể bị giả mạo.

## Giảm thiểu dữ liệu

Chỉ lưu tên, điện thoại, email và địa chỉ giao hàng của khách/thành viên ở mức cần cho việc giao đơn. Không lưu Google access/refresh token. Bản ghi refresh session chỉ chứa hash. Payment lưu số tiền, memo, mã giao dịch đã đối chiếu, actor/thời điểm xác minh và ghi chú bằng chứng tối thiểu; MVP chưa hỗ trợ tải sao kê ngân hàng. Áp dụng chính sách lưu giữ trong DATA_LIFECYCLE.md sau khi xác nhận yêu cầu pháp lý/vận hành.
