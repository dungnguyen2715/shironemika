import { apiRequest, type ApiEnvelope } from './client';
import { toOrder, type ApiOrder } from './mappers';
import type { CartItem, Order } from '../types';

export interface CheckoutInput {
  items: CartItem[];
  customer: { name: string; email: string; phone: string };
  shippingAddress: { province: string; ward: string; addressDetail: string; deliveryMethod: 'standard' };
}

export interface CheckoutOrder extends Omit<Order, 'customerName' | 'email' | 'phone' | 'province' | 'ward' | 'addressDetail' | 'paymentStatus' | 'orderStatus' | 'transferMemo' | 'transactions'> {
  customer: { name: string; email: string; phone: string };
  shippingAddress: { province: string; ward: string; addressDetail: string; deliveryMethod: 'standard' };
  fulfillmentStatus: Order['orderStatus'];
  currency: 'VND';
  payment: {
    status: Order['paymentStatus'];
    expectedAmount: number;
    transferMemo: string;
    expiredAt?: string;
    bank: { bankName: string; bankBin: string; accountNumber: string; accountName: string; qrUrl: string };
  };
}

export const ordersApi = {
  checkout: (input: CheckoutInput, idempotencyKey: string, guestOrderKey?: string) => apiRequest<ApiEnvelope<CheckoutOrder>>('/orders/checkout', {
    method: 'POST',
    body: { items: input.items, customer: input.customer, shippingAddress: input.shippingAddress },
    headers: {
      'Idempotency-Key': idempotencyKey,
      ...(guestOrderKey ? { 'X-Guest-Order-Key': guestOrderKey } : {}),
    },
    authenticated: true,
  }).then((r) => ({ raw: r.data, order: toOrder(r.data as ApiOrder) })),
  get: (id: string) => apiRequest<ApiEnvelope<ApiOrder>>(`/orders/${encodeURIComponent(id)}`, { authenticated: true }).then((r) => toOrder(r.data)),
  reportTransfer: async (id: string) => {
    await apiRequest<ApiEnvelope<{ id: string; orderId: string; status: Order['paymentStatus'] }>>(`/orders/${encodeURIComponent(id)}/payment-submissions`, { method: 'POST', authenticated: true });
    const response = await apiRequest<ApiEnvelope<ApiOrder>>(`/orders/${encodeURIComponent(id)}`);
    return toOrder(response.data);
  },
  updateStatus: (id: string, status: Order['orderStatus'], reason: string) => apiRequest<ApiEnvelope<unknown>>(
    `/admin/orders/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status, reason }, authenticated: true },
  ),
  verifyPayment: (id: string, input: { amountPaid: number; transactionReference: string; note: string }) => apiRequest<ApiEnvelope<unknown>>(
    `/admin/orders/${encodeURIComponent(id)}/payment-verification`, { method: 'POST', body: input, authenticated: true },
  ),
};
