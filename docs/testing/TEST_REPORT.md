# Báo cáo kiểm thử backend

**Ngày:** 2026-12-03
**Phạm vi:** Dịch vụ backend mới và các yêu cầu checkout/bảo mật có giao dịch. Prototype React đã được rà soát nhưng không chỉnh sửa.

## Kết quả

- `npm test` — đạt: 3 kiểm thử unit, không có lỗi; hoàn tất biên dịch TypeScript nghiêm ngặt.
- `npm run typecheck` — đạt.
- `npm run test:e2e` — đạt khi chạy với replica set MongoDB một node tạm tại `127.0.0.1:27018`.
- Kiểm tra cú pháp JavaScript cho `scripts/e2e-smoke.mjs` — đạt.

Lượt chạy e2e đã xác minh các route danh mục công khai và tình trạng dịch vụ; preflight CORS có guest header; chặn truy cập quản trị chưa xác thực; đăng nhập và đăng ký; ghi sản phẩm/nội dung bằng tài khoản quản trị; giới hạn quyền theo đơn của khách; cô lập dữ liệu người dùng đã đăng nhập; số tiền checkout có giảm giá do máy chủ tính; mã chuyển khoản/tham số QR; phát lại idempotent và phát lại xung đột; báo cáo của người mua vẫn ở trạng thái pending_verification; DTO khách hàng không lộ ghi chú nhân viên và tham chiếu ngân hàng; từ chối xác minh thủ công sai; quản trị viên xác nhận thanh toán đúng; từ chối bước nhảy trạng thái không hợp lệ; chỉ xác nhận đơn sau thanh toán; hủy đơn chưa thanh toán và hoàn tồn kho; tổng đã thanh toán trên dashboard; lọc thanh toán; ghi hàng đợi thông báo; vô hiệu hóa access token ngay sau khi đăng xuất; và ngăn các checkout đồng thời bán vượt tồn kho. Một cấu hình thứ hai bỏ thông tin ngân hàng trả 503 và không thay đổi tồn kho/đơn hàng/thanh toán.

Bộ chạy kiểm thử dùng tên cơ sở dữ liệu tạm biệt lập và xóa chúng khi hoàn tất. Không gọi dịch vụ ngân hàng, email hoặc Google thật.

## Các sửa đổi trong quá trình xác minh

- Thay validator số trên các trường văn bản bằng validator độ dài chuỗi.
- Khai báo tường minh dấu thời gian phiên có thể là null để tạo schema Mongoose.
- Chuyển kết quả ghi sản phẩm/nội dung đã hydrate và kết quả giao dịch thanh toán/đơn hàng thành DTO phản hồi thuần để nội bộ Mongoose không bị lộ khi tuần tự hóa JSON.
- Đảm bảo thu hồi phiên có hiệu lực ngay trong access-token guard.
- Đồng bộ CORS có thông tin xác thực và chính sách cookie với guest checkout và triển khai cross-site.
- Xóa khai báo index trùng lặp và tùy chọn Mongoose `new: true` đã lỗi thời.

## Việc cần xác minh còn lại

Cần thông tin xác thực và cấu hình đã được chủ sở hữu duyệt để kiểm tra Google OAuth, SMTP và YouTube. Thông tin QR/ngân hàng thật, origin trình duyệt production, thời hạn hết hạn đơn chưa thanh toán và kiểm thử triển khai/khôi phục vẫn là các việc cần hoàn tất trước khi phát hành. Frontend chưa được kết nối với các endpoint này.
