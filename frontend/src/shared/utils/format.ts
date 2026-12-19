import type { Language, LocalizedText, OrderStatus, PaymentStatus } from '../types';

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
}

export function pickText(text: LocalizedText, lang: Language): string {
  return text[lang] || text.vi || text.en;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, LocalizedText> = {
  pending: { vi: 'Chờ xử lý', en: 'Pending' },
  confirmed: { vi: 'Đã xác nhận', en: 'Confirmed' },
  packing: { vi: 'Đang đóng gói', en: 'Packing' },
  shipped: { vi: 'Đã giao đơn vị vận chuyển', en: 'Shipped' },
  completed: { vi: 'Hoàn tất', en: 'Completed' },
  cancelled: { vi: 'Đã hủy', en: 'Cancelled' },
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, LocalizedText> = {
  unpaid: { vi: 'Chưa thanh toán', en: 'Unpaid' },
  pending_verification: { vi: 'Chờ xác minh thanh toán', en: 'Pending verification' },
  paid: { vi: 'Đã thanh toán', en: 'Paid' },
};

export function orderStatusLabel(status: OrderStatus, lang: Language): string {
  return ORDER_STATUS_LABELS[status][lang];
}

export function paymentStatusLabel(status: PaymentStatus, lang: Language): string {
  return PAYMENT_STATUS_LABELS[status][lang];
}

export function getEffectivePrice(price: number, discountPrice?: number): number {
  if (discountPrice !== undefined && discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
}

export function getDiscountPercent(price: number, discountPrice?: number): number | null {
  if (discountPrice !== undefined && discountPrice > 0 && discountPrice < price) {
    return Math.round(((price - discountPrice) / price) * 100);
  }
  return null;
}

export function getNowTimestamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}
