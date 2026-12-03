# Quy tắc nghiệp vụ

| ID | Quy tắc | Căn cứ/trạng thái |
|---|---|---|
| BR-01 | Cửa hàng bán album, standee, tranh in và móc khóa; phạm vi hiện tại không có biến thể sản phẩm, đặt trước, chiến dịch giới hạn tồn kho, phiếu giảm giá hoặc nhiều nhà bán. | Đã xác nhận — PROJECT_BRIEF.md, dữ liệu sản phẩm mẫu. |
| BR-02 | Mỗi sản phẩm có một giá gốc và giá giảm tùy chọn. Giá giảm phải là số nguyên dương, thấp hơn giá gốc. | Cấu trúc dữ liệu đã xác nhận; kiểm tra nghiêm ngặt là đề xuất. |
| BR-03 | Máy chủ tính giá áp dụng, thành tiền từng dòng và tạm tính hàng hóa từ dữ liệu sản phẩm hiện tại. Tổng tiền phía client chỉ để hiển thị. | Yêu cầu từ prompt chính; cách triển khai là đề xuất. |
| BR-04 | Checkout hiện không hiển thị hay thu phí vận chuyển. Mika sẽ liên hệ người mua để thỏa thuận phí riêng. Không cộng phí vận chuyển vào số tiền thanh toán QR. | Đã xác nhận — giao diện Checkout và bản dịch. |
| BR-05 | Cho phép khách mua không cần tài khoản; bắt buộc có tên, số điện thoại Việt Nam, email, tỉnh/thành, phường/xã và địa chỉ chi tiết. | Đã xác nhận — biểu mẫu checkout và bản mô tả. |
| BR-06 | Prototype bỏ ký tự không phải số trong số điện thoại và nhận 9–11 chữ số; backend kiểm tra lại sau khi chuẩn hóa. | Hành vi prototype đã xác nhận; kiểm tra backend là đề xuất. |
| BR-07 | Giỏ hàng của người mua lưu cục bộ và có thể đã cũ. Checkout phải kiểm tra lại tình trạng sản phẩm và số lượng; số lượng là số nguyên dương có giới hạn. | Mô hình cục bộ đã xác nhận; quy tắc máy chủ an toàn là đề xuất. |
| BR-08 | Giỏ hàng gửi lên không được coi giá, mức giảm, tồn kho hay tổng tiền sản phẩm là dữ liệu đáng tin cậy. | Yêu cầu từ prompt chính. |
| BR-09 | Checkout thành công tạo đơn hàng với bản chụp lịch sử gồm tên sản phẩm, SKU, danh mục, nội dung sản phẩm đã chọn, đơn giá, giảm giá, số lượng, tạm tính và địa chỉ giao hàng. | Bản chụp được yêu cầu; bổ sung SKU/danh mục là đề xuất (prototype chưa có SKU). |
| BR-10 | Phương thức thanh toán là chuyển khoản ngân hàng thủ công qua QR; PayPal/thẻ nằm ngoài phạm vi. QR và thông tin tài khoản hiện hiển thị chỉ là dữ liệu mẫu. | Đã xác nhận — CheckoutPage.tsx, bản dịch và mô tả dự án. |
| BR-11 | Nút “đã chuyển khoản” của người mua chỉ ghi nhận lời báo của họ, không đánh dấu đã thanh toán. | Trạng thái hiện tại đã xác nhận là pending_verification; đây là ranh giới tin cậy bắt buộc. |
| BR-12 | Chỉ Mika xác nhận đã thanh toán sau khi đối chiếu giao dịch ngân hàng. Lưu số tiền dự kiến, số tiền nhận được, người/thời điểm xác nhận và mã giao dịch hoặc ghi chú bằng chứng. | Xác nhận thủ công đã xác nhận; các trường kiểm toán là đề xuất. |
| BR-13 | Trạng thái đơn hàng, thanh toán và xử lý giao hàng phải tách biệt. | Yêu cầu từ prompt chính; lựa chọn thiết kế. |
| BR-14 | Tồn kho không được âm. Checkout phải giữ tồn và tạo đơn một cách nguyên tử; điều chỉnh tồn kho của admin phải được ghi nhật ký. | Yêu cầu từ prompt chính; giao dịch cần replica set. |
| BR-15 | Prototype trừ tồn khi tạo đơn sau khi khách tự báo đã chuyển tiền; không hoàn tồn khi hủy. Thời điểm/hiệu lực giữ hàng và chính sách đơn chưa thanh toán khi chạy thật vẫn chưa rõ. Mức an toàn đề xuất: giữ/trừ tồn khi tạo đơn checkout và chỉ hoàn lại sau khi hủy/giải phóng hợp lệ. | Hành vi đã xác nhận + thời hạn chưa rõ + phương án đề xuất. |
| BR-16 | Chỉ chủ sở hữu được xem đơn của khách vãng lai hoặc tài khoản; email trùng khớp không đủ để cấp quyền truy cập. | Yêu cầu bảo mật; prototype hiện đối chiếu email và không an toàn. |
| BR-17 | Giao diện yêu cầu đăng nhập Google. Định danh nhà cung cấp đã xác minh được khóa theo Google subject; không lưu access token Google. | Giao diện mong muốn đã xác nhận; thiết kế OIDC là đề xuất. |
| BR-18 | Cách liên kết đơn khách vãng lai sau khi đăng ký Google chưa rõ. Không tự liên kết chỉ dựa trên email nếu chưa có quy trình xác nhận quyền sở hữu. | Câu hỏi còn mở trong bản mô tả. |
| BR-19 | Dữ liệu stream chỉ đọc từ YouTube; không có CRUD stream, tải lên, phát video nhúng hay lịch livestream. Thẻ nội dung dẫn ra YouTube. | Đã xác nhận từ bản mô tả và giao diện hiện tại. |
| BR-20 | Cần tìm kiếm và lọc theo danh mục/loại; prototype tìm theo tiêu đề và lọc cục bộ. Prototype chưa có phân trang hay sắp xếp. | Đã xác nhận từ source; phân trang backend là đề xuất hiệu năng. |
| BR-21 | Admin không tự biên tập thống kê kênh/video YouTube. Chỉ lưu cache nhằm tối ưu vận hành, kèm nguồn và thời điểm cập nhật. | Quyền sở hữu dữ liệu đã xác nhận; cache là đề xuất. |
| BR-22 | Xóa sản phẩm trên admin không được làm mất lịch sử đơn hàng. Lưu trữ sản phẩm và giữ nguyên bản chụp trong đơn. | Vòng đời dữ liệu đề xuất dựa trên yêu cầu lưu lịch sử đơn. |
| BR-23 | Email sau khi đặt hàng chỉ gửi cho Mika và chứa thông tin cần để xử lý đơn. | Bản mô tả đã xác nhận; người gửi/nhà cung cấp chưa rõ. |
| BR-24 | Website không xử lý quy trình hoàn tiền/đổi trả; các vấn đề này giải quyết qua liên hệ trực tiếp. | Đã xác nhận từ bản mô tả. |
| BR-25 | Ban đầu chỉ hỗ trợ một admin là Mika; phân quyền phải dựa trên allowlist/khởi tạo ở server, không qua đăng ký công khai. | Bản mô tả đã xác nhận; tài khoản Google cụ thể chưa rõ. |
| BR-26 | Nội dung CMS lưu tiếng Việt và tiếng Anh. Giao diện và lựa chọn ngôn ngữ chỉ lưu ở client. | Đã xác nhận từ kiểu dữ liệu mẫu và bản mô tả. |

## Các thông tin vận hành cần xác nhận trước khi phát hành

Trước khi nhận tiền thật, Mika cần cung cấp/xác nhận tên ngân hàng/BIN, số tài khoản và chủ tài khoản; duyệt nguồn tạo QR; quyết định thời hạn giữ hàng cho đơn chưa thanh toán; chọn địa chỉ gửi và thông tin SMTP; cấu hình Google OAuth client/redirect URI cùng email admin; cung cấp YouTube channel ID/API key; chọn nguồn dữ liệu địa chỉ; và duyệt domain/môi trường lưu trữ production. Không được dùng lại tài khoản chuyển khoản giả hiện tại.
