# Kế hoạch kiểm thử backend

## Mục tiêu

Xác minh các ranh giới nghiệp vụ quan trọng trước khi kết nối prototype với API: máy chủ chịu trách nhiệm về giá và tồn kho; khách tự báo đã chuyển khoản không làm thanh toán thành công; chỉ quản trị viên được xác minh thanh toán; thành viên và khách chỉ được đọc đơn hàng của chính họ; thiếu cấu hình thanh toán thì hệ thống từ chối an toàn.

## Các bộ kiểm thử tự động

| Bộ kiểm thử | Lệnh | Phạm vi |
|---|---|---|
| Biên dịch TypeScript | `npm run build` | Biên dịch nghiêm ngặt mã nguồn và kiểm thử unit. |
| Unit | `npm test` | Xác thực giá sau giảm; chỉ xác nhận đơn sau khi thanh toán được duyệt; trình tự xử lý đơn; điều kiện hủy đơn chưa thanh toán. |
| E2E API/cơ sở dữ liệu | `MONGODB_TEST_URI=mongodb://127.0.0.1:27018 npm run test:e2e` | Tình trạng dịch vụ/danh mục và CORS; xác thực quản trị, ghi sản phẩm/nội dung; quyền truy cập đơn của thành viên/khách; tổng checkout; QR/mã tham chiếu; tính idempotent; báo đã thanh toán/xác minh và bảo mật phản hồi; chuyển trạng thái; giữ/hoàn tồn kho và tranh chấp đồng thời; hàng đợi thông báo; đăng xuất phiên; từ chối an toàn khi thiếu thông tin ngân hàng. |

Tập lệnh e2e cần một replica set MongoDB cục bộ dùng riêng cho kiểm thử. Tập lệnh từ chối host Mongo không phải loopback, dùng cơ sở dữ liệu tạm có tên riêng và xóa chúng trong bước dọn dẹp finally. API được khởi động trên một cổng cục bộ còn trống. Không trỏ tập lệnh vào staging hoặc production.

## Kiểm tra phát hành thủ công cần thông tin xác thực của chủ sở hữu

1. Kiểm tra luồng Google OIDC khứ hồi, URL callback chính xác, từ chối state/nonce không hợp lệ, liên kết tài khoản và quy tắc danh sách email quản trị.
2. Kiểm tra gửi SMTP, thử gửi lại, người nhận và nội dung email đơn hàng sau khi render.
3. Đối chiếu mã QR thực tế và thông tin người thụ hưởng/tài khoản với tài khoản ngân hàng đã được chủ sở hữu xác nhận; dùng ứng dụng ngân hàng kiểm tra số tiền/mã tham chiếu được mã hóa trước khi nhận tiền.
4. Kiểm tra danh tính kênh YouTube, hạn mức, hành vi tìm kiếm, trải nghiệm khi dữ liệu bộ nhớ đệm đã cũ và nhãn danh mục được chấp nhận.
5. Kiểm tra CORS/cookie/CSRF trên trình duyệt với frontend thực tế và các domain production.
6. Tạo nội dung sản phẩm, tin tức, thành tựu, sự kiện và trang đơn lẻ bằng hình ảnh/nội dung production đã được duyệt.
7. Kiểm tra tích hợp frontend sau khi thay các thao tác nghiệp vụ qua localStorage bằng API.

## Rủi ro vận hành chưa được kiểm thử

- Kiểm thử tự động không gọi Google/SMTP/YouTube vì dự án chưa có thông tin xác thực của chủ sở hữu.
- Chưa có thời hạn giữ hàng hoặc chính sách tự động giải phóng; tồn kho của đơn chưa thanh toán vẫn bị giữ cho đến khi có thể hủy theo quy định.
- Chưa xác nhận phí giao hàng và nguồn địa chỉ; hệ thống chưa tính các khoản này.
- Bộ e2e chạy trên replica set một node, không kiểm thử chuyển đổi dự phòng production hoặc tải.
- Chưa bao gồm kiểm thử tải/áp lực, khôi phục bản sao lưu, rà soát dependency hoặc kiểm thử triển khai.
