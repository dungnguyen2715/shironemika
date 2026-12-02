import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Product, ProductCategory } from '../../types';
import { formatVND, pickText } from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

export const AdminProductManager: React.FC = () => {
  const { products, saveProduct, deleteProduct, lang, t } = useApp();
  const [editing, setEditing] = useState<Product | null>(null);

  const openNewProduct = () => {
    setEditing({
      id: `prod-${Date.now()}`,
      category: 'standee',
      name: { vi: '', en: '' },
      description: { vi: '', en: '' },
      price: 200000,
      discountPrice: undefined,
      stock: 10,
      images: ['custom-item'],
      dimensions: '',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-muted)]">
          {lang === 'vi'
            ? `Tổng ${products.length} sản phẩm vật lý trong cửa hàng`
            : `${products.length} physical products in catalog`}
        </p>
        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast)]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t('common.add')}</span>
        </button>
      </div>

      {/* Responsive Table / Cards */}
      <div className="overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast)]">
              <th className="px-4 py-3">{lang === 'vi' ? 'Sản phẩm' : 'Product'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Danh mục' : 'Category'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Giá gốc' : 'Price'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Giảm giá' : 'Discount'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Tồn kho' : 'Stock'}</th>
              <th className="px-4 py-3 text-right">{lang === 'vi' ? 'Thao tác' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {products.map((prod) => {
              const statusLabel =
                prod.stock <= 0
                  ? t('shop.outOfStock')
                  : prod.stock <= 5
                    ? t('shop.lowStock')
                    : t('shop.inStock');
              return (
                <tr key={prod.id} className="hover:bg-[var(--bg-subtle)]">
                  <td className="px-4 py-3.5 font-medium">{pickText(prod.name, lang)}</td>
                  <td className="px-4 py-3.5 text-xs uppercase text-[var(--text-muted)]">
                    {t(`shop.cat.${prod.category}`)}
                  </td>
                  <td className="px-4 py-3.5">{formatVND(prod.price)}</td>
                  <td className="px-4 py-3.5">
                    {prod.discountPrice ? (
                      <span className="bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                        {formatVND(prod.discountPrice)}
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--text-soft)]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          saveProduct({ ...prod, stock: Math.max(0, prod.stock - 1) })
                        }
                        className="h-6 w-6 border border-[var(--border-hairline)] text-xs"
                        aria-label="Decrease stock"
                      >
                        -
                      </button>
                      <span className="min-w-[2rem] text-center font-semibold">{prod.stock}</span>
                      <button
                        type="button"
                        onClick={() => saveProduct({ ...prod, stock: prod.stock + 1 })}
                        className="h-6 w-6 border border-[var(--border-hairline)] text-xs"
                        aria-label="Increase stock"
                      >
                        +
                      </button>
                      <span className="ml-1 text-[10px] tracking-[0.1em] uppercase text-[var(--text-muted)]">
                        {statusLabel}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(prod)}
                        className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-1 text-xs hover:bg-[var(--accent-surface)]"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>{t('common.edit')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(prod.id)}
                        className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-1 text-xs hover:bg-[var(--accent-surface)]"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>{t('common.delete')}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      <ModalDialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.name.vi ? t('common.edit') : t('common.add')}
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveProduct(editing);
              setEditing(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs uppercase">Name (VI)</label>
                <input
                  type="text"
                  required
                  value={editing.name.vi}
                  onChange={(e) =>
                    setEditing({ ...editing, name: { ...editing.name, vi: e.target.value } })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Name (EN)</label>
                <input
                  type="text"
                  required
                  value={editing.name.en}
                  onChange={(e) =>
                    setEditing({ ...editing, name: { ...editing.name, en: e.target.value } })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs uppercase">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as ProductCategory })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                >
                  <option value="albums">Albums</option>
                  <option value="standee">Standee</option>
                  <option value="prints">Prints</option>
                  <option value="keychains">Keychains</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Price (VND)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  required
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Discount (VND)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={editing.discountPrice ?? ''}
                  placeholder="Optional"
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      discountPrice: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Stock</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editing.stock}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase">Description (VI)</label>
              <textarea
                rows={2}
                required
                value={editing.description.vi}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    description: { ...editing.description, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase">Description (EN)</label>
              <textarea
                rows={2}
                required
                value={editing.description.en}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    description: { ...editing.description, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="border border-[var(--border-hairline)] px-4 py-2 text-xs uppercase"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-5 py-2 text-xs font-semibold uppercase text-[var(--text-contrast)]"
              >
                {t('common.save')}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
