# Thiết lập backend và bàn giao

## Những gì đã được triển khai

Dự án backend/ riêng là ứng dụng đơn khối theo mô-đun NestJS, sử dụng Mongoose. Dự án triển khai xác thực có phiên bản, nội dung công khai, sản phẩm, thanh toán/đơn hàng, xác minh thanh toán thủ công, hàng đợi email cho chủ sở hữu, bộ nhớ đệm YouTube chỉ đọc, các thao tác quản trị được bảo vệ, kiểm tra tình trạng dịch vụ và Swagger. Hợp đồng dữ liệu cùng quy tắc nghiệp vụ được mô tả trong [thiết kế API](api/API_DESIGN.md), [quy tắc nghiệp vụ](analysis/BUSINESS_RULES.md) và [thiết kế bảo mật](architecture/SECURITY_DESIGN.md).

Bản prototype React hiện vẫn dùng dữ liệu trong localStorage. Backend này chưa kết nối các trang React với dữ liệu API trực tiếp. Xem [bản đồ tích hợp frontend](api/FRONTEND_API_MAPPING.md) để thực hiện phần kết nối đó.

## Điều kiện cần để chạy cục bộ

- Node.js phiên bản 20.19 trở lên và npm (bắt buộc do gói Mongoose 9 đang được cài đặt).
- MongoDB đang chạy dưới dạng replica set. Giao dịch MongoDB cần replica set; cấu hình trong dự án dùng một thành viên replica cục bộ cho môi trường phát triển. Xem [hướng dẫn giao dịch Mongoose](https://mongoosejs.com/docs/transactions.html).
- Google OAuth web client, thông tin SMTP, ngân hàng/mã QR và thông tin xác thực YouTube chỉ cần thiết cho các tích hợp tương ứng.

Ví dụ tạo replica set cục bộ (trong thư mục phát triển riêng):

```sh
mkdir -p /tmp/shironemika-mongo
mongod --replSet rs0 --bind_ip 127.0.0.1 --port 27017 --dbpath /tmp/shironemika-mongo --nounixsocket
```

Mở terminal khác và khởi tạo replica set một lần:

```sh
mongosh "mongodb://127.0.0.1:27017/admin" --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]})'
```

Chờ node trở thành primary, sau đó đặt MONGODB_URI=mongodb://127.0.0.1:27017/shironemika?replicaSet=rs0 trong backend/.env.

## Cấu hình và chạy

Chạy lệnh sau từ thư mục gốc của repository:

```sh
cp backend/.env.example backend/.env
```

Đổi giá trị mẫu của JWT_ACCESS_SECRET và JWT_REFRESH_SECRET thành hai chuỗi ngẫu nhiên khác nhau, mỗi chuỗi dài ít nhất 32 ký tự. Ví dụ, chạy openssl rand -base64 48 hai lần. Có thể commit tệp mẫu; Git đã bỏ qua tệp .env.

Cấu hình tối thiểu để phát triển cục bộ:

1. Đặt MONGODB_URI thành URL replica set ở trên.
2. Cấu hình GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET và callback đã đăng ký chính xác là http://localhost:3001/api/v1/auth/google/callback để đăng nhập bằng Google.
3. Thêm email Google đã xác minh của Mika vào ADMIN_EMAILS để cấp vai trò quản trị đầu tiên khi đăng nhập. Đăng ký công khai chỉ tạo tài khoản khách hàng.
4. Đặt FRONTEND_ORIGINS thành origin frontend chính xác và chỉ giữ COOKIE_SECURE=false khi phát triển cục bộ qua HTTP. COOKIE_SAME_SITE=lax phù hợp khi triển khai cùng site; chỉ dùng none khi frontend/API khác site và chạy HTTPS.
5. Để trống các biến ngân hàng cho đến khi xác nhận người thụ hưởng thật và nhà cung cấp QR. Cần khai báo đủ cả năm biến ngân hàng; PAYMENT_QR_URL_TEMPLATE phải dùng HTTPS và có {amount} cùng {memo}. API trả 503 PAYMENT_NOT_CONFIGURED trước khi ghi đơn hàng hoặc giữ tồn kho nếu thiếu các giá trị này.
6. Đặt MIKA_NOTIFICATION_EMAIL và thông tin SMTP để bật hàng đợi email đơn hàng có thể thử gửi lại. Nếu chưa cấu hình SMTP, đơn hàng vẫn được ghi nhận và thông báo ở trạng thái chờ.
7. Đặt YOUTUBE_API_KEY và YOUTUBE_CHANNEL_ID để bật dữ liệu Stream. YouTube chỉ đọc, Redis lưu cache tạm và không lưu nội dung Stream vào MongoDB. Nếu chưa cấu hình Redis cục bộ, hãy chạy Redis 7+ trên 127.0.0.1:6379 hoặc điền REDIS_URL/REDIS_HOST/REDIS_PORT. Production mặc định yêu cầu Redis sẵn sàng; đặt REDIS_REQUIRED=false chỉ khi chủ động chấp nhận Stream cache chạy degraded.

Xem [hướng dẫn cấu hình YouTube Stream](../YOUTUBE_SETUP.md) để tạo API key, cấu hình giới hạn quota và kiểm tra dữ liệu đồng bộ. Ứng dụng đã ngừng đọc/ghi collection MongoDB `stream_cache`; collection cũ nếu còn trong database sẽ được giữ nguyên và không tự động xoá.

Sau đó:

```sh
cd backend
npm install
npm run build
npm start
```

### Redis cho Stream

Redis 7 trở lên cần được chạy riêng và truy cập được từ API. Có thể dùng dịch vụ Redis của môi trường phát triển hoặc một Redis container do bạn quản lý; repository hiện không có Docker Compose nên không tự khởi tạo dịch vụ. Cấu hình một trong hai cách:

- `REDIS_URL=redis://[:password@]host:port/db` (hỗ trợ `rediss://` cho TLS), hoặc
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_DB`.

Redis là cache/lock tạm. Nếu Redis mất kết nối, API giữ snapshot mới nhất trong process khi có thể; đồng bộ nền ngừng cho tới khi Redis phục hồi. Health endpoint `/health/ready` báo `cache: degraded`; khi `REDIS_REQUIRED=true` (mặc định production), readiness trả 503. Không thêm biến YouTube/Redis vào frontend `.env`.

Địa chỉ gốc API là http://localhost:3001/api/v1. Endpoint kiểm tra tình trạng là /health/live và /health/ready. Swagger ở /docs; mặc định Swagger bật trong môi trường phát triển và có thể tắt bằng SWAGGER_ENABLED=false. Cấu hình mặc định trên production tắt Swagger.

Tích hợp Mongoose của NestJS tuân theo [hướng dẫn cơ sở dữ liệu NestJS](https://docs.nestjs.com/techniques/database). Production cần dùng replica set được hỗ trợ, HTTPS, origin CORS cụ thể, cookie bảo mật, secret được quản lý và quy trình sao lưu/khôi phục đã được rà soát.

## Dữ liệu ban đầu

Hiện chưa có công cụ nhập dữ liệu production hoặc lệnh tạo dữ liệu mẫu. Cơ sở dữ liệu mới chưa có bản ghi nội dung trang đơn lẻ hoặc sản phẩm trong danh mục. Sau khi đăng nhập bằng tài khoản quản trị trong danh sách cho phép, hãy dùng API quản trị nội dung/sản phẩm để tạo nội dung đã được chủ sở hữu duyệt. Dữ liệu mẫu prototype có thông tin liên hệ, sự kiện và hình ảnh giả lập, không được xem là nội dung production đã duyệt. Không tạo sẵn khách hàng, đơn hàng, thông tin ngân hàng hoặc bằng chứng quyết toán.

## Kiểm thử

Kiểm thử unit bao gồm tính giá sau giảm và các bước chuyển trạng thái xử lý đơn:

```sh
npm test
```

Tập lệnh e2e mặc định cần replica set MongoDB cục bộ trên cổng 27018. Tập lệnh chỉ chấp nhận MONGODB_TEST_URI trỏ đến loopback, tạo cơ sở dữ liệu tạm có tên riêng và xóa từng cơ sở dữ liệu khi dọn dẹp:

```sh
MONGODB_TEST_URI=mongodb://127.0.0.1:27018 npm run test:e2e
```

Chỉ chạy với replica set cục bộ dùng riêng cho kiểm thử. Tập lệnh khởi động API cục bộ và kiểm tra checkout, phạm vi truy cập đơn hàng, thanh toán và cập nhật tồn kho. Các trường hợp cùng kết quả hiện tại được ghi trong [kế hoạch kiểm thử](testing/TEST_PLAN.md) và [báo cáo kiểm thử](testing/TEST_REPORT.md).

## Cần xác nhận trước khi chạy production

- Tên ngân hàng/BIN/tài khoản và người thụ hưởng, mẫu hoặc nhà cung cấp QR HTTPS đã được duyệt, cùng thời gian giữ tồn kho khi chưa thanh toán.
- Thông tin xác thực dự án Google OAuth, callback được phép và danh sách email chủ sở hữu/quản trị.
- Email nhận thông báo của Mika, địa chỉ gửi SMTP và chính sách gửi.
- ID kênh YouTube, API key/hạn mức và danh mục nội dung đã xác nhận.
- Nguồn dữ liệu địa chỉ/tỉnh/phường và quy tắc phí giao hàng trong tương lai. Prototype hiện chỉ có danh sách địa chỉ giả lập và không tính phí vận chuyển.
- Nội dung production cho trang, tin tức, thành tựu, sự kiện và sản phẩm cùng dịch vụ lưu trữ ảnh đã được duyệt. Chức năng tải ảnh chưa được triển khai.
- URL/origin triển khai, HTTPS và quy trình sao lưu/khôi phục cơ sở dữ liệu.

Sau khi cấu hình, hãy kết nối giao diện React theo tài liệu ánh xạ. Đăng nhập giả lập, thao tác sản phẩm/đơn hàng qua localStorage và route quản trị công khai hiện có trong prototype không được tiếp tục làm luồng dữ liệu production.
