# Kế hoạch dữ liệu khởi tạo

## Môi trường production

- Không đưa khách hàng prototype, lịch sử đơn, mật khẩu, thông tin ngân hàng hoặc bằng chứng thanh toán mock vào production.
- Khởi tạo admin đầu tiên bằng cấu hình triển khai: email Google chính xác đã xác minh và/hoặc Google subject. App không tạo admin qua đăng ký công khai.
- Tạo tài liệu site-content singleton và nội dung catalog/CMS ban đầu từ dữ liệu production đã được chủ sở hữu duyệt. Nội dung mock trong source có email .mock, ảnh placeholder, số liệu dựng và sự kiện mẫu; chưa được duyệt để đưa lên thật.
- Không tạo hay seed dữ liệu Stream trong MongoDB; YouTube đồng bộ vào Redis cache khi backend có API key và Redis.
- Phải có thông tin ngân hàng thụ hưởng thật qua secret/config management trước khi mở checkout. Không dùng tên/tài khoản Vietcombank giả hoặc ảnh QR giả.

## Phát triển/demo

- Script seed tùy chọn có thể nhập bảy fixture sản phẩm và nội dung site/event/news/achievement từ frontend/src/shared/data/mockShop.ts và mockContent.ts vào database phát triển. Đánh dấu mọi bản ghi là demo và chỉ dùng connection URI phát triển.
- Mặc định không tạo đơn hoặc danh tính khách demo. Nếu kiểm tra giao diện cần dữ liệu, dùng lệnh seed:demo-orders được đặt tên rõ ràng và email ví dụ không thể gửi thật.
- Seed phải idempotent theo fixture ID ổn định và không tự reset database đang có.
- Không seed mật khẩu, OAuth identity, hướng dẫn chuyển tiền thật, trạng thái đã kết toán hoặc dữ liệu khách thật.

## Chuyển đổi dữ liệu

Thiết kế này không có kế hoạch chuyển đổi quan hệ tự động trong MongoDB. Duy trì script migration TypeScript theo thứ tự và được rà soát; mỗi script phải idempotent, có log và chiến lược backup/rollback. Khi đổi schema, triển khai reader tương thích trước, backfill sau, rồi phát hành riêng để bỏ field cũ. Không dùng Mongoose syncIndexes() làm migration production; tạo/xóa index có chủ đích và theo dõi tác động.
