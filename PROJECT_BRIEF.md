# PROJECT BRIEF — SHIRONE MIKA OFFICIAL WEBSITE

**Version:** 1.0  
**Status:** Draft — Based on initial client meeting  
**Client:** Shirone Mika  
**Project Type:** VTuber Personal Website & E-commerce  
**Reference Websites:**
- https://www.rosuuri.com/
- https://vtuberhub.vn/vtuber/UCgbWEAdzyJvdTRHYscubh2g

---

## 1. Project Overview

### 1.1. Project Description

Xây dựng website chính thức cho Shirone Mika, một VTuber, nhằm tập trung hóa thông tin nhân vật, hoạt động trên YouTube và kinh doanh merchandise trên một nền tảng riêng.

Website kết hợp các mô hình:

- Personal Branding Website
- VTuber Content Hub
- E-commerce Website
- Content Management System (CMS)

### 1.2. Project Objectives

- Xây dựng website chính thức mang thương hiệu Shirone Mika.
- Giới thiệu thông tin nhân vật, thành tựu, sự kiện và định hướng hoạt động.
- Tự động tổng hợp nội dung từ kênh YouTube của Mika.
- Cung cấp cửa hàng trực tuyến để bán merchandise.
- Cho phép Mika tự quản lý toàn bộ nội dung, sản phẩm và đơn hàng.
- Hỗ trợ người dùng Việt Nam và tiếng Anh.
- Cung cấp trải nghiệm responsive trên desktop, tablet và mobile.

### 1.3. Target Users

| User | Description |
|---|---|
| Visitor | Người truy cập website, xem thông tin và nội dung của Mika |
| Customer | Người mua merchandise |
| Registered Customer | Khách hàng có tài khoản, có thể xem lịch sử đơn hàng |
| Manager | Shirone Mika, quản lý toàn bộ nội dung và hoạt động website |

---

## 2. Website Structure

Website bao gồm các khu vực chính:

1. Landing Page
2. About
3. Stream
4. Merchandise
5. Admin Dashboard

### 2.1. Landing Page

Landing Page là trang giới thiệu chính, thiết kế đơn giản và không có scroll.

Nội dung:
- Tên nhân vật Shirone Mika.
- Hình ảnh nhân vật (sẽ được cung cấp sau).
- Giới thiệu ngắn.
- Các icon liên kết đến những kênh mạng xã hội.
- Ba ô điều hướng:
  - About
  - Stream
  - Merchandise

### 2.2. About

Trang giới thiệu thông tin nhân vật và hoạt động của Mika.

Tham khảo layout:
https://www.rosuuri.com/info

Nội dung dự kiến:
- Hình ảnh nhân vật.
- Giới thiệu cơ bản.
- Thông tin nhân vật.
- Mục tiêu và định hướng hoạt động VTuber.
- Thông tin liên hệ.
- Các cột mốc và thành tựu.
- Event và Festival đã tham gia.
- News section.

News section sẽ được hoàn thiện và điều chỉnh sau.

Mika cần có khả năng tự thêm, sửa và xóa nội dung event, thành tựu và thông tin nhân vật thông qua Admin Dashboard.

### 2.3. Stream

Trang tổng hợp nội dung từ kênh YouTube của Mika.

**Mika không cần quản lý nội dung trang Stream. Dữ liệu được lấy tự động từ YouTube.**

Thông tin kênh:
- Channel Name: Shirone Mika
- Debut: 07/25/2023
- Subscribers: Khoảng 24.6K tại thời điểm trao đổi
- Last Active: Just now tại thời điểm trao đổi

Các thông tin như subscriber, trạng thái hoạt động và dữ liệu video cần lấy từ YouTube, không nhập thủ công.

#### Content Categories

Trang Stream có các mục tương tự YouTube:

- Home
- Videos
- Shorts
- Live
- Playlists

#### Video Information

Mỗi video card hiển thị:
- Thumbnail.
- Tiêu đề video.
- Số lượt xem.
- Ngày giờ đăng.
- Badge phân loại nội dung nếu có.

#### Functional Requirements

- Tự động lấy dữ liệu từ YouTube.
- Lấy cả video cũ từ lịch sử kênh.
- Hiển thị thông tin kênh.
- Tìm kiếm video theo tên.
- Lọc video theo loại nội dung.
- Có thể tự động phân loại nội dung dựa trên thumbnail.
- Khi nhấn vào video card, chuyển trực tiếp đến video tương ứng trên YouTube.
- Không phát livestream hoặc video trực tiếp trên website.
- Không hiển thị lịch livestream.
- Mika không cần chỉnh sửa nội dung trang này.

#### Data Classification

Có thể sử dụng thumbnail để nhận diện loại nội dung và gắn badge cho video.

Cơ chế phân loại, độ chính xác và khả năng chỉnh sửa nhãn cần được nghiên cứu và xác nhận trong giai đoạn phân tích kỹ thuật.

### 2.4. Merchandise

Cửa hàng trực tuyến dành cho merchandise chính thức của Shirone Mika.

Tham khảo phong cách cửa hàng Rosuuri.

#### Product Types

- Album
- Standee
- Prints
- Keychains

#### Product Characteristics

- Sản phẩm vật lý.
- Không có sản phẩm giới hạn.
- Không có pre-order.
- Sản phẩm không có nhiều phiên bản kích thước hoặc màu sắc.
- Mika cung cấp hình ảnh và mô tả sản phẩm.
- Mika tự quản lý tồn kho.
- Có thể cập nhật giá và thiết lập giảm giá.
- Không có voucher ở phiên bản hiện tại.

#### Product Management

Mika có thể:
- Thêm sản phẩm.
- Sửa sản phẩm.
- Xóa sản phẩm.
- Cập nhật giá.
- Cập nhật số lượng tồn kho.
- Thiết lập giảm giá.
- Theo dõi trạng thái hết hàng.

Hệ thống cần tự động cập nhật tồn kho khi có đơn hàng. Thời điểm trừ tồn kho cần được xác định trong giai đoạn phân tích nghiệp vụ.

#### Shopping Cart

- Khách hàng có thể thêm sản phẩm vào giỏ hàng.
- Có thể cập nhật số lượng.
- Có thể xóa sản phẩm khỏi giỏ hàng.
- Có thể tiến hành checkout.

#### Checkout

Khách hàng không bắt buộc phải đăng ký hoặc đăng nhập để mua hàng.

Thông tin khách hàng cần cung cấp:
- Họ và tên.
- Số điện thoại.
- Địa chỉ nhận hàng.
- Tỉnh/Thành phố.
- Phường/Xã.

Địa chỉ cần hỗ trợ lựa chọn thông qua dropdown và API cung cấp dữ liệu địa giới hành chính.

Delivery Method:
- Standard.
- Mika sẽ liên hệ khách hàng qua số điện thoại hoặc email để trao đổi về việc giao hàng.

Shipping Fee:
- Mika tính phí vận chuyển riêng với khách hàng.
- Phí vận chuyển không được tính tự động trong website ở phiên bản hiện tại.

#### Payment

Phương thức thanh toán hiện tại:

**Bank Transfer via QR Code**

Quy trình dự kiến:
1. Khách hàng hoàn tất checkout.
2. Website hiển thị mã QR thanh toán của Mika.
3. Khách hàng quét QR và chuyển khoản.
4. Mika xác nhận thanh toán.
5. Mika xác nhận đơn hàng và tiến hành xử lý giao hàng.

Mong muốn:
- Nếu khả thi, mã QR sẽ chứa sẵn số tiền thanh toán của đơn hàng.
- Khách hàng không cần nhập số tiền thủ công.

PayPal chưa nằm trong phạm vi phiên bản hiện tại.

Cơ chế xác nhận thanh toán và khả năng tự động đối soát ngân hàng cần được xác nhận trong giai đoạn phân tích kỹ thuật.

#### Order Management

- Mika xác nhận đơn hàng.
- Mika tự đóng gói và gửi hàng.
- Khách hàng không thể hủy đơn sau khi chuyển khoản.
- Không hỗ trợ đổi trả hoặc hoàn tiền trực tiếp trên website.
- Các vấn đề đổi trả và hoàn tiền được xử lý thông qua liên hệ riêng với Mika.

#### Customer Account

Khách hàng có thể:
- Đăng ký tài khoản.
- Đăng nhập bằng Google.
- Xem lịch sử đơn hàng.
- Xem lại thông tin đơn hàng.

Khách hàng vẫn có thể mua hàng với tư cách guest.

Cách liên kết đơn hàng guest với tài khoản Google khi khách đăng ký sau khi mua hàng cần được xác định trong giai đoạn phân tích nghiệp vụ.

---

## 3. Admin Dashboard

Admin Dashboard dành riêng cho Shirone Mika.

Mika là Manager duy nhất ở phiên bản hiện tại.

### 3.1. Content Management

Mika có thể:
- Thêm, sửa, xóa event.
- Thêm, sửa, xóa thành tựu.
- Cập nhật thông tin nhân vật.
- Chỉnh sửa nội dung Homepage.
- Chỉnh sửa nội dung About.
- Quản lý News section.

### 3.2. Product Management

Mika có thể:
- Thêm, sửa, xóa sản phẩm.
- Cập nhật giá.
- Cập nhật số lượng tồn kho.
- Thiết lập giảm giá.
- Quản lý trạng thái sản phẩm.

### 3.3. Order Management

Mika có thể:
- Xem danh sách đơn hàng.
- Xem chi tiết đơn hàng.
- Xác nhận đơn hàng.
- Cập nhật trạng thái thanh toán.
- Quản lý trạng thái đơn hàng.
- Quản lý lịch sử giao dịch.

### 3.4. Customer Management

Mika có thể:
- Xem danh sách khách hàng.
- Xem thông tin khách hàng.
- Xem lịch sử mua hàng.
- Xem lịch sử giao dịch.

### 3.5. Stream Management

Không cần chức năng quản lý nội dung Stream trong Admin Dashboard.

Dữ liệu Stream được lấy tự động từ YouTube.

---

## 4. Theme and Language

### 4.1. Color Palette

#### Starlight Mode — Light Mode

| Color | Hex | Usage |
|---|---|---|
| Snow Ice | #F0F5FF | 60% — Main background |
| Midnight Navy | #202A56 | 30% — Text, frames, contrast |
| Golden Star | #F7E4A4 | 10% — Accent |

#### Galaxy Mode — Dark Mode

| Color | Hex | Usage |
|---|---|---|
| Deep Nebula | #35234F | 60% — Main background |
| Snow Ice | #F0F5FF | 30% — Text and light surfaces |
| Golden Star | #F7E4A4 | 10% — Accent |

### 4.2. Theme Requirements

- Có thể chuyển đổi Light Mode và Dark Mode.
- Light Mode là theme mặc định.
- Sử dụng đúng bảng màu đã thống nhất.
- Thiết kế tương thích với cả hai chế độ.

### 4.3. Language Requirements

- Tiếng Việt.
- Tiếng Anh.
- Tiếng Việt là ngôn ngữ mặc định.

Phạm vi nội dung cần dịch và cách lưu lựa chọn ngôn ngữ sẽ được xác định trong giai đoạn phân tích.

---

## 5. UI/UX Requirements

### 5.1. Design References

- Rosuuri: phong cách thương hiệu cá nhân, bố cục portfolio và cửa hàng.
- VtuberVN: cách tổ chức thông tin VTuber và nội dung kênh.

### 5.2. Design Direction

- Giữ phong cách thiết kế tương tự Rosuuri.
- Sử dụng bảng màu Starlight Mode và Galaxy Mode.
- Tập trung vào hình ảnh nhân vật và nhận diện thương hiệu.
- Giao diện đơn giản, dễ sử dụng.
- Responsive trên desktop, tablet và mobile.

### 5.3. Interactive Effects

- Có hiệu ứng lấp lánh khi người dùng nhấn chuột.
- Hình ảnh nhân vật sẽ được cung cấp sau.

Chi tiết hiệu ứng và phạm vi áp dụng sẽ được xác định trong giai đoạn thiết kế UI/UX.

---

## 6. Email and Notifications

Khi có đơn hàng, hệ thống gửi email chứa toàn bộ thông tin đơn hàng đến email của Mika.

Khách hàng không cần nhận email thông báo đơn hàng ở phiên bản hiện tại.

Sau khi đặt hàng thành công, website hiển thị thông báo xác nhận đặt hàng thành công trên giao diện.

Email của Mika cần chứa các thông tin cần thiết để xử lý đơn hàng, bao gồm thông tin khách hàng, sản phẩm, số lượng, tổng tiền và trạng thái thanh toán.

---

## 7. Technical and Operational Requirements

Các yêu cầu sau chưa được xác nhận:

- Domain và quyền sở hữu domain.
- Hosting hoặc server.
- Môi trường staging và production.
- Chi phí hosting, database và các dịch vụ bên thứ ba.
- Yêu cầu tốc độ tải trang.
- SEO.
- Google Analytics hoặc công cụ thống kê.
- Bảo mật, chống spam và bot.
- Backup và khôi phục dữ liệu.
- Người chịu trách nhiệm bảo trì.
- Trách nhiệm cập nhật khi API YouTube thay đổi.
- Yêu cầu về thời gian hoạt động của website.

Các quyết định kỹ thuật sẽ được đưa ra sau khi làm rõ những yêu cầu trên.

---

## 8. Project Delivery

### 8.1. Deliverables

- Website hoàn chỉnh.
- Website được triển khai trên môi trường production.
- Admin Dashboard.
- Tài liệu hướng dẫn sử dụng.
- Hỗ trợ sau triển khai.

### 8.2. Source Code

Mika không yêu cầu nhận source code.

### 8.3. Technical Documentation

Không yêu cầu tài liệu kỹ thuật để người khác tiếp tục phát triển dự án.

### 8.4. Hosting and Accounts

Không yêu cầu bàn giao tài khoản hosting và các tài khoản dịch vụ liên quan.

Quyền sở hữu và quản lý các tài khoản domain, hosting và dịch vụ bên thứ ba cần được xác nhận trước khi triển khai.

### 8.5. Post-deployment Support

Cần hỗ trợ sau triển khai.

Thời gian hỗ trợ, phạm vi bảo trì và thời gian bảo hành lỗi chưa được xác nhận.

---

## 9. Open Questions and Pending Decisions

Các vấn đề cần làm rõ trước khi bắt đầu triển khai:

### Business and Operations

- Domain và hosting.
- Ngân sách dự án.
- Deadline.
- Thời gian bảo hành và bảo trì.
- Quyền sở hữu tài khoản dịch vụ.

### YouTube Integration

- YouTube Data API và phương thức lấy dữ liệu.
- Cơ chế cập nhật dữ liệu.
- Giới hạn API.
- Cách phân loại nội dung video.
- Khả năng tự động phân loại dựa trên thumbnail.
- Cơ chế fallback khi API không hoạt động.

### E-commerce

- Cơ chế tạo QR thanh toán.
- Xác nhận thanh toán thủ công hay tự động.
- Thời điểm trừ tồn kho.
- Xử lý đơn hàng chưa thanh toán.
- Liên kết guest order với tài khoản Google.
- Chính sách và quy trình xác nhận đơn hàng.
- Cơ chế xử lý địa chỉ và dữ liệu địa giới hành chính.

### Content Management

- Chi tiết layout About.
- Nội dung News section.
- Cách quản lý bản dịch.
- Hình ảnh và tài nguyên nhân vật.
- Chi tiết hiệu ứng tương tác.

### Deployment and Maintenance

- Hosting và môi trường production.
- Backup và bảo mật.
- Người chịu trách nhiệm bảo trì.
- Quy trình hỗ trợ sau triển khai.
- Quyền quản lý domain và dịch vụ bên thứ ba.

---

## 10. Proposed Next Steps

1. Hoàn thiện Project Brief sau khi xác nhận các vấn đề còn thiếu.
2. Xác định phạm vi MVP và tiêu chí nghiệm thu.
3. Xây dựng User Flows cho các chức năng chính.
4. Thiết kế UI/UX cho Landing Page, About, Stream, Merchandise và Admin Dashboard.
5. Phân tích kiến trúc kỹ thuật và database.
6. Xây dựng backend và tích hợp các dịch vụ bên ngoài.
7. Phát triển frontend.
8. Kiểm thử toàn bộ các luồng người dùng và quản trị.
9. Triển khai production.
10. Bàn giao tài liệu hướng dẫn và hỗ trợ sau triển khai.

---

**Document Status:** Draft — Version 1.0

Tài liệu này phản ánh các yêu cầu đã được trao đổi ban đầu với khách hàng. Những nội dung chưa được xác nhận cần được làm rõ trước khi chốt phạm vi triển khai và kiến trúc kỹ thuật.