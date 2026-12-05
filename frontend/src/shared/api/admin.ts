import { apiRequest, getAllPages, type ApiEnvelope, type PaginatedResponse } from './client';
import { toCustomer, toOrder, type ApiOrder } from './mappers';
import type { CustomerAccount, Order } from '../types';

export interface AdminOverview {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  paidMerchandiseSubtotal: number;
  totalProducts: number;
  lowStockProducts: number;
}

export interface AdminCustomer extends CustomerAccount {
  accountType: 'member' | 'guest';
  orderCount: number;
  paidSubtotal: number;
}

export interface AdminCustomerDetail extends CustomerAccount {
  accountType: 'member' | 'guest';
  orders: Order[];
  meta: PaginatedResponse<unknown>['meta'];
}

export const adminApi = {
  overview: () => apiRequest<ApiEnvelope<AdminOverview>>('/admin/overview', { authenticated: true }).then((r) => r.data),
  orders: async () => (await getAllPages<ApiOrder>('/admin/orders', {}, true)).map(toOrder),
  ordersPage: async (page: number, limit = 100) => {
    const response = await apiRequest<PaginatedResponse<ApiOrder>>(`/admin/orders?page=${page}&limit=${limit}`, { authenticated: true });
    return { ...response, data: response.data.map(toOrder) };
  },
  order: (id: string) => apiRequest<ApiEnvelope<ApiOrder>>(`/admin/orders/${encodeURIComponent(id)}`, { authenticated: true }).then((r) => toOrder(r.data)),
  customers: async () => (await getAllPages<{ id: string; name: string; email: string; phone?: string; accountType: 'member' | 'guest'; createdAt?: string; orderCount: number; paidSubtotal: number }>('/admin/customers', {}, true)).map((c) => ({ ...toCustomer(c), accountType: c.accountType, orderCount: c.orderCount, paidSubtotal: c.paidSubtotal })),
  customer: (id: string, page = 1, limit = 20) => apiRequest<ApiEnvelope<{ id: string; name: string; email: string; phone?: string; accountType: 'member' | 'guest'; createdAt?: string; orders: ApiOrder[]; meta: PaginatedResponse<unknown>['meta'] }>>(`/admin/customers/${encodeURIComponent(id)}?page=${page}&limit=${limit}`, { authenticated: true }).then((r): AdminCustomerDetail => ({ ...toCustomer(r.data), accountType: r.data.accountType, orders: r.data.orders.map(toOrder), meta: r.data.meta })),
};
