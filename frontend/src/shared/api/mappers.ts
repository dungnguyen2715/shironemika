import type { CustomerAccount, Order, Product } from '../types';
import { orderStatusLabel, paymentStatusLabel } from '../utils/format';

export interface ApiOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  expiresAt?: string;
  isGuest?: boolean;
  userId?: string;
  customer: { name: string; email: string; phone: string };
  shippingAddress: { province: string; ward: string; addressDetail: string; deliveryMethod: 'standard' };
  items: Array<{ productId: string; name: Order['items'][number]['name']; unitPrice: number; quantity: number }>;
  subtotal: number;
  fulfillmentStatus: Order['orderStatus'];
  payment?: {
    status: Order['paymentStatus'];
    transferMemo: string;
    expectedAmount: number;
    paymentLinkId?: string;
    checkoutUrl?: string;
    payos?: { qrCode?: string; bankBin?: string; accountNumber?: string; accountName?: string };
    payosReturnUrl?: string;
    bank?: { bankName: string; bankBin: string; accountNumber: string; accountName: string; qrUrl: string };
    history?: Array<{ status: string; at: string; note?: string; amount?: number }>;
  };
  statusHistory?: Array<{ from: string; to: string; at: string; reason?: string }>;
}

export function toProduct(value: Product & { discountPrice?: number | null; accentTag?: Product['accentTag'] | null; dimensions?: string | null }): Product {
  return {
    ...value,
    discountPrice: value.discountPrice ?? undefined,
    accentTag: value.accentTag ?? undefined,
    dimensions: value.dimensions ?? undefined,
  };
}

export function toOrder(value: ApiOrder): Order {
  return {
    id: value.id,
    orderNumber: value.orderNumber,
    createdAt: value.createdAt,
    expiresAt: value.expiresAt,
    isGuest: value.isGuest ?? !value.userId,
    customerId: value.userId,
    customerName: value.customer.name,
    phone: value.customer.phone,
    email: value.customer.email,
    province: value.shippingAddress.province,
    ward: value.shippingAddress.ward,
    addressDetail: value.shippingAddress.addressDetail,
    deliveryMethod: value.shippingAddress.deliveryMethod,
    items: value.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    })),
    subtotal: value.subtotal,
    paymentStatus: value.payment?.status ?? 'unpaid',
    orderStatus: value.fulfillmentStatus,
    transferMemo: value.payment?.transferMemo ?? '',
    transactions: [
      ...(value.statusHistory ?? []).map((event, index) => ({
        id: `status-${index}-${event.at}`,
        timestamp: event.at,
        note: { vi: event.reason ?? `Trạng thái: ${orderStatusLabel(event.to as Order['orderStatus'], 'vi')}`, en: event.reason ?? `Status: ${orderStatusLabel(event.to as Order['orderStatus'], 'en')}` },
        status: event.to,
      })),
      ...(value.payment?.history ?? []).map((event, index) => ({
        id: `payment-${index}-${event.at}`,
        timestamp: event.at,
        note: { vi: event.note ?? `Thanh toán: ${paymentStatusLabel(event.status as Order['paymentStatus'], 'vi')}`, en: event.note ?? `Payment: ${paymentStatusLabel(event.status as Order['paymentStatus'], 'en')}` },
        ...(event.amount === undefined ? {} : { amount: event.amount }),
        status: event.status,
      })),
    ].sort((left, right) => Date.parse(left.timestamp) - Date.parse(right.timestamp) || left.id.localeCompare(right.id)),
  };
}

export function toCustomer(value: {
  id: string;
  name: string;
  email: string;
  phone?: string;
  accountType?: 'member' | 'guest';
  provider?: 'google' | 'email' | 'guest';
  createdAt?: string;
}): CustomerAccount {
  return {
    id: value.id,
    name: value.name,
    email: value.email,
    phone: value.phone ?? '',
    provider: value.provider ?? (value.accountType === 'guest' ? 'guest' : 'email'),
    joinedAt: value.createdAt?.slice(0, 10) ?? '',
  };
}
