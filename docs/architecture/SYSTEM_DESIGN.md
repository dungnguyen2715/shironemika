# Thiết kế hệ thống

## Kiến trúc được chọn

**Đề xuất:** một React SPA, một NestJS modular monolith, một MongoDB replica set. NestJS quản lý danh tính, giá catalog, tồn kho, đơn hàng, xác minh thanh toán, nội dung công khai và thao tác admin được bảo vệ. React quản lý trình bày, tùy chọn giao diện/ngôn ngữ và giỏ tạm. Google, YouTube, dịch vụ email và nhà cung cấp ảnh QR là hệ thống ngoài; hiện chỉ Google và YouTube được xác nhận tích hợp, thông tin ngân hàng/email chưa cấu hình.

```mermaid
flowchart LR
  U[Khách / Khách hàng / Mika]
  FE -->|REST /api/v1 + secure cookies| API[NestJS modular monolith]
  API --> DB[(MongoDB replica set\nusers, sessions, products, orders, payments, content, cache, logs)]
  API -. OAuth authorization .-> G[Google OIDC]
  API -. read-only, cached .-> Y[YouTube Data API]
  API -. order notification .-> E[SMTP / email provider]
  API -. configured transfer instructions .-> B[Bank QR image provider]
```

## Nhật ký quyết định kiến trúc

| Hạng mục | Phương án xem xét | Quyết định | Lý do và tác động |
|---|---|---|---|
| Cấu trúc dịch vụ | Modular monolith; microservices | Modular monolith | Dự án hiện có một thương hiệu, một cửa hàng và một admin. Một đơn vị triển khai dễ vận hành, giữ thao tác đơn/tồn/thanh toán trong transaction. Ranh giới module vẫn cho phép tách sau này. Microservices làm tăng chi phí triển khai/giám sát/nhất quán liên dịch vụ mà hiện chưa có nhu cầu từ source. |
| Tích hợp MongoDB | Native Node driver; Mongoose; SQL/ORM | Mongoose qua @nestjs/mongoose | Model, validation, index và inject model của Nest phù hợp dữ liệu dạng tài liệu; nằm trong hệ sinh thái Nest. Tránh ánh xạ ORM quan hệ lặp lại cho snapshot/tài liệu nội dung. |
| Lưu giỏ hàng | Giỏ MongoDB; giỏ chỉ ở trình duyệt | Chỉ ở trình duyệt đến lúc checkout | Khớp prototype; chưa có yêu cầu giỏ đồng bộ nhiều thiết bị. Gửi ID/số lượng rồi tính lại ở server. |
| Nội dung | Fixture client viết cứng; framework CMS chung; tài liệu domain nhỏ | Site singleton cùng collection News/Achievement/Event | Khớp form admin và trang công khai thực tế. Không thêm page builder hay dịch vụ media asset. |
| Stream | Gọi YouTube từ trình duyệt; gọi backend mỗi lượt; cache | Adapter chỉ đọc phía backend và Mongo cache | Che API key, kiểm soát quota, chuẩn hóa dữ liệu và có thể trả dữ liệu thành công gần nhất khi lỗi. Không có giao diện quản trị stream. |
| Thanh toán | Cổng thanh toán; QR ngân hàng xác nhận thủ công; đối soát tự động | Chuyển khoản ngân hàng đã cấu hình và xác minh thủ công | Đây là phương thức duy nhất trong bản mô tả. Chưa xác nhận API ngân hàng; hướng dẫn QR không chứng minh tiền đã vào. |
| Transaction | Nhiều lần ghi độc lập; ghi bù; Mongo transaction | Transaction cho đơn + payment + tồn | Ngăn commit một phần đơn/tồn/thanh toán và tránh bán vượt tồn. DB production/local phải là replica set hoặc cụm tương thích. |
| Danh tính | Demo/state cục bộ; Google OAuth; mật khẩu; kết hợp | Google OAuth và email/mật khẩu theo form tài khoản hiện tại | Google được yêu cầu rõ; có field mật khẩu và tab đăng ký. Cả hai dùng một mô hình session/role backend. Không lưu Google credential/token như access token API của provider. |

## Quyền sở hữu hệ thống và luồng dữ liệu

- React chỉ gọi API có version cho dữ liệu nghiệp vụ. React không quyết định role, giá, giảm giá, trạng thái đơn, xác minh thanh toán hoặc quyền quản lý tồn.
- NestJS là nguồn dữ liệu chuẩn cho user, trạng thái/giá/tồn sản phẩm, đơn đã gửi, snapshot, payment, CMS và quyền API.
- YouTube vẫn là nguồn chuẩn cho metadata kênh/video. MongoDB cache ghi thời điểm lấy dữ liệu và có thể trả lại dữ liệu gần nhất khi provider lỗi.
- Sổ giao dịch ngân hàng là nguồn chuẩn để xác nhận đã nhận tiền; Mika ghi kết quả xác minh thủ công vào API. Không lời xác nhận nào từ khách hoặc trang success được đổi trạng thái paid.
- SMTP chỉ là phương tiện gửi, không phải nơi lưu dữ liệu. Bản ghi outbox giúp hiển thị và thử lại thông báo thất bại.

## Cách vận hành và mở rộng

Triển khai SPA và API qua HTTPS. Production dùng Atlas hoặc MongoDB replica set tương thích vì checkout cần transaction. Ban đầu chạy một API; sau đó có thể tăng replica API không trạng thái và dùng chung MongoDB session/cache. MVP chưa cần Redis, công cụ tìm kiếm, đội worker hoặc microservice. Có thể chạy YouTube refresh và notification outbox bằng worker lịch nhỏ trong cùng tiến trình; nếu nhiều API replica, cần Mongo lease/claim hoặc worker riêng để tránh chạy job trùng.

**Chưa rõ:** host, mục tiêu khả dụng, recovery point/time, người phụ trách backup, domain, tách staging/production, origin frontend được phép và lưu lượng dự kiến. Chủ production cần quyết định trước khi phát hành.
