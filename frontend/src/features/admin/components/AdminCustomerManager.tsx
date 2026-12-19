import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { ModalDialog } from '@/shared/components/ModalDialog';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { useApp } from '@/shared/context/AppContext';
import { adminApi, type AdminCustomerDetail } from '@/shared/api/admin';
import type { Order } from '@/shared/types';
import { formatVND, orderStatusLabel, paymentStatusLabel } from '@/shared/utils/format';

export const AdminCustomerManager: React.FC = () => {
  const { customers, resourceStatus, lang } = useApp();
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomerDetail | null>(null);
  const [detailOrders, setDetailOrders] = useState<Order[]>([]);
  const [detailMeta, setDetailMeta] = useState<{ page: number; limit: number; total: number; pages: number } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const openCustomer = async (id: string) => {
    setDetailLoading(true); setDetailError(''); setSelectedCustomer(null); setDetailOrders([]); setDetailMeta(null);
    try {
      const detail = await adminApi.customer(id);
      setSelectedCustomer(detail); setDetailOrders(detail.orders); setDetailMeta(detail.meta);
    } catch (error) { setDetailError(error instanceof Error ? error.message : 'Could not load customer details.'); }
    finally { setDetailLoading(false); }
  };

  const loadMoreOrders = async () => {
    if (!selectedCustomer || !detailMeta || detailMeta.page >= detailMeta.pages) return;
    setDetailLoading(true); setDetailError('');
    try {
      const detail = await adminApi.customer(selectedCustomer.id, detailMeta.page + 1, detailMeta.limit);
      setDetailOrders((prev) => [...prev, ...detail.orders]); setDetailMeta(detail.meta);
    } catch (error) { setDetailError(error instanceof Error ? error.message : 'Could not load more orders.'); }
    finally { setDetailLoading(false); }
  };

  return (
    <div className="space-y-5">
      {customers.length === 0 && <p role={resourceStatus.customers.error ? 'alert' : 'status'} className="border border-dashed border-[var(--border-strong)] p-5 text-sm text-[var(--text-muted)]">{resourceStatus.customers.loading ? (lang === 'vi' ? 'Đang tải khách hàng…' : 'Loading customers…') : resourceStatus.customers.error ?? (lang === 'vi' ? 'Chưa có khách hàng.' : 'No customers yet.')}</p>}
      <Table className="min-w-[680px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>{lang === 'vi' ? 'Khách hàng' : 'Customer'}</TableHead>
            <TableHead>Email / Phone</TableHead>
            <TableHead>{lang === 'vi' ? 'Loại' : 'Type'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Số đơn' : 'Orders'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Tổng chi tiêu' : 'Total Spent'}</TableHead>
            <TableHead className="text-right">{lang === 'vi' ? 'Chi tiết' : 'Action'}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((cust) => {
            return (
              <TableRow key={cust.id}>
                <TableCell className="font-semibold">{cust.name}</TableCell>
                <TableCell className="text-xs text-[var(--text-muted)]">
                  <span className="block">{cust.email}</span>
                  <span>{cust.phone}</span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{cust.accountType}</Badge>
                </TableCell>
                <TableCell className="font-medium">{cust.orderCount}</TableCell>
                <TableCell className="font-semibold">{formatVND(cust.paidSubtotal)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void openCustomer(cust.id)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{lang === 'vi' ? 'Xem' : 'View'}</span>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <ModalDialog
        open={selectedCustomer !== null || detailLoading || Boolean(detailError)}
        onClose={() => { setSelectedCustomer(null); setDetailError(''); }}
        title={selectedCustomer ? selectedCustomer.name : ''}
      >
        {detailLoading ? <p role="status" className="p-6 text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải chi tiết khách hàng…' : 'Loading customer details…'}</p> : detailError ? <p role="alert" className="p-6 text-sm">{detailError}</p> : selectedCustomer && (
          <div className="space-y-5 text-sm">
            <div className="border-b border-[var(--border-hairline)] pb-4">
              <p>
                <strong>Email:</strong> {selectedCustomer.email}
              </p>
              <p>
                <strong>Phone:</strong> {selectedCustomer.phone}
              </p>
              <p>
                <strong>Account Type:</strong> {selectedCustomer.accountType.toUpperCase()} · Joined{' '}
                {selectedCustomer.joinedAt}
              </p>
            </div>

            <div>
              <h3 className="mb-3 font-display text-xl font-semibold">
                {lang === 'vi' ? 'Lịch sử đơn hàng' : 'Order History'}
              </h3>
              {detailOrders.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No orders yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {detailOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
                    >
                      <div>
                        <p className="font-semibold">{ord.orderNumber}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {ord.createdAt} · {orderStatusLabel(ord.orderStatus, lang)} · {paymentStatusLabel(ord.paymentStatus, lang)}
                        </p>
                      </div>
                      <span className="font-semibold">{formatVND(ord.subtotal)}</span>
                    </div>
                  ))}
                </div>
              )}
              {detailMeta && detailMeta.page < detailMeta.pages && <Button type="button" variant="outline" size="sm" className="mt-3" disabled={detailLoading} onClick={() => void loadMoreOrders()}>{lang === 'vi' ? 'Tải thêm đơn hàng' : 'Load more orders'}</Button>}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
