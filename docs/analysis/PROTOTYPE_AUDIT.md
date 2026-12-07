# Kiểm tra prototype

**Cơ sở bằng chứng:** mã React trong frontend/src/ và bản mô tả dự án PROJECT_BRIEF.md. Các nhận định được gắn nhãn Đã xác nhận (được triển khai hoặc nêu trực tiếp), Suy luận (ánh xạ hợp lý), Đề xuất (lựa chọn backend) hoặc Chưa rõ (cần quyết định vận hành). Đây là báo cáo kiểm tra prototype trong repository, không khẳng định hệ thống đã sẵn sàng production.

## Cấu trúc kho mã và cách triển khai

- Đã xác nhận: React source trong frontend/src/ và bản mô tả PROJECT_BRIEF.md. Các nhận định được gắn nhãn Đã xác nhận (được triển khai hoặc nêu trực tiếp), Suy luận (ánh xạ hợp lý), Đề xuất (lựa chọn backend) hoặc Chưa rõ (cần quyết định vận hành). Đây là kiểm tra prototype có trong kho mã, không khẳng định hệ thống đã sẵn sàng production.
- Đã xác nhận: Vite + React 19 + TypeScript + React Router. Các route khai báo trong frontend/src/app/App.tsx: /, /about, /events, /events/news/:newsId, /events/:eventId, /stream, /shop, /shop/:productId, /checkout, /account và /mika-studio-admin. Route không xác định sẽ hiển thị trang chủ.
- Đã xác nhận: Frontend prototype chưa có API client, xác thực phía server hoặc lời gọi API bên ngoài. Kho mã hiện có NestJS API riêng trong backend/, nhưng frontend chưa kết nối. Script của frontend gồm dev, build, typecheck và preview.
- Đã xác nhận: AppContext khởi tạo dữ liệu nghiệp vụ từ mockContent.ts và mockShop.ts trong frontend/src/shared/data/, giữ trong React state và lưu toàn bộ state demo có thể thay đổi vào localStorage với khóa shironemika_prototype_v3. Giao diện và ngôn ngữ dùng khóa riêng. Dữ liệu chỉ thuộc trình duyệt, không chia sẻ và không phải nguồn dữ liệu có thẩm quyền.
- Đã xác nhận: mockStream.ts có 12 bản ghi video/short/live/playlist viết cứng. Tiêu đề, lượt xem, ngày, thumbnail và nhiều URL là fixture; trang stream không gọi YouTube. Một URL video có dạng placeholder quen thuộc. Không nhập các bản ghi này như dữ liệu YouTube đã xác minh.
- Đã xác nhận: mockLocations.ts chứa một nhóm tự viết gồm tám tên tỉnh/thành và phường mẫu. File không gọi API địa giới hành chính được nhắc trong bản mô tả.

## Nhận xét về trang và quy trình

| Khu vực / source | Hành vi prototype hiện có | Hàm ý/trạng thái backend |
|---|---|---|
| Trang chủ — frontend/src/features/home/pages/LandingPage.tsx | Đọc hero, giới thiệu, liên kết mạng xã hội và thông tin nhân vật có thể chỉnh sửa từ siteContent; liên kết tới Giới thiệu, Stream và Cửa hàng; hiển thị hai fixture stream đầu tiên và nội dung sản phẩm. Phần lớn hiệu ứng 3D/canvas là mã trình bày. | Cung cấp một tài liệu nội dung công khai cùng tóm tắt sản phẩm/video. Giữ hiệu ứng, ngôn ngữ và giao diện phía client. CMS chỉnh sửa nội dung đã xác nhận; thứ tự video nổi bật hiện chỉ là fixture. |
| Giới thiệu — frontend/src/features/about/pages/AboutPage.tsx, frontend/src/features/about/components/* | Trang ghép từ các phần biên tập; đọc hồ sơ, mục tiêu, định hướng, cột mốc và tin/sự kiện mới nhất từ context. Liên kết mạng xã hội và email là liên kết hoặc thao tác sao chép. | Hồ sơ, thành tựu, sự kiện và tin tức là các loại nội dung CMS. Hình mock cục bộ vẫn là tài nguyên tĩnh trừ khi có yêu cầu lưu trữ/tải lên được duyệt. |
| Sự kiện/tin tức — frontend/src/features/events/pages/EventsPage.tsx, EventDetailPage.tsx | Lọc tab qua query URL, sắp xếp sự kiện/tin tức theo ngày, hiển thị chi tiết và nội dung liên quan từ context. ID không tồn tại hiển thị trạng thái không tìm thấy. | Cần API đọc danh sách/chi tiết công khai và CRUD admin. Ngày/danh mục/trạng thái/nội dung đa ngôn ngữ là trường giao diện. Chưa có phân trang hoặc trạng thái tải API. |
| Stream — frontend/src/features/stream/pages/StreamPage.tsx | Có tab Home/Videos/Shorts/Live/Playlists; tìm tiêu đề theo ngôn ngữ đang chọn; lọc danh mục phía client; trạng thái không có kết quả; liên kết ra YouTube. Metadata kênh viết cứng. Chưa có trạng thái tải/lỗi/phân trang/sắp xếp. | Chỉ tích hợp đọc dữ liệu, không quản trị stream. API/cache cần cung cấp metadata chính xác và giữ liên kết ngoài. Nhãn danh mục là taxonomy fixture; chưa có phân loại tự động từ thumbnail. |
| Cửa hàng — frontend/src/features/shop/pages/ShopPage.tsx, ProductDetailPage.tsx | Có bảy sản phẩm vật lý từ fixture và bốn danh mục cố định; lọc theo danh mục; trang chi tiết có chọn ảnh, giới hạn số lượng, thêm giỏ/mua ngay và sản phẩm liên quan. Tồn/giá/giảm giá đọc từ state cục bộ. Chưa có tìm kiếm hoặc sắp xếp. | Cần endpoint danh sách/chi tiết công khai; danh mục vẫn là enum. Model hiện chưa có biến thể. Backend phải kiểm tra giá, giảm giá và tồn khả dụng. |
| Giỏ hàng — frontend/src/shared/context/AppContext.tsx, frontend/src/shared/components/CartDrawer.tsx | Giỏ cục bộ theo product ID; số lượng giới hạn theo tồn cục bộ; trình duyệt tính tạm tính theo giá áp dụng; giỏ lưu cùng localStorage. Không có giỏ phía server cho khách/tài khoản. | Giữ giỏ phía client cho prototype. Checkout chỉ gửi product ID và số lượng; server đọc lại giá/tồn danh mục. Giá trong giỏ chỉ để hiển thị, không được tin cậy. |
| Checkout/thanh toán — frontend/src/features/checkout/pages/CheckoutPage.tsx | Bắt buộc tên, điện thoại, email, tỉnh, phường và địa chỉ; kiểm tra điện thoại 9–11 chữ số và email cơ bản. Chỉ có phương thức standard; phí giao hàng thỏa thuận sau và không cộng vào tạm tính. QR, tên Vietcombank, số tài khoản, nội dung chuyển khoản và tạm tính đều là dữ liệu mẫu. Nút “Tôi đã chuyển khoản” tạo đơn, đặt pending_verification, trừ tồn cục bộ, lưu lời báo của khách và xóa giỏ; không xác minh tiền. | Cần tạo đơn bền vững, tính tiền ở server, tạo mã tham chiếu/hướng dẫn thanh toán duy nhất từ thông tin thụ hưởng đã cấu hình, giữ/trừ tồn nguyên tử; nút của khách chỉ là lời báo. Mika xác nhận thủ công là luồng kết toán đã được xác nhận. Không dùng QR/tài khoản mẫu hiện tại khi chạy thật. |
| Tài khoản — frontend/src/features/account/pages/AccountPage.tsx, frontend/src/shared/context/AppContext.tsx | Nút Google đăng nhập vào một khách demo cố định. Đăng nhập email tra cứu email mẫu và bỏ qua mật khẩu; đăng ký lưu tên/email/điện thoại nhưng không lưu mật khẩu. Đơn lọc theo mock user ID hiện tại hoặc email trùng. | Hai cách đăng nhập đều chưa phải xác thực. Triển khai Google OIDC và hash mật khẩu thật nếu giữ email/mật khẩu. Chỉ trả đơn của người đã đăng nhập; email Google đã xác minh có thể hỗ trợ yêu cầu nhận đơn khách vãng lai, nhưng quy trình chưa được quyết định. |
| Admin — frontend/src/features/admin/pages/AdminPage.tsx, frontend/src/features/admin/components/* | Route chưa được bảo vệ. Các tab gồm tổng quan, CMS, sản phẩm, đơn và khách hàng. Thao tác chỉ cập nhật localStorage. Có CRUD sản phẩm, tăng/giảm tồn, CRUD nội dung trang chủ/giới thiệu/tin/thành tựu/sự kiện; select cho phép đổi tùy ý trạng thái đơn/thanh toán; danh sách khách chỉ đọc. Đặt lại dữ liệu demo sẽ xóa state trình duyệt. | Mọi route admin cần quyền server. Bổ sung quy tắc chuyển trạng thái và audit tồn/thanh toán. Sản phẩm được đơn lịch sử tham chiếu cần lưu trữ thay vì xóa. Tổng quan hiện cộng tạm tính đơn chưa hủy kể cả chưa trả tiền, nên không phải doanh thu kế toán. |

## Phân loại dữ liệu

| Dữ liệu | Nguồn hiện tại | Cách xử lý khi chạy production |
|---|---|---|
| Hero/giới thiệu/hồ sơ/liên kết mạng xã hội | initialSiteContent, state trình duyệt có thể thay đổi | Một tài liệu nội dung site trong MongoDB, được quản trị viên quản lý và hỗ trợ nhiều ngôn ngữ. |
| Tin tức, thành tựu, sự kiện | Mảng dữ liệu giả lập, state trình duyệt có thể thay đổi | Các collection nội dung riêng, gọn nhẹ, phục vụ đọc công khai và CRUD quản trị. |
| Sản phẩm và tồn kho | initialProducts, state trình duyệt có thể thay đổi | Collection sản phẩm MongoDB; cập nhật tồn kho nguyên tử. Ảnh sản phẩm là URL/đường dẫn, không lưu binary. |
| Giỏ hàng | localStorage của trình duyệt | Giữ ở client trong thời gian ngắn; gửi ID/số lượng để máy chủ tính checkout chính thức. |
| Hồ sơ khách hàng và đơn hàng | Mảng dữ liệu giả lập, state trình duyệt có thể thay đổi | MongoDB users, orders và bản ghi xác minh thanh toán. Không đưa danh tính/đơn hàng demo vào dữ liệu khởi tạo production. |
| Stream/kênh | Mảng/đối tượng dữ liệu giả lập | YouTube Data API là nguồn; lưu cache tạm trong Redis cùng thông tin độ mới, không thuộc quyền sở hữu của admin hoặc MongoDB. |
| Giao diện, ngôn ngữ, tab/tìm kiếm đang chọn | Chỉ lưu ở trình duyệt/client | Tiếp tục lưu phía client. |
| Địa chỉ | Mảng cục bộ chưa đầy đủ | Chỉ dùng bộ dữ liệu/nhà cung cấp hành chính được duy trì sau khi chọn nguồn và người chịu trách nhiệm cập nhật. |

## Khoảng trống và điểm chưa nhất quán cần xử lý khi tích hợp

1. Trang tài khoản yêu cầu mật khẩu nhưng đăng nhập mẫu bỏ qua, đăng ký mẫu không lưu mật khẩu.
2. Admin truy cập công khai trong prototype, chưa có xác thực hoặc phân quyền.
3. QR ngân hàng được tạo có chủ ý dưới dạng hoa văn, không quét thanh toán được; thông tin thụ hưởng hiển thị được đánh dấu là mock.
4. Trạng thái fixture phân biệt lời báo chuyển tiền và thanh toán đã xác minh, nhưng dropdown admin cho phép đặt tùy ý trạng thái thanh toán/đơn mà không có lý do audit hay quy tắc chuyển trạng thái.
5. Tổng đơn không gồm phí giao hàng vì Mika thỏa thuận riêng. Checkout chỉ là tạm tính hàng hóa, không phải tổng tiền giao tận nơi hay tiền trừ thẻ.
6. Prototype trừ tồn khi tạo đơn nhưng không có bảo vệ đồng thời, thời hạn hoặc hoàn tồn khi hủy.
7. Hồ sơ khách vãng lai được thêm vào danh sách khách bằng email; việc liên kết tài khoản sau đó thực chất chỉ so khớp email, không chứng minh người dùng sở hữu hộp thư.
8. Lịch sử đơn demo và fixture YouTube không phải dữ liệu production; không đưa chúng vào dữ liệu khởi tạo production.

## Các quyết định cần tiếp tục xem xét

- Đề xuất: modular monolith, NestJS REST API, Mongoose, một cơ sở dữ liệu MongoDB, giỏ React lưu phía client.
- Đề xuất: Google OAuth Authorization Code và email/mật khẩu tùy chọn, dùng một mô hình role customer/admin; không tạo role quản lý riêng vì bản mô tả chỉ nêu Mika là người quản lý.
- Đề xuất: nhúng bản chụp bất biến của sản phẩm, khách và giao hàng vào mỗi đơn; tách xác minh thanh toán khỏi trạng thái xử lý đơn.
- Chưa rõ: YouTube channel ID/API credentials thật, OAuth client, bên thụ hưởng và nhà cung cấp QR, cách nhận đơn khách vãng lai, thời hạn giữ hàng chưa thanh toán, host production, origin frontend được phép, thông tin người gửi email và người phụ trách sao lưu/lưu giữ dữ liệu.
