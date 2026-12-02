import type { CustomerAccount, Order, Product } from '../types';

export const initialProducts: Product[] = [
  {
    id: 'prod-album-01',
    category: 'albums',
    name: {
      vi: 'Mini Album "Starlight Nocturne" (Bản CD Vật Lý)',
      en: 'Mini Album "Starlight Nocturne" (Physical CD)',
    },
    description: {
      vi: 'Album CD vật lý đầu tay gồm 5 ca khúc acoustic và bản phối piano độc quyền, đi kèm booklet lời bài hát in giấy mỹ thuật 16 trang và thẻ cảm ơn từ Shirone Mika.',
      en: 'Debut physical CD mini-album featuring 5 acoustic tracks and an exclusive piano arrangement, complete with a 16-page fine-paper lyric booklet and thank-you card from Shirone Mika.',
    },
    price: 420000,
    discountPrice: 360000,
    stock: 18,
    images: ['/mock/merch-album.jpg', '/mock/celestial-stage.jpg'],
    accentTag: { vi: 'Ưu đãi ra mắt', en: 'Release Offer' },
    dimensions: '142 × 125 mm · Jewel Case + 16p Booklet',
  },
  {
    id: 'prod-standee-01',
    category: 'standee',
    name: {
      vi: 'Acrylic Standee — Shirone Mika Starlight Ver.',
      en: 'Acrylic Standee — Shirone Mika Starlight Ver.',
    },
    description: {
      vi: 'Mô hình acrylic trong suốt hai lớp độ dày 4mm, đế gắn họa tiết chòm sao vàng ánh kim. Phù hợp trưng bày bàn làm việc hoặc góc sưu tầm.',
      en: 'Double-layered 4mm clear acrylic standee with a golden star-chart base. Crafted for desk displays and collector shelves.',
    },
    price: 260000,
    stock: 24,
    images: ['/mock/merch-standee.jpg', '/mock/mika-character.jpg'],
    dimensions: 'Height 16 cm · 4mm Clear Acrylic',
  },
  {
    id: 'prod-standee-02',
    category: 'standee',
    name: {
      vi: 'Acrylic Standee — Galaxy Observatory Ver.',
      en: 'Acrylic Standee — Galaxy Observatory Ver.',
    },
    description: {
      vi: 'Standee tạo hình trang phục Galaxy Mode với nền vòm thiên văn và chi tiết trăng khuyết sắc nét.',
      en: 'Acrylic standee depicting Mika’s Galaxy Mode outfit framed by an observatory arch and crescent moon motif.',
    },
    price: 290000,
    discountPrice: 245000,
    stock: 4,
    images: ['/mock/merch-standee.jpg', '/mock/celestial-stage.jpg'],
    accentTag: { vi: 'Sắp hết', en: 'Low Stock' },
    dimensions: 'Height 17 cm · Layered Acrylic',
  },
  {
    id: 'prod-print-01',
    category: 'prints',
    name: {
      vi: 'Tranh in nghệ thuật A4 "Snowflake Library"',
      en: 'Fine Art Print A4 "Snowflake Library"',
    },
    description: {
      vi: 'Tranh in trên giấy mỹ thuật dày 300gsm bề mặt vân nhẹ, tái hiện sắc xanh đêm tuyết và ánh vàng tinh tế. Đóng gói kèm bìa cứng chống cong.',
      en: 'Archival 300gsm textured art paper print capturing midnight snow and golden starlight tones. Packed with rigid backing board.',
    },
    price: 150000,
    stock: 30,
    images: ['/mock/merch-print.jpg', '/mock/celestial-stage.jpg'],
    dimensions: '210 × 297 mm (A4) · 300gsm Fine Paper',
  },
  {
    id: 'prod-print-02',
    category: 'prints',
    name: {
      vi: 'Bộ 3 Postcard "Four Seasons with Mika"',
      en: 'Postcard Trio "Four Seasons with Mika"',
    },
    description: {
      vi: 'Bộ 3 thẻ bưu thiếp khổ A6 bo góc tinh tế, mặt sau có khung viết tay và chữ ký in của Mika.',
      en: 'Set of 3 A6 art postcards with subtle corner framing and printed signature space on the reverse.',
    },
    price: 110000,
    stock: 15,
    images: ['/mock/merch-print.jpg', '/mock/mika-character.jpg'],
    dimensions: '105 × 148 mm (Set of 3)',
  },
  {
    id: 'prod-keychain-01',
    category: 'keychains',
    name: {
      vi: 'Móc khóa Acrylic "Crystal Lantern"',
      en: 'Acrylic Keychain "Crystal Lantern"',
    },
    description: {
      vi: 'Móc khóa chibi hình chiếc đèn lồng pha lê và biểu tượng ✦❄ cùng móc xoay hợp kim màu vàng nhạt.',
      en: 'Chibi crystal lantern acrylic charm featuring the ✦❄ mark and a light-gold swivel clasp.',
    },
    price: 95000,
    stock: 42,
    images: ['/mock/merch-keychain.jpg'],
    dimensions: '6.5 cm · Gold Alloy Clasp',
  },
  {
    id: 'prod-keychain-02',
    category: 'keychains',
    name: {
      vi: 'Móc khóa Chibi "Sleepy Mika"',
      en: 'Acrylic Keychain "Sleepy Mika"',
    },
    description: {
      vi: 'Móc khóa hai mặt in sắc nét nhân vật Mika ôm gối trăng sao, bề mặt phủ epoxy bảo vệ chống trầy.',
      en: 'Double-sided epoxy-coated charm featuring sleepy chibi Mika hugging a crescent star pillow.',
    },
    price: 95000,
    stock: 0,
    images: ['/mock/merch-keychain.jpg', '/mock/mika-character.jpg'],
    dimensions: '6 cm · Epoxy Coated Acrylic',
  },
];

export const initialCustomers: CustomerAccount[] = [
  {
    id: 'cust-demo-1',
    name: 'Trần Thảo Linh',
    email: 'linh.tran@example.com',
    phone: '0908123456',
    provider: 'google',
    joinedAt: '2026-09-14',
  },
  {
    id: 'cust-demo-2',
    name: 'Nguyễn Hoàng Nam',
    email: 'hoangnam@example.com',
    phone: '0987654321',
    provider: 'email',
    joinedAt: '2026-10-03',
  },
];

export const initialOrders: Order[] = [
  {
    id: 'ord-1041',
    orderNumber: 'MK-2026-1041',
    createdAt: '2026-11-29 19:42',
    customerId: 'cust-demo-1',
    isGuest: false,
    customerName: 'Trần Thảo Linh',
    phone: '0908123456',
    email: 'linh.tran@example.com',
    province: 'TP. Hồ Chí Minh',
    ward: 'Phường Bến Nghé',
    addressDetail: '42 Lê Lợi, Quận 1',
    deliveryMethod: 'standard',
    items: [
      {
        productId: 'prod-album-01',
        name: {
          vi: 'Mini Album "Starlight Nocturne" (Bản CD Vật Lý)',
          en: 'Mini Album "Starlight Nocturne" (Physical CD)',
        },
        unitPrice: 360000,
        quantity: 1,
      },
      {
        productId: 'prod-keychain-01',
        name: {
          vi: 'Móc khóa Acrylic "Crystal Lantern"',
          en: 'Acrylic Keychain "Crystal Lantern"',
        },
        unitPrice: 95000,
        quantity: 2,
      },
    ],
    subtotal: 550000,
    paymentStatus: 'paid',
    orderStatus: 'completed',
    transferMemo: 'MK20261041',
    transactions: [
      {
        id: 'tx-1',
        timestamp: '2026-11-29 19:42',
        note: { vi: 'Đơn hàng được tạo qua thanh toán QR', en: 'Order placed via QR transfer' },
        amount: 550000,
        status: 'pending_verification',
      },
      {
        id: 'tx-2',
        timestamp: '2026-11-29 20:10',
        note: { vi: 'Mika xác nhận đã nhận chuyển khoản', en: 'Mika confirmed bank transfer received' },
        amount: 550000,
        status: 'paid',
      },
      {
        id: 'tx-3',
        timestamp: '2026-12-01 14:20',
        note: { vi: 'Giao hàng hoàn tất', en: 'Delivery completed' },
        status: 'completed',
      },
    ],
  },
  {
    id: 'ord-1042',
    orderNumber: 'MK-2026-1042',
    createdAt: '2026-12-01 21:15',
    customerId: 'cust-demo-2',
    isGuest: false,
    customerName: 'Nguyễn Hoàng Nam',
    phone: '0987654321',
    email: 'hoangnam@example.com',
    province: 'Hà Nội',
    ward: 'Phường Tràng Tiền',
    addressDetail: '18 Hai Bà Trưng, Hoàn Kiếm',
    deliveryMethod: 'standard',
    items: [
      {
        productId: 'prod-standee-02',
        name: {
          vi: 'Acrylic Standee — Galaxy Observatory Ver.',
          en: 'Acrylic Standee — Galaxy Observatory Ver.',
        },
        unitPrice: 245000,
        quantity: 1,
      },
    ],
    subtotal: 245000,
    paymentStatus: 'pending_verification',
    orderStatus: 'pending',
    transferMemo: 'MK20261042',
    transactions: [
      {
        id: 'tx-4',
        timestamp: '2026-12-01 21:15',
        note: { vi: 'Đơn hàng được tạo, chờ đối soát chuyển khoản', en: 'Order created, awaiting transfer verification' },
        amount: 245000,
        status: 'pending_verification',
      },
    ],
  },
  {
    id: 'ord-1043',
    orderNumber: 'MK-2026-1043',
    createdAt: '2026-12-02 10:08',
    isGuest: true,
    customerName: 'Lê Minh Khôi',
    phone: '0911223344',
    email: 'khoi.le@example.com',
    province: 'Đà Nẵng',
    ward: 'Phường Hải Châu I',
    addressDetail: '76 Bạch Đằng',
    deliveryMethod: 'standard',
    items: [
      {
        productId: 'prod-print-01',
        name: {
          vi: 'Tranh in nghệ thuật A4 "Snowflake Library"',
          en: 'Fine Art Print A4 "Snowflake Library"',
        },
        unitPrice: 150000,
        quantity: 2,
      },
    ],
    subtotal: 300000,
    paymentStatus: 'paid',
    orderStatus: 'packing',
    transferMemo: 'MK20261043',
    transactions: [
      {
        id: 'tx-5',
        timestamp: '2026-12-02 10:08',
        note: { vi: 'Khách vãng lai tạo đơn hàng', en: 'Guest order placed' },
        amount: 300000,
        status: 'pending_verification',
      },
      {
        id: 'tx-6',
        timestamp: '2026-12-02 10:35',
        note: { vi: 'Đã xác nhận thanh toán · Đang đóng gói', en: 'Payment verified · Packing' },
        amount: 300000,
        status: 'paid',
      },
    ],
  },
];
