# API Shirone Mika

REST API NestJS cho website Shirone Mika và quy trình bán merch. Đây là dịch vụ riêng, tách khỏi prototype React hiện có; prototype vẫn dùng dữ liệu giả lập cục bộ cho đến khi triển khai [kế hoạch tích hợp frontend](../docs/api/FRONTEND_API_MAPPING.md).

## Chạy cục bộ

1. Dùng Node.js phiên bản 20.19 trở lên và chạy MongoDB dưới dạng replica set. Checkout và hủy đơn sử dụng giao dịch; xem [hướng dẫn thiết lập backend](../docs/BACKEND_SETUP.md).
2. Sao chép .env.example thành .env, tạo các JWT secret riêng biệt và cấu hình Google client/email quản trị nếu cần đăng nhập.
3. Cài đặt và chạy:

   ```sh
   npm install
   npm run build
   npm start
   ```

API lắng nghe tại http://localhost:3001/api/v1. Swagger UI ở http://localhost:3001/docs và OpenAPI JSON ở http://localhost:3001/docs-json khi `SWAGGER_ENABLED=true` (mặc định bật trong development).

Tệp OpenAPI đã xuất để dùng trong review/client generation nằm ở `backend/openapi.json`. Tạo lại tệp sau khi thay đổi controller hoặc DTO:

```sh
npm run openapi:export
```

Checkout tiếp tục bị tắt cho đến khi cấu hình tên ngân hàng, BIN, số và tên tài khoản cùng mẫu URL QR HTTPS thật. Không sao chép thông tin người thụ hưởng giả lập từ prototype.

## Deploy trên Cloudflare Workers

Backend chạy bằng Workers Runtime với NestJS/Express; không build hoặc đẩy Docker image. Wrangler tự chạy `npm run build` trước khi đóng gói Worker. Ứng dụng được đặt trong một Durable Object SQLite để giữ kết nối MongoDB/Redis giữa các request; alarm của Durable Object xử lý đơn hết hạn, còn Cron Trigger mỗi phút chạy hàng đợi email và các tác vụ đồng bộ YouTube. Cấu hình này cần Workers Paid vì Durable Objects không nằm trong gói Workers Free; Workers Free cũng giới hạn CPU ở 10 ms cho mỗi lần chạy.

Từ thư mục `backend`, deploy bằng:

```sh
npx wrangler deploy
```

Thêm secrets cho đúng Cloudflare account bằng Dashboard hoặc `npx wrangler secret put <TEN_SECRET>`. Không commit giá trị secret vào `wrangler.jsonc` hoặc `.dev.vars`. Các biến không nhạy cảm như `FRONTEND_ORIGINS` được khai báo trong `wrangler.jsonc`; cập nhật origin frontend HTTPS trước khi mở API cho website production. MongoDB phải cho phép kết nối TCP/TLS từ Workers; cấu hình `REDIS_URL` nếu dùng Redis và đặt SMTP qua cổng 587 hoặc 465 (Workers không cho kết nối SMTP cổng 25).

### Lưu ảnh admin bằng Cloudinary

Ảnh sản phẩm và ảnh sự kiện hiện tải trực tiếp từ trình duyệt lên Cloudinary bằng chữ ký do API tạo. MongoDB chỉ lưu `secure_url`. Chọn `MEDIA_STORAGE_PROVIDER=cloudinary`; thêm `CLOUDINARY_CLOUD_NAME` và `CLOUDINARY_API_KEY` dưới Variables trên Worker, rồi thêm `CLOUDINARY_API_SECRET` dưới Secrets. Có thể đặt `CLOUDINARY_FOLDER` để chọn thư mục gốc (mặc định `shirone-mika`). Upload đã ký nên không cần tạo unsigned upload preset; tuyệt đối không đưa API Secret vào frontend hoặc commit vào Git.

Lấy Cloud name ở Cloudinary Dashboard; lấy API Key và API Secret trong Console Settings → API Keys. Tài liệu Cloudinary mô tả signed client uploads và xác nhận API Secret phải nằm ở backend: https://cloudinary.com/documentation/client_side_uploading.

R2 chưa được bật trong cấu hình deploy hiện tại. Phần xử lý R2 và binding mẫu vẫn được giữ trong `cloudflare/worker.ts` và `wrangler.jsonc`; sau khi tạo bucket `shironemika-product-media`, bật lại binding mẫu và đổi `MEDIA_STORAGE_PROVIDER` thành `r2` để chuyển lại.

## Xác minh

```sh
npm test
MONGODB_TEST_URI=mongodb://127.0.0.1:27018 npm run test:e2e
```

Tập lệnh e2e chỉ tạo rồi xóa cơ sở dữ liệu kiểm thử có tên riêng trên loopback. Xem [kế hoạch kiểm thử](../docs/testing/TEST_PLAN.md) và [báo cáo kiểm thử](../docs/testing/TEST_REPORT.md).
