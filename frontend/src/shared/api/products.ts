import { apiRequest, getAllPages, type ApiEnvelope } from './client';
import { toProduct } from './mappers';
import type { Product, ProductCategory } from '../types';

export const productsApi = {
  list: async () => (await getAllPages<Product>('/products')).map(toProduct),
  get: (id: string) => apiRequest<ApiEnvelope<Product>>(`/products/${encodeURIComponent(id)}`).then((r) => toProduct(r.data)),
  adminList: async () => (await getAllPages<Product>('/admin/products', {}, true)).map(toProduct),
  create: (product: Product) => {
    const { id: _id, effectivePrice: _effectivePrice, ...body } = product as Product & { effectivePrice?: number };
    return apiRequest<ApiEnvelope<Product>>('/admin/products', { method: 'POST', body, authenticated: true }).then((r) => toProduct(r.data));
  },
  update: (product: Product) => {
    const { id, stock: _stock, effectivePrice: _effectivePrice, ...body } = product as Product & { effectivePrice?: number };
    const updateBody = { ...body, ...(product.discountPrice === undefined ? { discountPrice: null } : {}) };
    return apiRequest<ApiEnvelope<Product>>(`/admin/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: updateBody, authenticated: true }).then((r) => toProduct(r.data));
  },
  archive: (id: string) => apiRequest<ApiEnvelope<{ id: string; status: 'archived' }>>(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE', authenticated: true }),
  adjustInventory: (id: string, delta: number, reason: string) => apiRequest<ApiEnvelope<Product>>(
    `/admin/products/${encodeURIComponent(id)}/inventory-adjustments`,
    { method: 'POST', body: { delta, reason }, authenticated: true },
  ).then((r) => toProduct(r.data)),
};

export function isProductCategory(value: string): value is ProductCategory {
  return ['albums', 'standee', 'prints', 'keychains'].includes(value);
}
