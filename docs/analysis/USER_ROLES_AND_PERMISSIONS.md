# Vai trò người dùng và quyền hạn

Những vai trò được xác nhận từ prototype và bản mô tả dự án: khách vãng lai, khách hàng đã đăng ký và Mika với tư cách người quản lý duy nhất. Không có bằng chứng về vai trò nào khác.

## Mục tiêu của từng vai trò và ranh giới dữ liệu

| Vai trò | Mục tiêu | Đọc | Tạo | Cập nhật/xóa | Không được phép |
|---|---|---|---|---|---|
| Khách | Duyệt thương hiệu, stream và cửa hàng; đặt hàng không cần đăng ký. | Nội dung đã xuất bản, sản phẩm, cache stream, đơn khách của mình qua guest access token khó đoán. | Tạo đơn checkout; báo đã bắt đầu chuyển tiền. | Chỉ sửa thông tin liên hệ của đơn mình trước khi gửi đơn cuối (chính sách API tương lai). | Đơn của khách/người dùng khác; hồ sơ người dùng; dữ liệu/thao tác admin; xác minh thanh toán. |
| Khách hàng | Duyệt và mua hàng; xem lịch sử đơn của mình. | Nội dung/danh mục công khai; hồ sơ và đơn của mình. | Tạo đơn checkout; đăng ký tài khoản tùy chọn. | Trường hồ sơ của mình mà UI hỗ trợ; tự báo thanh toán cho đơn của mình. | Khách/đơn khác; giá/tồn/kết quả thanh toán; thao tác admin với nội dung/danh mục/đơn. |
| Admin (Mika) | Quản lý nội dung/sản phẩm/tồn kho, khách hàng và đơn. | Toàn bộ dữ liệu vận hành dashboard cần, gồm PII và lịch sử đơn/thanh toán. | Nội dung, sản phẩm, điều chỉnh tồn và thao tác admin trên đơn. | Nội dung site/sự kiện/tin/thành tựu đã xuất bản, trạng thái/giá/tồn sản phẩm, xác minh thanh toán và trạng thái xử lý. | Hash mật khẩu, refresh token thô, OAuth client secret; tạo thêm vai trò trong MVP. |

## Ma trận vai trò và quyền

| Khả năng | Khách | Khách hàng | Admin |
|---|:---:|:---:|:---:|
| Đọc nội dung/sự kiện/tin/thành tựu đã xuất bản | ✓ | ✓ | ✓ |
| Đọc danh sách/chi tiết sản phẩm đã xuất bản | ✓ | ✓ | ✓ |
| Đọc cache YouTube | ✓ | ✓ | ✓ |
| Đặt đơn checkout | ✓ | ✓ | ✓ (admin cũng có thể mua, không có quyền đặc biệt) |
| Đọc chi tiết/lịch sử đơn | Chỉ qua guest capability token | Đơn của mình | Tất cả đơn |
| Báo đã chuyển tiền | Guest capability token của đơn mình | Đơn của mình | Không cần; có thể ghi chú khi admin xác minh |
| Xác minh thanh toán / đặt trạng thái xử lý | — | — | ✓ |
| Xem danh sách khách / tóm tắt mua hàng | — | — | ✓ |
| Tạo/sửa/lưu trữ sản phẩm và tồn kho | — | — | ✓ |
| Sửa nội dung site/sự kiện/tin/thành tựu công khai | — | — | ✓ |
| Gán role / quản lý admin | — | — | — (chỉ khởi tạo admin Mika từ cấu hình) |

## Quy tắc phân quyền

1. Role và user ID lấy từ phiên server đã xác minh, không lấy từ request hoặc localStorage của client.
2. Mọi truy vấn đơn của khách hàng dùng user ID đã xác thực; email do caller gửi lên không đủ.
3. Guest access dùng capability entropy cao, chỉ hiển thị một lần, lưu dưới dạng hash, giới hạn cho đúng một đơn và không bao giờ dùng để xác minh thanh toán.
4. Endpoint admin cần cả xác thực lẫn role=admin; tên route ẩn không bảo vệ endpoint.
5. Chỉ tạo admin từ danh tính Google của Mika đã xác minh và được cấu hình. Đăng ký công khai luôn tạo customer.
6. Xác minh thanh toán và cập nhật trạng thái đơn là hai lệnh riêng, có audit và kiểm tra chuyển trạng thái rõ ràng.
