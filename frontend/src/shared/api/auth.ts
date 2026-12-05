import { apiRequest, apiUrl, getAllPages, type ApiEnvelope, type PaginatedResponse } from './client';
import { toOrder, type ApiOrder } from './mappers';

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
  me: () => apiRequest<ApiEnvelope<AuthUser>>('/auth/me').then((r) => r.data),
  logout: () => apiRequest<ApiEnvelope<{ status: string }>>('/auth/logout', { method: 'POST', authenticated: true }),
  refresh: () => apiRequest<ApiEnvelope<AuthUser>>('/auth/refresh', { method: 'POST' }).then((r) => r.data),
  beginGoogle: () => window.location.assign(apiUrl('/auth/google')),
  myOrders: async () => (await getAllPages<ApiOrder>('/me/orders', {}, true)).map(toOrder),
  myOrdersPage: async (page: number, limit = 20) => {
    const response = await apiRequest<PaginatedResponse<ApiOrder>>(`/me/orders?page=${page}&limit=${limit}`, { authenticated: true });
    return { ...response, data: response.data.map(toOrder) };
  },
};
