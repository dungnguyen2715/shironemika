import React, { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { ModalDialog } from '@/shared/components/ModalDialog';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { useApp } from '@/shared/context/AppContext';
import type { Order, OrderStatus, PaymentStatus } from '@/shared/types';
import { formatVND, pickText } from '@/shared/utils/format';

export const AdminOrderManager: React.FC = () => {
  const { orders, updateOrderStatus, lang, t } = useApp();
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.orderStatus === statusFilter);
  }, [orders, statusFilter]);

  const selectedOrder: Order | null =
    orders.find((o) => o.id === selectedOrderId) ?? null;

  const statuses: Array<'all' | OrderStatus> = [
    'all',
    'pending',
    'confirmed',
    'packing',
    'shipped',
    'completed',
    'cancelled',
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {statuses.map((st) => (
          <Button
            key={st}
            type="button"
            size="sm"
            variant={statusFilter === st ? 'accent' : 'outline'}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </Button>
        ))}
      </div>

      <Table className="min-w-[740px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>{lang === 'vi' ? 'Mã đơn' : 'Order #'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Khách hàng' : 'Customer'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Tổng tiền' : 'Subtotal'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Thanh toán' : 'Payment'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Trạng thái' : 'Status'}</TableHead>
            <TableHead className="text-right">{lang === 'vi' ? 'Chi tiết' : 'Action'}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredOrders.map((ord) => (
            <TableRow key={ord.id}>
              <TableCell className="font-semibold">
                {ord.orderNumber}
                <span className="block text-[11px] font-normal text-[var(--text-muted)]">
                  {ord.createdAt}
                </span>
              </TableCell>
              <TableCell>
                <p className="font-medium">{ord.customerName}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {ord.phone} · {ord.isGuest ? 'Guest' : 'Member'}
                </p>
              </TableCell>
              <TableCell className="font-semibold">{formatVND(ord.subtotal)}</TableCell>
              <TableCell>
                <Badge variant="outline">{ord.paymentStatus}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant="accent">{ord.orderStatus}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedOrderId(ord.id)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{t('account.viewDetail')}</span>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Order Detail & Status Management Modal */}
      <ModalDialog
        open={selectedOrder !== null}
        onClose={() => setSelectedOrderId(null)}
        title={selectedOrder ? `${selectedOrder.orderNumber}` : ''}
      >
        {selectedOrder && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 border-b border-[var(--border-hairline)] pb-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase text-[var(--text-muted)]">Customer</p>
                <p className="font-semibold">{selectedOrder.customerName}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {selectedOrder.phone} · {selectedOrder.email}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase text-[var(--text-muted)]">Shipping Address</p>
                <p>
                  {selectedOrder.addressDetail}, {selectedOrder.ward}, {selectedOrder.province}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Memo: {selectedOrder.transferMemo}
                </p>
              </div>
            </div>

            <div className="grid gap-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1.5">
                  {lang === 'vi' ? 'Trạng thái thanh toán' : 'Payment Status'}
                </Label>
                <Select
                  value={selectedOrder.paymentStatus}
                  onValueChange={(v) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      selectedOrder.orderStatus,
                      v as PaymentStatus
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unpaid">unpaid</SelectItem>
                    <SelectItem value="pending_verification">pending_verification</SelectItem>
                    <SelectItem value="paid">paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-1.5">
                  {lang === 'vi' ? 'Trạng thái đơn hàng' : 'Order Status'}
                </Label>
                <Select
                  value={selectedOrder.orderStatus}
                  onValueChange={(v) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      v as OrderStatus,
                      selectedOrder.paymentStatus
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">pending</SelectItem>
                    <SelectItem value="confirmed">confirmed</SelectItem>
                    <SelectItem value="packing">packing</SelectItem>
                    <SelectItem value="shipped">shipped</SelectItem>
                    <SelectItem value="completed">completed</SelectItem>
                    <SelectItem value="cancelled">cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {selectedOrder.items.map((item) => (
                <li key={item.productId} className="flex justify-between py-2.5">
                  <span>
                    {pickText(item.name, lang)} × {item.quantity}
                  </span>
                  <span className="font-semibold">
                    {formatVND(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex justify-between border-t border-[var(--border-strong)] pt-3 text-base font-semibold">
              <span>{t('cart.subtotal')}</span>
              <span>{formatVND(selectedOrder.subtotal)}</span>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {lang === 'vi' ? 'Lịch sử giao dịch' : 'Transaction History'}
              </h3>
              <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
                {selectedOrder.transactions.map((tx) => (
                  <li key={tx.id}>
                    <span className="font-medium text-[var(--text-main)]">{tx.timestamp}</span> —{' '}
                    {pickText(tx.note, lang)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
