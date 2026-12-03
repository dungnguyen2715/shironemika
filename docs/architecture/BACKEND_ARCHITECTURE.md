# Kiến trúc backend

## Môi trường chạy và các lớp

API NestJS viết bằng TypeScript, theo kiến trúc modular monolith, tiền tố URI /api/v1, MongoDB qua Mongoose. Controller tập trung vào giao vận; service phụ trách quy tắc nghiệp vụ; model Mongoose được inject để truy cập dữ liệu. Tách DTO khỏi schema lưu trữ và DTO phản hồi. Dùng provider theo tính năng, không tạo lớp repository chung cho mọi model.

Luồng xử lý request:

1. Thiết lập nền tảng Express: Helmet, CORS allowlist, request ID, cookie parser và giới hạn kích thước JSON.
2. Validation pipe toàn cục: chuyển kiểu, whitelist và từ chối trường không xác định.
3. Guard xác thực JWT truy cập từ cookie HttpOnly (có thể nhận bearer cho công cụ không phải trình duyệt); role guard bảo vệ route admin.
4. Controller nhận DTO đã kiểm tra và gọi service xử lý use case.
5. Service kiểm tra quyền sở hữu/quy tắc domain, đọc/ghi tài liệu Mongoose và phát bản ghi audit/outbox.
6. Mapper trả DTO API an toàn; exception filter toàn cục tạo phong bì lỗi chuẩn.

## Sơ đồ thành phần

```mermaid
flowchart TB
  subgraph HTTP[Lớp HTTP NestJS]
    MW[Helmet / CORS / request ID]
    VAL[Validation pipe]
    AUTH[JWT access guard]
    ROLE[Admin role guard]
    C[Controllers]
    ERR[Exception filter]
  end
  subgraph APP[Lớp ứng dụng/domain]
    AS[Auth service]
    CS[Content service]
    SS[Stream service]
    PS[Product service]
    OS[Order service]
    PAY[Payment service]
    NS[Notification outbox service]
  end
  subgraph DATA[Adapter lưu trữ]
    MM[Mongoose models]
    DB[(MongoDB replica set)]
  end
  EXT[Google / YouTube / SMTP / dịch vụ tạo ảnh QR]
  MW --> VAL --> AUTH --> ROLE --> C
  C --> AS & CS & SS & PS & OS & PAY
  AS & CS & SS & PS & OS & PAY --> MM --> DB
  OS --> NS
  AS -. token exchange .-> EXT
  SS -. read/cache .-> EXT
  NS -. deliver .-> EXT
  C --> ERR
```

## Quy tắc dùng chung

- DTO chỉ nhận trường đã mô tả. Không nhận price, discountPrice, stock, total, paymentStatus, orderStatus, role hoặc userId từ thao tác checkout/tài khoản của khách.
- Controller trả DTO, không trả đối tượng Mongoose. Transform toJSON của schema cũng loại password và token hash để phòng thủ nhiều lớp.
- Service dùng Mongoose session rõ ràng cho checkout và hoàn tồn khi hủy. Không chạy song song thao tác trong cùng transaction.
- Auth phụ trách hash mật khẩu, xác minh OAuth và luân chuyển refresh token. Order và Payment chỉ gọi nhau qua các phương thức hẹp được export.
- AdminModule là ranh giới ghép route/thành phần, không tạo thêm nơi chứa quy tắc nghiệp vụ. Module này giao việc cho service sản phẩm/nội dung/đơn/thanh toán hiện có.
- Danh tính admin duy nhất chỉ được tạo/nâng quyền bằng email đã xác minh và/hoặc Google subject đã cấu hình. Không mở API tạo admin.

## Hoạt động API

Controller được nhóm theo tài nguyên. Endpoint đọc công khai không cần xác thực; endpoint admin luôn có guard. Truy vấn lịch sử đơn của khách dùng subject trong phiên. Quyền truy cập đơn khách vãng lai là capability riêng, không xác thực người dùng nói chung.

## Khả năng quan sát và độ bền vận hành

Log JSON có request ID, route template, status, thời gian xử lý và actor ID an toàn. Mặc định không ghi mật khẩu, cookie, authorization header, guest capability, mã Google, nội dung bằng chứng ngân hàng hoặc toàn bộ địa chỉ. Health endpoint báo trạng thái tiến trình/database mà không lộ thông tin kết nối. Lỗi nhà cung cấp trả service-unavailable rõ ràng hoặc đánh dấu cache YouTube cũ. Email lỗi không rollback đơn đã commit; tạo bản ghi thông báo có thể thử lại.
