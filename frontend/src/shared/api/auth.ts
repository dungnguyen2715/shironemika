import { apiRequest, apiUrl, getAllPages, type ApiEnvelope, type PaginatedResponse } from './client';
import type { Order } from '../types';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authApi = {
  register: (input: RegisterInput) => apiRequest<ApiEnvelope<AuthUser>>('/auth/register', { method: 'POST', body: input }).then((r) => r.data),
  login: (input: LoginInput) => apiRequest<ApiEnvelope<AuthUser>>('/auth/login', { method: 'POST', body: input }).then((r) => r.data),
  me: () => apiRequest<ApiEnvelope<AuthUser>>('/auth/me', { authenticated: true }).then((r) => r.data),
  logout: () => apiRequest<ApiEnvelope<{ status: string }>>('/auth/logout', { method: 'POST', authenticated: true }),
  refresh: () => apiRequest<ApiEnvelope<AuthUser>>('/auth/refresh', { method: 'POST' }).then((r) => r.data),
  beginGoogle: () => window.location.assign(apiUrl('/auth/google')),
  myOrders: () => getAllPages<Order>('/me/orders', {}, true),
  myOrdersPage: (page: number, limit = 20) => apiRequest<PaginatedResponse<unknown>>(
    `/me/orders?page=${page}&limit=${limit}`, { authenticated: true },
  ),
};
