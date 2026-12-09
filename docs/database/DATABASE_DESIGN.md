# Thiết kế cơ sở dữ liệu MongoDB

## Mục tiêu thiết kế

Thiết kế dựa trên cách prototype thực sự truy cập dữ liệu: đọc nội dung công khai; xem danh mục/chi tiết sản phẩm; checkout theo product ID; khách xem lịch sử đơn; admin xem khách/đơn; CRUD CMS. MongoDB được dùng như kho tài liệu, không chuẩn hóa thành bảng quan hệ. Dữ liệu YouTube chỉ được cache tạm trong Redis và không có collection MongoDB.

## Các collection

1. users — danh tính, role, hồ sơ khách hàng và password hash (không lưu token provider).
2. sessions — bản ghi refresh session hash được luân chuyển, có thời hạn.
3. site_contents — một tài liệu singleton đa ngôn ngữ cho nội dung trang chủ/giới thiệu/hồ sơ/liên kết có thể chỉnh sửa.
4. news, achievements, events — các danh sách CMS công khai gọn, có trạng thái nháp/đã đăng/lưu trữ.
5. products — danh mục, nội dung đa ngôn ngữ, URL ảnh, giá/giảm giá hiện tại và tồn khả dụng.
6. orders — trạng thái xử lý, bản chụp bất biến của khách/địa chỉ/sản phẩm, idempotency key và lịch sử trạng thái.
7. payments — một bản ghi xác minh chuyển khoản cho mỗi đơn, số tiền dự kiến/đã nhận và lịch sử kiểm toán thủ công.
8. notification_logs — trạng thái gửi outbox email theo sự kiện đơn; payload được dựng lại từ đơn.
10. audit_logs — ghi nối tiếp các thay đổi admin/thanh toán/tồn cùng actor/lý do.

Không tạo carts, categories, variants, discounts, media_assets hoặc collection inventory riêng: giỏ hiện lưu cục bộ, danh mục cố định, không có biến thể/voucher, ảnh là đường dẫn/URL và mỗi sản phẩm có một bộ đếm tồn.

## Lựa chọn nhúng/tham chiếu

- **Nhúng** chuỗi đa ngôn ngữ trong tài liệu CMS/sản phẩm sở hữu chúng; UI đọc và sửa chúng cùng nhau trong một form.
- **Nhúng** snapshot dòng hàng, khách, địa chỉ cùng sự kiện trạng thái giao hàng vào orders. Đây là dữ kiện giao dịch bất biến; lịch sử vẫn chính xác sau khi sửa/lưu trữ sản phẩm hoặc user.
- Tham chiếu orders.userId tới users cho lịch sử thành viên; để trống với khách vãng lai. Không dùng email để cấp quyền truy cập.
- Tham chiếu payments.orderId tới orders và giới hạn một payment mỗi đơn. Payment có cách truy vấn, actor xác minh và trạng thái kiểm toán riêng.
- Tham chiếu sessions.userId tới users; session có TTL riêng và có thể bị thu hồi/luân chuyển độc lập.
- Tham chiếu notification/audit tới order/product/user bằng ObjectId; lưu actor/loại/lý do vận hành dạng snapshot. Tránh lặp toàn bộ payload đơn.
- **Cache** dữ liệu YouTube cùng source ID và thời điểm cập nhật; cache có thể dựng lại và admin không chỉnh sửa.

## Ranh giới nhất quán dữ liệu

Checkout phải kiểm tra/trừ tồn từng sản phẩm và tạo order, payment, notification outbox trong một thao tác nguyên tử. Dùng MongoDB transaction và điều kiện stock >= quantity; transaction hủy nếu thiếu hàng, sản phẩm ngừng hoạt động hoặc không đủ tồn. Cần replica set, kể cả môi trường phát triển. Hủy đơn admin có hoàn tồn phải chuyển trạng thái đơn và hoàn từng dòng đủ điều kiện trong cùng transaction, chỉ một lần. Mika điều chỉnh tồn bằng $inc nguyên tử và ghi audit_logs.

Mỗi đơn mới có hạn thanh toán 15 phút do server tính. Nếu vẫn unpaid, worker backend cập nhật payment marker, chuyển order sang cancelled và hoàn từng dòng tồn kho trong cùng transaction. Báo chuyển khoản trước hạn chuyển payment sang pending_verification nên không tự hết hạn khi Mika đang đối soát. Thêm sản phẩm vào giỏ không tạo order và không giữ tồn.

Không nhận tạm tính từ trình duyệt. Đọc giá/giảm giá sản phẩm trong transaction checkout rồi lưu vào dòng hàng của đơn. Số tiền dự kiến thanh toán bằng tạm tính sản phẩm; phí giao hàng được thỏa thuận riêng và không tính theo bản mô tả.

## Tiền tệ và thời gian

Tiền dùng số nguyên đồng Việt Nam (Number, có kiểm tra safe integer); không cần đơn vị tiền lẻ. Lưu thời gian dạng BSON UTC date. React hiển thị ngày/giờ theo locale; không lưu chuỗi đã định dạng theo locale như dữ liệu mock hiện tại 2026-12-02 10:08.

## Điều kiện triển khai transaction

Dùng MongoDB Atlas hoặc replica set hỗ trợ transaction cho mọi môi trường checkout. mongod chạy standalone không đáp ứng yêu cầu nhất quán này. Callback transaction phải chạy tuần tự, không dùng Promise.all. Nếu host tương lai không hỗ trợ replica set, cần xem lại thiết kế trước khi nhận tiền thay vì âm thầm ghi dữ liệu một phần.
