# Ánh xạ frontend ↔ backend

Tài liệu này ánh xạ các route/thao tác React hiện có sang hợp đồng tích hợp. Các API bên dưới là đề xuất cho production và hiện chưa được triển khai. Giao diện/chủ đề/ngôn ngữ và giỏ hàng vẫn được lưu cục bộ. DTO phản hồi cung cấp chuỗi id và nội dung đã bản địa hóa, không cung cấp _id, __v, hash hoặc trường nội bộ.

## Ánh xạ trang và thao tác

| Trang/thành phần | Thao tác/trạng thái hiện tại | API và phương thức | Xác thực/dữ liệu/quy tắc phía máy chủ |
|---|---|---|---|
| `/` LandingPage | Tải siteContent, sản phẩm và hai video nổi bật từ fixtures/context | `GET /content/site`, `GET /products?limit=...`, `GET /stream?tab=home` | Công khai; chỉ đặt thứ tự video nổi bật rõ ràng/có thể cấu hình nếu được yêu cầu. Canvas/tài nguyên tĩnh vẫn ở frontend. |
| `/about` AboutEditorialChronicle | Hồ sơ, thành tựu, sự kiện mới nhất, tin tức, liên hệ/mạng xã hội | `GET /content/site`, `/content/achievements`, `/content/events`, `/content/news` | Bản ghi đã xuất bản, công khai; giữ nguyên tên trường đa ngôn ngữ hiện tại. |
| `/events` | Các tab tất cả/sự kiện/tin tức, sắp xếp mới nhất trước | `GET /content/events`, `GET /content/news` | Công khai; sắp xếp theo ngày; danh sách hiện tại còn nhỏ. |
| `/events/:eventId`, `/events/news/:newsId` | Trang chi tiết và nội dung liên quan | Các lệnh `GET` công khai tương ứng, kèm danh sách nếu cần liên kết nội dung liên quan | Trả 404 nếu không tìm thấy hoặc đã lưu trữ. |
| `/stream` StreamPage | Tiêu đề kênh, tab, tìm theo tiêu đề, chip danh mục, liên kết ngoài | `GET /stream?tab=&q=&category=&pageToken=` | Công khai và chỉ đọc. Giao diện cần có trạng thái đang tải/lỗi/dữ liệu cũ; không có thao tác tải lên/chỉnh sửa. |
| `/shop` ShopPage | Chip danh mục/danh sách sản phẩm | `GET /products?category=&page=&limit=` | Công khai; dùng enum danh mục hiện tại; máy chủ trả price, discountPrice, effectivePrice đã tính, stock và images. |
| `/shop/:productId` | Chi tiết/thư viện ảnh, số lượng, thêm vào giỏ/mua ngay | `GET /products/:id`; giỏ hàng vẫn lưu cục bộ | Tồn kho hiện tại chỉ dùng làm thông tin tham khảo. |
| CartDrawer | Cập nhật/xóa/tạm tính | Không gọi API | Lưu ở trạng thái cục bộ; tạm tính chỉ để tham khảo. Checkout mới là kết quả chính thức. |
| `/checkout` form submit | Gửi biểu mẫu họ tên, điện thoại, email, tỉnh, phường, địa chỉ đường | `POST /orders/checkout` (khi tiếp tục đến bước QR) | Khách/khách hàng; máy chủ xác thực dữ liệu, nhận ID sản phẩm/số lượng, tính tổng VND, giữ tồn kho và trả đơn hàng cùng hướng dẫn thanh toán. Giao diện cần lưu ID/mã tham chiếu được trả về; không tự tính tổng tiền. |
| Nút xác nhận ở bước QR | “Tôi đã chuyển khoản” | `POST /orders/:id/payment-submissions` | Cookie giới hạn theo đơn của khách hoặc quyền sở hữu của thành viên. Chỉ ghi nhận báo cáo; trạng thái vẫn là pending_verification. Không tin số tiền do phía gọi gửi lên. |
| Màn hình xác nhận checkout | Hiển thị ID đơn, trạng thái thanh toán, ghi chú giao hàng | Phản hồi từ checkout/gửi báo cáo; tùy chọn `GET /orders/:id` | Khách cần cookie truy cập đơn hoặc là thành viên sở hữu đơn. Tránh hiển thị toàn bộ địa chỉ trên màn hình thành công. |
| Nút Google tại `/account` | Đăng nhập demo cố định hiện tại | Điều hướng đến `GET /auth/google` và xử lý chuyển hướng callback | Google OIDC; khi thành công sẽ đặt cookie bảo mật. Sau đó giao diện gọi `/auth/me`. Bổ sung route trả lỗi. |
| Biểu mẫu email tại `/account` | Các luồng đăng nhập/đăng ký giả lập hiện tại | `POST /auth/login`, `POST /auth/register` | Có thể bật email/mật khẩu thật. Cần xác thực mật khẩu, thông báo lỗi chung và không lưu thông tin đăng nhập trong localStorage. |
| Hồ sơ/danh sách/chi tiết đơn tại `/account` | Hiện tìm dữ liệu cục bộ theo ID/email | `GET /auth/me`, `GET /me/orders`, `GET /orders/:id` | Khách hàng chỉ nhận đơn của chính họ. Không cấp quyền truy cập đơn khách chỉ dựa trên email. |
| Tổng quan `/mika-studio-admin` | Số liệu hiện tại/số đơn mới/tồn kho | `GET /admin/overview` | Chỉ quản trị viên. Cần xác định “doanh thu” là tổng phụ sản phẩm đã thanh toán; giao diện hiện tính cả đơn chưa hủy nên cần sửa hoặc gắn nhãn. |
| Quản trị > Nội dung | Lưu trang/Giới thiệu; CRUD tin tức/thành tựu/sự kiện | `GET/PUT /admin/content/site`; các đường dẫn CRUD bộ sưu tập trong thiết kế API | Chỉ quản trị viên; xác thực cả hai ngôn ngữ, ngày/trạng thái và URL. Lưu trữ bản ghi công khai thay vì xóa cứng. |
| Quản trị > Sản phẩm | Tạo/sửa/xóa, tăng giảm tồn kho | Các endpoint sản phẩm quản trị và `POST .../inventory-adjustments` | Chỉ quản trị viên; thay đổi tồn kho cần lý do và nhật ký kiểm toán. Lưu trữ sản phẩm để giữ snapshot. |
| Quản trị > Đơn hàng | Danh sách/chi tiết/cập nhật trạng thái và thanh toán | `GET /admin/orders`; `PATCH /admin/orders/:id/status`; `POST /admin/orders/:id/payment-verification` | Chỉ quản trị viên; dùng lệnh riêng, kiểm tra chuyển trạng thái và ghi lý do kiểm toán. Không hiển thị “đã thanh toán” như một lựa chọn trạng thái tùy ý. |
| Quản trị > Khách hàng | Danh sách/chi tiết/lịch sử mua hàng | `GET /admin/customers`, `GET /admin/customers/:id` | Chỉ quản trị viên; hạn chế dữ liệu cá nhân trong danh sách; không cấp quyền truy cập đơn khách bằng cách khớp email. |
| Đặt lại dữ liệu demo quản trị | Đặt lại trạng thái giả lập trong localStorage | Không có endpoint production | Chỉ dùng để đặt lại dữ liệu mẫu trong môi trường phát triển; không biến thành endpoint xóa dữ liệu công khai. |

## Các hợp đồng quan trọng

### 1. Đăng nhập Google

Bắt đầu bằng cách điều hướng trình duyệt đến `GET /api/v1/auth/google`. Backend tạo state/nonce, chuyển hướng đến Google rồi xác thực callback. Backend đặt cookie HttpOnly và chuyển hướng về route tài khoản React đã cấu hình. Sau đó frontend gọi `GET /api/v1/auth/me` kèm thông tin xác thực. Khi thất bại, người dùng được chuyển về route lỗi đã cấu hình cùng mã lỗi không nhạy cảm. Không gửi Google access token hoặc vai trò từ React.

### 2. Danh sách sản phẩm

Yêu cầu: `GET /api/v1/products?category=prints&page=1&limit=20&sort=createdAt&order=desc`.

Phản hồi:

    {
      "data": [{
        "id": "...", "category": "prints",
        "name": {"vi": "...", "en": "..."},
        "description": {"vi": "...", "en": "..."},
        "price": 150000, "discountPrice": null, "effectivePrice": 150000,
        "stock": 30, "images": ["/mock/merch-print.jpg"], "dimensions": "..."
      }],
      "meta": {"page": 1, "limit": 20, "total": 1, "pages": 1}
    }

### 3. Chi tiết sản phẩm

Yêu cầu: `GET /api/v1/products/:id`. Phản hồi là một Product DTO có cùng trường, không có audit actor, __v hoặc metadata cơ sở dữ liệu. Sản phẩm đã lưu trữ/không xác định trả về `404`.

### 4. Thao tác giỏ hàng

Không có endpoint giỏ hàng. Trình duyệt lưu `[{ productId, quantity }]`. Checkout chỉ gửi các giá trị này. Cách làm này giữ được giỏ hàng khách hiện tại mà không tự bổ sung tính năng đồng bộ giữa nhiều thiết bị.

### 5. Checkout/tạo đơn hàng

Header yêu cầu: Idempotency-Key là UUID ngẫu nhiên tạo một lần cho mỗi lần gửi; gửi thông tin xác thực nếu khách hàng đã đăng nhập và X-Guest-Order-Key là chuỗi ngẫu nhiên có độ entropy cao nếu là khách. Dùng lại cả hai khóa khi thử lại cùng yêu cầu sau timeout mạng; giữ guest key trong state tạm của client đến khi checkout hoàn tất, không lưu vào localStorage bền vững. API cấp quyền truy cập đơn của khách trong cookie HttpOnly giới hạn theo đơn. Body yêu cầu:

    {
      "items": [{"productId": "...", "quantity": 2}],
      "customer": {"name": "Minh Anh Nguyen", "phone": "0912345678", "email": "you@example.com"},
      "shippingAddress": {
        "province": "TP. Hồ Chí Minh", "ward": "Phường Bến Nghé",
        "addressDetail": "42 Lê Lợi", "deliveryMethod": "standard"
      }
    }

Máy chủ bỏ qua tổng tiền/giá không được phép (DTO nghiêm ngặt sẽ từ chối chúng), tự tính giá mỗi sản phẩm sau giảm giá và tổng phụ, tạo snapshot bất biến, đồng thời trừ tồn kho trong một giao dịch. Phản hồi có `expiresAt` do máy chủ đặt sau 15 phút cùng payment instructions. FE hiển thị đồng hồ đếm ngược; nếu đơn vẫn unpaid khi hết hạn, BE hủy đơn và hoàn tồn trong giao dịch. Báo chuyển khoản trước hạn chuyển đơn sang pending verification để Mika đối soát. Khách được cấp cookie HttpOnly giới hạn theo đơn; quyền thành viên lấy từ phiên đăng nhập. Không hiển thị hướng dẫn thanh toán nếu chưa có cấu hình ngân hàng thật.

Form địa chỉ tải danh sách 34 tỉnh/thành từ `diachiviet.com/api/v1/tinh.json`; sau khi chọn tỉnh, FE tải danh sách phường/xã tương ứng từ `xa/{slug}.json`. Tên đơn vị được gửi và lưu trong snapshot địa chỉ đơn hàng; danh sách đã tải được cache trong trình duyệt và có ghi nguồn CC BY 4.0 cạnh trường chọn.

Đồng hồ bắt đầu khi khách gửi thông tin và backend tạo đơn. Thêm hàng vào giỏ chỉ lưu giỏ cục bộ, không tạo đơn, giữ tồn hay bắt đầu hạn 15 phút.

### 6. Trạng thái thanh toán / khách tự báo

Yêu cầu: `POST /api/v1/orders/:id/payment-submissions` với nội dung rỗng và quyền sở hữu trong phạm vi đơn. Phản hồi có payment.status = pending_verification, buyerReportedAt và expectedAmount. API không nhận số tiền, mã giao dịch hoặc trạng thái paid từ trình duyệt. Gọi lặp lại sẽ trả trạng thái hiện tại.

Xác minh của quản trị viên: `POST /api/v1/admin/orders/:id/payment-verification` với body `{ "amountPaid": 550000, "transactionReference": "bank-reference", "note": "Đã đối soát với sao kê" }`. Nếu số tiền không khớp, trả `409 PAYMENT_AMOUNT_MISMATCH` và giữ trạng thái chờ. Lệnh thành công ghi người xác minh, thời gian và mục kiểm toán.

### 7. Lịch sử đơn hàng khách hàng

Yêu cầu: `GET /api/v1/me/orders?page=1&limit=20`; cần có phiên đăng nhập. Phản hồi chỉ gồm đơn có userId trùng với ID người dùng trong phiên. Không lọc theo email do request cung cấp. Khách dùng cookie riêng của đơn được đặt khi checkout; cookie chỉ cho phép xem đơn tương ứng và không thể xác minh thanh toán.

### 8. Quản lý sản phẩm của quản trị viên

Ví dụ yêu cầu tạo: `POST /api/v1/admin/products` với body `{ "category":"standee", "name":{"vi":"...","en":"..."}, "description":{"vi":"...","en":"..."}, "price":260000, "stock":24, "images":["/mock/merch-standee.jpg"] }`. Discount, dimensions và accent tag là tùy chọn. Backend từ chối giá/tồn kho âm hoặc không nguyên và discount >= giá gốc. Cập nhật dùng `PATCH /admin/products/:id`; nút xóa sẽ chuyển thành lưu trữ (`DELETE` trả JSON trạng thái), không xóa dữ liệu.

### 9. Quản lý đơn hàng của quản trị viên

`GET /admin/orders?fulfillmentStatus=pending&paymentStatus=pending_verification&page=1&limit=20` trả DTO danh sách vận hành. `PATCH /admin/orders/:id/status` dùng body `{ "status":"packing", "reason":"Đã đóng gói để giao hàng" }`. Bước chuyển không hợp lệ trả 409. Xác minh thanh toán là lệnh riêng; không cập nhật chung payment status.

### 10. Quản lý khách hàng của quản trị viên

`GET /admin/customers?page=1&limit=20` trả các trường an toàn `{ id, name, email, phone, role, createdAt, orderCount, paidSubtotal }`. Endpoint chi tiết có thể trả tóm tắt đơn hàng theo trang. Bảo vệ cả hai endpoint bằng admin guard; không để lộ password hash, refresh hash hoặc guest token.

## Các thay đổi frontend cần có để tích hợp

1. Thay các phương thức thay đổi dữ liệu nghiệp vụ trong context bằng lệnh gọi API; giữ chủ đề/ngôn ngữ/giỏ hàng cục bộ.
2. Bổ sung trạng thái đang tải/lỗi/dữ liệu cũ cho API, gồm cả tình huống nội dung công khai hoặc YouTube không khả dụng.
3. Tạo đơn khi chuyển sang bước QR; dùng QR/mã tham chiếu máy chủ trả về thay cho giá trị tự tạo cục bộ; ghi nhận báo cáo của người mua ở nút cuối.
4. Bổ sung hỗ trợ CSRF/thông tin xác thực và xóa đăng nhập giả lập/dữ liệu điền sẵn demo.
5. Bổ sung phân trang phía máy chủ cho dữ liệu không giới hạn và đổi điều khiển trạng thái thành các thao tác rõ ràng.
6. Sửa chỉ số doanh thu tổng quan thành tổng phụ sản phẩm đã thanh toán; tổng phụ đơn hàng chưa bao gồm phí vận chuyển.
