# Các collection và trường dữ liệu

Giá trị MongoDB _id mặc định là ObjectId nếu không ghi chú khác. createdAt và updatedAt là thời gian UTC. Các bảng mô tả thiết kế production; cột Ghi chú phân biệt trường đã xác nhận trong prototype với đề xuất cho backend.

## users (người dùng)

| Trường | Kiểu | Bắt buộc | Kiểm tra/ghi chú |
|---|---|---:|---|
| `_id` | ObjectId | Có | MongoDB tự sinh. |
| `name` | string | Có | Trim khoảng trắng; 1–120 ký tự. |
| `email` | string | Có | Trim, chuẩn hóa chữ thường, đúng định dạng email; duy nhất. |
| `phone` | string | Không | Có thể để trống; nếu có phải gồm 9–11 chữ số. Snapshot người mua tại checkout có phone bắt buộc riêng. |
| `role` | enum string | Có | customer hoặc admin; mặc định customer; không nhận từ DTO công khai. |
| `googleSubject` | string | Không | Google OIDC sub duy nhất, sparse; không dùng email. |
| `passwordHash` | string | Không | Chỉ lưu bcrypt hash; bắt buộc với đăng ký email/mật khẩu, bỏ trống với user chỉ đăng nhập Google. |
| `status` | enum string | Có | active hoặc disabled; mặc định active. |
| `createdAt`, `updatedAt` | Date | Có | Mongoose tự quản lý dấu thời gian. |

## sessions (phiên đăng nhập)

| Trường | Kiểu | Bắt buộc | Kiểm tra/ghi chú |
|---|---|---:|---|
| `userId` | ObjectId ref users | Có | Tham chiếu users, có index. |
| `refreshTokenHash` | string | Có | Hash duy nhất; refresh token thô chỉ nằm trong cookie HttpOnly. |
| `expiresAt` | Date | Có | TTL để dọn; mỗi lần dùng vẫn kiểm tra hết hạn trong ứng dụng. |
| `revokedAt` | Date/null | Không | Đặt khi logout/luân chuyển/phát hiện dùng lại. |
| `createdAt`, `lastUsedAt` | Date | Có | Thời gian UTC. |

## site_contents (singleton nội dung site)

| Trường | Kiểu | Bắt buộc | Kiểm tra/ghi chú |
|---|---|---:|---|
| `key` | string | Có | Luôn là default, duy nhất. |
| `heroEyebrow`, `heroTagline`, `heroStatusBadge`, `aboutIntro`, `aboutLoreTitle`, `aboutLore`, `aboutGoalsTitle`, `aboutGoals`, `aboutDirection` | `{ vi: string, en: string }` | Có | Bắt buộc có chuỗi ở từng ngôn ngữ, giới hạn độ dài. |
| `heroTitle`, `heroJapaneseName` | string | Có | Chuỗi có giới hạn độ dài. |
| `characterMeta` | embedded object | Có | Object nhúng gồm debutDate, birthday, height, oshiMark, fanName đa ngôn ngữ, languages, affiliation. |
| `contactEmail` | string | Có | Email đúng định dạng; địa chỉ .mock hiện tại chỉ dành cho demo. |
| `contactNote` | localized object | Có | Object đa ngôn ngữ, văn bản có giới hạn. |
| `socials` | embedded object | Có | Object nhúng; youtube, x, facebook, tiktok phải là URL hợp lệ. |
| `createdAt`, `updatedAt` | Date | Có | Dấu thời gian cập nhật của tài liệu singleton. |

## Tin tức / thành tựu / sự kiện

Các field dùng chung: _id, field đa ngôn ngữ, publishState enum draft|published|archived, createdBy/updatedBy ObjectId tham chiếu users, createdAt, updatedAt. API công khai chỉ truy vấn bản ghi published. Trạng thái xuất bản tách biệt với trạng thái lịch sử của sự kiện.

| Collection | Field bắt buộc bổ sung | Field tùy chọn | Kiểm tra |
|---|---|---|---|
| `news` | `date: Date`, `tag: LocalizedText`, `title: LocalizedText`, `summary: LocalizedText` | — | Các chuỗi đa ngôn ngữ không được để trống; ngày theo định dạng lịch ISO. Prototype không có trường thân bài tin tức, không tự tạo thêm trường này. |
| `achievements` | `date: Date`, `title`, `description` localized | `imageLabel`, `imageUrl` | URL tùy chọn phải dùng HTTP(S) hoặc đường dẫn cục bộ đã duyệt; văn bản có giới hạn độ dài. |
| `events` | localized `name`, `date`, localized `location`, `category` (`online|offline|festival`), `eventStatus` (`upcoming|completed`), localized `description` | `imageLabel`, `imageUrl` | Trạng thái sự kiện không phải trạng thái xuất bản. |

## products (sản phẩm)

| Trường | Kiểu | Bắt buộc | Kiểm tra/ghi chú |
|---|---|---:|---|
| `_id` | ObjectId | Có | Prototype dùng ID chuỗi; API ánh xạ thành id dạng chuỗi. |
| `sku` | string | Đề xuất | Đề xuất SKU chuẩn hóa, duy nhất cho thao tác admin; prototype chưa có. Chỉ để tùy chọn cho đến khi chủ shop cấp SKU. |
| category | enum | Có | Enum gồm albums, standee, prints và keychains; khớp với ProductCategory. |
| name, description | LocalizedText | Có | Bắt buộc có cả vi và en. |
| `price` | integer VND | Có | Số nguyên VND dương, nằm trong safe integer. |
| `discountPrice` | integer VND | Không | Số nguyên VND dương và thấp hơn price; DTO checkout không được đặt field này. |
| `stock` | integer | Có | Số nguyên không âm; là lượng có thể bán sau khi các đơn đang hoạt động đã giữ/trừ tồn. |
| `images` | string array | Có | Mảng URL/đường dẫn, ít nhất một phần tử và có giới hạn số lượng. Không nhúng binary. |
| `accentTag` | LocalizedText | Không | LocalizedText tùy chọn, chỉ dùng làm nhãn UI. |
| `dimensions` | string | Không | Giá trị hiển thị lấy từ prototype. |
| status | enum | Có | active hoặc archived; mặc định active. Lưu trữ thay vì xóa vật lý. |
| `createdBy`, `updatedBy` | ObjectId ref users | Có | Tài khoản quản trị thực hiện thao tác. |
| `createdAt`, `updatedAt` | Date | Có | Mongoose tự quản lý dấu thời gian. |

Không định nghĩa biến thể hoặc tài liệu category; sản phẩm hiện không có lựa chọn kích thước/màu sắc.

## orders (đơn hàng)

| Trường | Kiểu | Bắt buộc | Kiểm tra/ghi chú |
|---|---|---:|---|
| `orderNumber` | string | Có | Duy nhất, server sinh, khó đoán vừa đủ để hiển thị; không dùng làm thông tin xác thực. |
| `userId` | ObjectId ref users | Không | Chỉ có với người mua đã đăng ký. |
| `guestAccessHash` | string | Có điều kiện | Có điều kiện; hash capability của một đơn; chỉ trả một lần trong phản hồi checkout. |
| `idempotencyKey` | string | Có | Duy nhất theo actor/session/guest; ngăn tạo đơn trùng. |
| `customer` | embedded snapshot | Có | Snapshot nhúng gồm name, email đã chuẩn hóa, phone. |
| `shippingAddress` | embedded snapshot | Có | Snapshot nhúng gồm province, ward, addressDetail, deliveryMethod: standard; không tính phí giao hàng. |
| `items[]` | embedded snapshot | Có | Snapshot nhúng gồm productId, sku, name đa ngôn ngữ, category, listUnitPrice, unitPrice, discountAmount, quantity, lineTotal. |
| `subtotal` | integer VND | Có | Tổng số nguyên VND của các dòng hàng bất biến; không gồm phí giao hàng. |
| `currency` | string | Có | VND. |
| fulfillmentStatus | enum | Có | pending, confirmed, packing, shipped, completed hoặc cancelled. |
| `statusHistory[]` | embedded event | Có | Event nhúng gồm from, to, actorId tùy chọn với thao tác hệ thống, reason, at; chỉ thêm, không sửa. |
| `expiresAt` | Date | Không | Đơn mới có hạn 15 phút tính từ lúc tạo; nếu vẫn unpaid, backend hủy và hoàn tồn nguyên tử. Optional để tương thích đơn cũ. |
| `cancelledAt` | Date | Không | Đặt khi admin hủy hợp lệ hoặc đơn unpaid hết hạn; hoàn tồn trong cùng transaction. |
| `createdAt`, `updatedAt` | Date | Có | UTC. |

## payments (thanh toán)

| Trường | Kiểu | Bắt buộc | Kiểm tra/ghi chú |
|---|---|---:|---|
| `orderId` | ObjectId ref orders | Có | Tham chiếu orders, duy nhất; MVP có một payment chuyển khoản thủ công cho mỗi đơn. |
| `method` | enum | Có | bank_transfer_qr; không có thanh toán thẻ/cổng trong thiết kế hiện tại. |
| status | enum | Có | unpaid, pending_verification hoặc paid. Khách hàng không thể tự đặt thành paid. |
| `expectedAmount` | integer VND | Có | Snapshot số tiền dự kiến bằng tạm tính đơn; không gồm vận chuyển. |
| `amountPaid` | integer VND | Không | Mika nhập sau khi đối chiếu ngân hàng; phải kiểm tra trước khi chuyển payment sang paid. |
| `transferMemo` | string | Có | Mã tham chiếu duy nhất do server tạo, đưa vào QR/hướng dẫn. |
| `bankInstructionSnapshot` | embedded object | Có | Object nhúng gồm tên ngân hàng hiển thị, số tài khoản/tên chủ tài khoản và QR URL đã cấu hình; giá trị thật quản lý qua môi trường và phải xác nhận. |
| `buyerReportedAt` | Date | Không | Thời điểm khách báo đã chuyển; không phải bằng chứng thanh toán. |
| `expiredAt` | Date | Không | Thời điểm cửa sổ thanh toán kết thúc và đơn unpaid bị hủy; dùng để ngăn khách báo chuyển khoản sau hạn. |
| `verifiedBy` | ObjectId ref users | Không | ObjectId tham chiếu users, chỉ admin. |
| `verifiedAt` | Date | Không | Chỉ đặt khi admin xác minh payment là paid. |
| `transactionReference` | string | Không | Mã giao dịch ngân hàng Mika ghi nhận. |
| `verificationNote` | string | Không | Ghi chú tối thiểu về sai lệch/bằng chứng; MVP không tải sao kê tùy ý. |
| `history[]` | embedded event | Có | Lịch sử nhúng gồm trạng thái, actor, số tiền, mã tham chiếu, ghi chú và thời điểm. |
| `createdAt`, `updatedAt` | Date | Có | UTC. |

## Nhật ký thông báo, cache stream và nhật ký kiểm toán

| Collection | Field chính | Vòng đời/kiểm tra |
|---|---|---|
| `notification_logs` | unique `eventKey`, `orderId`, `type`, `to`, `status: pending|sending|sent|failed`, `attempts`, `nextAttemptAt`, `lastErrorCode`, `sentAt` | Chỉ lưu trạng thái outbox; không nhân bản toàn bộ nội dung email hoặc secret. Thử lại với khoảng chờ tăng dần có giới hạn. |
| `audit_logs` | `actorId`, `action`, `targetType`, `targetId`, `reason`, safe `before`/`after` summary, `createdAt`, `requestId` | Chỉ ghi nối tiếp; không ghi password/token/địa chỉ/secret thanh toán vào log. Lưu theo chính sách vận hành; không đặt TTL cho đến khi được duyệt. |
