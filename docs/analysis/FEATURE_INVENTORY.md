# Danh mục tính năng

Chú giải: **UI** = giao diện/tương tác đã triển khai; **Logic** = logic prototype hoạt động; **Mock** = mô phỏng hoặc dùng dữ liệu mẫu; **Backend** = trách nhiệm phía máy chủ/API, mức triển khai và tích hợp frontend khác nhau theo từng tính năng. Hành vi frontend đã xác nhận dựa trên frontend/src/ hoặc PROJECT_BRIEF.md.

| ID | Tính năng | Vai trò | Hiện trạng | Căn cứ/khoảng trống | Phạm vi backend |
|---|---|---|---|---|---|
| F-01 | Trang chủ/hồ sơ/liên kết mạng xã hội | Khách | Giao diện + dữ liệu giả lập cục bộ | LandingPage.tsx, frontend/src/shared/context/AppContext.tsx; giá trị có thể sửa chỉ được lưu trong trình duyệt. | Đọc nội dung công khai; quản trị viên cập nhật. |
| F-02 | Giới thiệu/hồ sơ/lore | Khách | Giao diện + dữ liệu giả lập cục bộ | AboutEditorialChronicle.tsx; tài nguyên cố định được lưu cục bộ. | Đọc nội dung công khai; quản trị viên cập nhật. |
| F-03 | Tin tức, thành tựu, sự kiện | Khách, giao diện quản trị | Giao diện + logic CRUD trong localStorage | EventsPage.tsx, EventDetailPage.tsx, AdminContentManager.tsx. | Công khai để đọc; quản trị viên CRUD. |
| F-04 | Kênh/thư viện video YouTube | Khách | YouTube Data API, Redis cache, sync nền | StreamPage.tsx, `/api/v1/stream`; phân trang từ cache, stale/error/loading states. | Chỉ đọc, không lưu YouTube data trong MongoDB. |
| F-05 | Tìm video/lọc danh mục | Khách | Prototype phía client có hoạt động | Tìm theo tiêu đề bằng ngôn ngữ hiện tại; lọc danh mục/loại trong bộ nhớ. | API lọc/tìm kiếm và phân trang; giữ taxonomy ở mức đề xuất cho đến khi được phân loại. |
| F-06 | Danh mục/chi tiết sản phẩm | Khách | Giao diện + dữ liệu giả lập | Có bảy sản phẩm, bốn danh mục, không có biến thể. | API công khai để liệt kê/xem chi tiết. |
| F-07 | Giá/giảm giá/tồn kho sản phẩm | Khách, giao diện quản trị | Chỉ có logic cục bộ | Có hàm tính giá thực tế; giao diện không lưu dữ liệu bên ngoài trình duyệt. | Máy chủ quản lý giá trị và xác thực. |
| F-08 | Giỏ hàng | Khách/khách hàng | Trạng thái cục bộ có hoạt động | Thêm/cập nhật/xóa/giới hạn số lượng/tạm tính; lưu trong trình duyệt. | MVP không có collection giỏ hàng; máy chủ kiểm tra các dòng được gửi lên. |
| F-09 | Thông tin liên hệ/giao hàng khi checkout | Khách/khách hàng | Chỉ xác thực biểu mẫu | Danh sách tỉnh/phường tĩnh còn hạn chế; chưa đặt phí giao hàng. | Xác thực lại ở máy chủ; không tính phí giao hàng. |
| F-10 | Chuyển khoản ngân hàng bằng QR | Khách/khách hàng | QR và người thụ hưởng giả lập | Nút xác nhận chỉ ghi nhận lời báo đã chuyển khoản, không phải bằng chứng tài chính. | Cung cấp hướng dẫn đã cấu hình và xác minh thủ công. |
| F-11 | Tạo đơn/lịch sử đơn | Khách/khách hàng | Đơn giả lập cục bộ; giảm tồn cục bộ | Snapshot đơn chưa đầy đủ (tên và đơn giá; thiếu SKU/danh mục/giảm giá); không lưu trên máy chủ. | Đơn bền vững, idempotent; lịch sử giới hạn theo thành viên và quyền truy cập riêng của khách. |
| F-12 | Đăng nhập Google | Khách hàng | Đăng nhập demo cố định | Không chuyển hướng hoặc xác minh với Google. | Google OIDC, xác thực state và phiên đăng nhập. |
| F-13 | Đăng ký/đăng nhập email | Khách hàng | Tra cứu email/đăng ký giả lập | Bỏ qua trường mật khẩu và không lưu mật khẩu. | Có thể bật xác thực email/mật khẩu kèm hash an toàn. |
| F-14 | Danh sách/lịch sử khách hàng | Giao diện quản trị | Chỉ đọc các dòng giả lập | AdminCustomerManager.tsx; danh tính khách hàng bao gồm khách giả lập. | Danh sách/chi tiết được bảo vệ bằng quyền quản trị và truy cập đơn hàng. |
| F-15 | Quản lý sản phẩm | Giao diện quản trị | CRUD cục bộ, điều khiển tồn kho | Không có trường SKU, biến thể, tải ảnh hoặc trạng thái công khai/riêng tư tách khỏi sự tồn tại của sản phẩm. | CRUD, lưu trữ, điều chỉnh tồn kho có nhật ký kiểm toán. |
| F-16 | Quản lý đơn/thanh toán | Giao diện quản trị | Các lựa chọn cục bộ không giới hạn | Không có lý do, phân quyền, bằng chứng thanh toán, xác thực chuyển trạng thái hoặc thông báo. | Xác minh thanh toán riêng có kiểm toán và chuyển trạng thái xử lý theo quy tắc. |
| F-17 | Email gửi Mika | Bắt buộc theo bản mô tả | Chưa triển khai | Chưa có thư viện/dịch vụ/cấu hình email; không yêu cầu gửi email cho khách. | Thông báo đơn hàng cho chủ sở hữu; lưu trạng thái/nhật ký bền vững và quyết định chính sách thử lại. |
| F-18 | Tra cứu địa chỉ giao hàng | Được nhắc trong bản mô tả | Dữ liệu mẫu tĩnh, chưa đầy đủ | Không gọi API hành chính bên ngoài. | Cần chọn nhà cung cấp/bộ dữ liệu; tạo lớp adapter để tích hợp. |
| F-19 | Ngôn ngữ/giao diện | Khách/khách hàng/quản trị viên | Phía client đang hoạt động | Mặc định tiếng Việt; tiếng Anh và giao diện được lưu cục bộ. | Tiếp tục xử lý phía client; CMS lưu nội dung vi/en. |
| F-20 | Phân quyền quản trị | Quản trị viên | Chưa có | /mika-studio-admin hiện chỉ là một route. | Xác thực máy chủ + role guard; khởi tạo admin từ danh tính Google đã cấu hình. |

## Ngoài phạm vi triển khai này

Nhiều nhà bán, tài khoản người bán, đặt trước, biến thể sản phẩm, voucher, tích điểm, affiliate, chat, phát livestream/video, lên lịch stream, tải lên/quản lý video, tính phí vận chuyển hiển thị cho khách, checkout PayPal/thẻ, tự động đối soát ngân hàng, đổi/trả/hoàn tiền qua website và email gửi khách về đơn hàng.

## Cải tiến tương lai cần xác nhận

- Phân loại nội dung từ thumbnail và việc Mika có thể sửa nhãn hay không (bản mô tả cho phép nghiên cứu tự phân loại; prototype chỉ dùng danh mục mẫu).
- Cách nhận quyền truy cập đơn khách vãng lai sau khi tạo tài khoản.
- Tìm kiếm toàn bộ lịch sử kênh YouTube và tần suất làm mới.
- Nhà cung cấp dữ liệu địa chỉ và cách quản lý phiên bản tên tỉnh/phường tại Việt Nam.
- Chính sách hết hạn/giải phóng tồn kho giữ chỗ và xử lý checkout bị bỏ dở.
- Quy trình lưu trữ tài nguyên chính thức tải lên trong tương lai.
