import { apiRequest, getAllPages, type ApiEnvelope, type PaginatedResponse } from './client';
import type { CustomerAccount, Order } from '../types';

export interface AdminOverview {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  paidSubtotal: number;
  totalProducts: number;
  lowStockProducts: number;
}

export interface AdminCustomer extends CustomerAccount {
  accountType: 'member' | 'guest';
  orderCount: number;
  paidSubtotal: number;
}

export const adminApi = {
  overview: () => apiRequest<ApiEnvelope<AdminOverview>>('/admin/overview', { authenticated: true }).then((r) => r.data),
  orders: () => getAllPages<Order>('/admin/orders', {}, true),
  ordersPage: (page: number, limit = 100) => apiRequest<PaginatedResponse<Order>>(`/admin/orders?page=${page}&limit=${limit}`, { authenticated: true }),
  order: (id: string) => apiRequest<ApiEnvelope<Order>>(`/admin/orders/${encodeURIComponent(id)}`, { authenticated: true }).then((r) => r.data),
  customers: () => getAllPages<AdminCustomer>('/admin/customers', {}, true),
  customer: (id: string) => apiRequest<ApiEnvelope<AdminCustomer>>(`/admin/customers/${encodeURIComponent(id)}`, { authenticated: true }).then((r) => r.data),
};
