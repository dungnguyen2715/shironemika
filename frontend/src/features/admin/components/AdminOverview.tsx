import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Package, ShoppingBag } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { useApp } from '@/shared/context/AppContext';
import { formatVND, orderStatusLabel, pickText } from '@/shared/utils/format';

export const AdminOverview: React.FC<{
  onNavigateTab: (tab: 'content' | 'products' | 'orders' | 'customers') => void;
}> = ({ onNavigateTab }) => {
  const { orders, products, adjustInventory, adminOverview, resourceStatus, lang, t } = useApp();
  const [actionError, setActionError] = useState('');

  const totalOrders = adminOverview?.totalOrders ?? orders.length;
  const pendingOrders = adminOverview?.pendingOrders ?? orders.filter(
    (o) => o.orderStatus === 'pending' || o.orderStatus === 'confirmed' || o.orderStatus === 'packing'
  ).length;
  const completedOrders = adminOverview?.completedOrders ?? orders.filter((o) => o.orderStatus === 'completed').length;
  const revenue = adminOverview?.paidMerchandiseSubtotal ?? orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + o.subtotal, 0);
  const lowStockProducts = products.filter((p) => p.stock <= 5);

  const kpis = [
    { label: t('admin.kpi.totalOrders'), value: String(totalOrders), icon: ShoppingBag },
    { label: t('admin.kpi.pendingOrders'), value: String(pendingOrders), icon: Clock },
    { label: t('admin.kpi.completedOrders'), value: String(completedOrders), icon: CheckCircle2 },
    { label: t('admin.kpi.revenue'), value: formatVND(revenue), icon: Package },
    { label: t('admin.kpi.lowStock'), value: String(adminOverview?.lowStockProducts ?? lowStockProducts.length), icon: AlertTriangle },
  ];

  return (
    <div className="space-y-8">
      {actionError && <p role="alert" className="border border-[var(--border-strong)] bg-[var(--accent-surface)] px-3 py-2 text-sm">{actionError}</p>}
      {resourceStatus.admin.loading && <p role="status" className="text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải số liệu…' : 'Loading dashboard…'}</p>}
      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const isHighlight = idx === 3;
          return (
            <Card
              key={kpi.label}
              tone={isHighlight ? 'contrast' : 'default'}
              className="p-5"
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
            </Card>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Recent Orders */}
        <Card className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
            <h2 className="font-display text-2xl font-semibold">
              {lang === 'vi' ? 'Đơn hàng gần đây' : 'Recent Orders'}
            </h2>
            <Button type="button" variant="link" size="sm" onClick={() => onNavigateTab('orders')}>
              {t('common.viewAll')}
            </Button>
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
                  <Badge variant="accent">{orderStatusLabel(ord.orderStatus, lang)}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Low Stock Alert */}
        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
            <h2 className="font-display text-2xl font-semibold">
              {lang === 'vi' ? 'Cảnh báo tồn kho thấp' : 'Low-Stock Alerts'}
            </h2>
            <Button type="button" variant="link" size="sm" onClick={() => onNavigateTab('products')}>
              {t('common.viewAll')}
            </Button>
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
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const reason = window.prompt(lang === 'vi' ? 'Lý do nhập thêm 10 sản phẩm:' : 'Reason for adding 10 units:');
                      if (reason?.trim()) void adjustInventory(prod.id, 10, reason.trim()).catch((error) => setActionError(error instanceof Error ? error.message : 'Inventory adjustment failed.'));
                    }}
                    className="h-7 shrink-0 px-2.5 text-[10px]"
                  >
                    +10 Stock
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
