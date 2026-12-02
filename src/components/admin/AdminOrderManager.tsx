import React, { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Order, OrderStatus, PaymentStatus } from '../../types';
import { formatVND, pickText } from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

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
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`border px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase transition ${
              statusFilter === st
                ? 'border-[var(--border-strong)] bg-[var(--accent)] font-semibold text-[var(--accent-ink)]'
                : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast)]">
              <th className="px-4 py-3">{lang === 'vi' ? 'Mã đơn' : 'Order #'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Khách hàng' : 'Customer'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Tổng tiền' : 'Subtotal'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Thanh toán' : 'Payment'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Trạng thái' : 'Status'}</th>
              <th className="px-4 py-3 text-right">{lang === 'vi' ? 'Chi tiết' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {filteredOrders.map((ord) => (
              <tr key={ord.id} className="hover:bg-[var(--bg-subtle)]">
                <td className="px-4 py-3.5 font-semibold">
                  {ord.orderNumber}
                  <span className="block text-[11px] font-normal text-[var(--text-muted)]">
                    {ord.createdAt}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium">{ord.customerName}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {ord.phone} · {ord.isGuest ? 'Guest' : 'Member'}
                  </p>
                </td>
                <td className="px-4 py-3.5 font-semibold">{formatVND(ord.subtotal)}</td>
                <td className="px-4 py-3.5">
                  <span className="border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] uppercase">
                    {ord.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="bg-[var(--accent)] px-2 py-0.5 text-[11px] font-semibold uppercase text-[var(--accent-ink)]">
                    {ord.orderStatus}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => setSelectedOrderId(ord.id)}
                    className="inline-flex items-center gap-1 border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium uppercase hover:bg-[var(--accent-surface)]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{t('account.viewDetail')}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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

            {/* Update Controls */}
            <div className="grid gap-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">
                  {lang === 'vi' ? 'Trạng thái thanh toán' : 'Payment Status'}
                </label>
                <select
                  value={selectedOrder.paymentStatus}
                  onChange={(e) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      selectedOrder.orderStatus,
                      e.target.value as PaymentStatus
                    )
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                >
                  <option value="unpaid">unpaid</option>
                  <option value="pending_verification">pending_verification</option>
                  <option value="paid">paid</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">
                  {lang === 'vi' ? 'Trạng thái đơn hàng' : 'Order Status'}
                </label>
                <select
                  value={selectedOrder.orderStatus}
                  onChange={(e) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      e.target.value as OrderStatus,
                      selectedOrder.paymentStatus
                    )
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                >
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="packing">packing</option>
                  <option value="shipped">shipped</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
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
