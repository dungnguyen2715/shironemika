import { apiRequest, getAllPages, type ApiEnvelope } from './client';
import type { Product, ProductCategory } from '../types';

export const productsApi = {
  list: () => getAllPages<Product>('/products'),
  get: (id: string) => apiRequest<ApiEnvelope<Product>>(`/products/${encodeURIComponent(id)}`).then((r) => r.data),
  adminList: () => getAllPages<Product>('/admin/products', {}, true),
  create: (product: Product) => {
    const { id: _id, effectivePrice: _effectivePrice, ...body } = product as Product & { effectivePrice?: number };
    return apiRequest<ApiEnvelope<Product>>('/admin/products', { method: 'POST', body, authenticated: true }).then((r) => r.data);
  },
  update: (product: Product) => {
    const { id, stock: _stock, effectivePrice: _effectivePrice, ...body } = product as Product & { effectivePrice?: number };
    return apiRequest<ApiEnvelope<Product>>(`/admin/products/${encodeURIComponent(id)}`, { method: 'PATCH', body, authenticated: true }).then((r) => r.data);
  },
  archive: (id: string) => apiRequest<ApiEnvelope<{ id: string; status: 'archived' }>>(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE', authenticated: true }),
  adjustInventory: (id: string, delta: number, reason: string) => apiRequest<ApiEnvelope<Product>>(
    `/admin/products/${encodeURIComponent(id)}/inventory-adjustments`,
    { method: 'POST', body: { delta, reason }, authenticated: true },
  ).then((r) => r.data),
};

export function isProductCategory(value: string): value is ProductCategory {
  return ['albums', 'standee', 'prints', 'keychains'].includes(value);
}
