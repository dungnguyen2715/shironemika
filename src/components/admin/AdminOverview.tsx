import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Package, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND, pickText } from '../../utils/format';

export const AdminOverview: React.FC<{
  onNavigateTab: (tab: 'content' | 'products' | 'orders' | 'customers') => void;
}> = ({ onNavigateTab }) => {
  const { orders, products, saveProduct, lang, t } = useApp();

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (o) => o.orderStatus === 'pending' || o.orderStatus === 'confirmed' || o.orderStatus === 'packing'
  ).length;
  const completedOrders = orders.filter((o) => o.orderStatus === 'completed').length;
  const revenue = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + o.subtotal, 0);
  const lowStockProducts = products.filter((p) => p.stock <= 5);

  const kpis = [
    { label: t('admin.kpi.totalOrders'), value: String(totalOrders), icon: ShoppingBag },
    { label: t('admin.kpi.pendingOrders'), value: String(pendingOrders), icon: Clock },
    { label: t('admin.kpi.completedOrders'), value: String(completedOrders), icon: CheckCircle2 },
    { label: t('admin.kpi.revenue'), value: formatVND(revenue), icon: Package },
    { label: t('admin.kpi.lowStock'), value: String(lowStockProducts.length), icon: AlertTriangle },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const isHighlight = idx === 3;
          return (
            <div
              key={kpi.label}
              className={`border p-5 ${
                isHighlight
                  ? 'border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
              }`}
            >
              <div
                className={`flex items-center justify-between ${
                  isHighlight ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4" strokeWidth={1.6} />
              </div>
              <p className="mt-3 font-display text-3xl font-semibold">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
            <h2 className="font-display text-2xl font-semibold">
              {lang === 'vi' ? 'Đơn hàng gần đây' : 'Recent Orders'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-medium tracking-[0.12em] uppercase underline"
            >
              {t('common.viewAll')}
            </button>
          </div>
          <div className="mt-3 divide-y divide-[var(--border-hairline)]">
            {orders.slice(0, 5).map((ord) => (
              <div key={ord.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold">
                    {ord.orderNumber} · {ord.customerName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{ord.createdAt}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatVND(ord.subtotal)}</p>
                  <span className="inline-block bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--accent-ink)]">
                    {ord.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
            <h2 className="font-display text-2xl font-semibold">
              {lang === 'vi' ? 'Cảnh báo tồn kho thấp' : 'Low-Stock Alerts'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('products')}
              className="text-xs font-medium tracking-[0.12em] uppercase underline"
            >
              {t('common.viewAll')}
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              {lang === 'vi' ? 'Tất cả sản phẩm đều còn đủ hàng.' : 'All products are well stocked.'}
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border-hairline)]">
              {lowStockProducts.map((prod) => (
                <div key={prod.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">{pickText(prod.name, lang)}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'vi' ? `Tồn kho: ${prod.stock}` : `Stock: ${prod.stock}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveProduct({ ...prod, stock: prod.stock + 10 })}
                    className="shrink-0 border border-[var(--border-strong)] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    +10 Stock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
