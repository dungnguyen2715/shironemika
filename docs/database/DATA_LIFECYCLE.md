# Vòng đời và thời hạn lưu giữ dữ liệu

| Dữ liệu | Quy tắc cập nhật/xóa | Hết hạn/lưu trữ |
|---|---|---|
| Users | Vô hiệu hóa tài khoản thay vì xóa nếu có đơn liên kết; cập nhật hồ sơ qua luồng đã xác thực. | Không TTL. Thời hạn lưu theo chính sách quyền riêng tư/pháp lý cần xác nhận. |
| Sessions | Luân chuyển refresh hash khi dùng; thu hồi khi logout/phát hiện dùng lại/vô hiệu hóa. | TTL trên expiresAt để dọn; mã ứng dụng vẫn kiểm tra expiry. |
| Products | Lưu trữ khi gỡ khỏi danh mục công khai; giữ ID/SKU được tham chiếu và snapshot trong đơn cũ. | Không TTL. Chỉ xóa cứng bản nháp nhầm chưa được tham chiếu bằng quy trình bảo trì có kiểm soát. |
| Orders và payments | Snapshot đơn bất biến, lịch sử trạng thái/thanh toán chỉ thêm; sửa sai bằng audit event mới. | Không TTL. Lưu cùng bản sao lưu theo chính sách đã duyệt. |
| Sự kiện/tin/thành tựu/nội dung site | Lưu trữ hoặc bỏ xuất bản; giữ editor và thời điểm cập nhật. | Không TTL; cho phép xuất bản lại. |
| Tồn kho/audit | Ghi event điều chỉnh/trạng thái/xác minh; không sửa xóa trực tiếp trong app. | Không TTL đến khi duyệt chính sách lưu trữ/xuất dữ liệu. |
| Notification outbox | Giữ trạng thái thử và mã lỗi an toàn; che phản hồi provider. | Đề xuất giữ 90 ngày sau khi gửi thành công; cần xác nhận trước production. Không bắt buộc xóa đơn. |
| Cache YouTube | Thay bằng dữ liệu nguồn mới; lưu thời điểm lấy và cache có giới hạn. | TTL mục tiêu 24 giờ làm chốt chặn; endpoint hướng tới độ mới 15 phút (đề xuất/cấu hình được). Có thể dựng lại từ YouTube. |
| Hướng dẫn thanh toán ngân hàng | Chỉ snapshot dữ liệu hiển thị ngân hàng và memo cần cho đơn; không lưu credential API ngân hàng. | Giữ cùng lịch sử payment/order; không TTL. |
| Guest access capability | Chỉ lưu hash; luân chuyển/thu hồi khi thay đổi quyền truy cập khách. | Chính sách hết hạn còn là đề xuất/chưa rõ; quyết định cùng thời hạn đơn chưa thanh toán. |
| Ảnh tĩnh | File trong source hoặc URL ngoài đã duyệt. | Không lưu trong MongoDB. Thay file qua deploy cho đến khi duyệt quy trình tải lên. |

Xóa bằng MongoDB TTL chạy bất đồng bộ và chỉ dùng để dọn session/cache/outbox, không dùng cho thời hạn lưu đơn. Thiết lập backup và mục tiêu khôi phục theo thỏa thuận vận hành; bản mô tả dự án chưa xác định. Trước production cần ghi rõ người quản lý credential backup, nơi lưu bản mã hóa, tần suất restore và thời hạn lưu.
