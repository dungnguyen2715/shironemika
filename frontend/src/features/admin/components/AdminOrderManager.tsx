import React, { useMemo, useState } from 'react';
import { Check, Eye } from 'lucide-react';
import { ModalDialog } from '@/shared/components/ModalDialog';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';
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
import type { Order, OrderStatus } from '@/shared/types';
import { formatVND, orderStatusLabel, paymentStatusLabel, pickText } from '@/shared/utils/format';

export const AdminOrderManager: React.FC = () => {
  const { orders, updateOrderStatus, verifyOrderPayment, resourceStatus, lang, t } = useApp();
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>('pending');
  const [statusReason, setStatusReason] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [transactionReference, setTransactionReference] = useState('');
  const [verificationNote, setVerificationNote] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusSaved, setStatusSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.orderStatus === statusFilter);
  }, [orders, statusFilter]);

  const selectedOrder: Order | null =
    orders.find((o) => o.id === selectedOrderId) ?? null;

  const selectOrder = (order: Order) => {
    setSelectedOrderId(order.id);
    setNextStatus(order.orderStatus);
    setStatusReason('');
    setAmountPaid(String(order.subtotal));
    setTransactionReference('');
    setVerificationNote('');
    setActionError('');
    setStatusSaved(false);
  };

  const submitStatus = async () => {
    if (!selectedOrder || statusReason.trim().length < 3) return;
    setBusy(true); setActionError(''); setStatusSaved(false);
    try {
      await updateOrderStatus(selectedOrder.id, nextStatus, statusReason.trim());
      setStatusReason('');
      setStatusSaved(true);
      window.setTimeout(() => setStatusSaved(false), 3000);
    }
    catch (error) { setActionError(error instanceof Error ? error.message : 'Could not update order status.'); }
    finally { setBusy(false); }
  };

  const submitVerification = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedOrder) return;
    setBusy(true); setActionError('');
    try {
      await verifyOrderPayment(selectedOrder.id, { amountPaid: Number(amountPaid), transactionReference: transactionReference.trim(), note: verificationNote.trim() });
    } catch (error) { setActionError(error instanceof Error ? error.message : 'Could not verify payment.'); }
    finally { setBusy(false); }
  };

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
            {st === 'all' ? (lang === 'vi' ? 'Tất cả' : 'All') : orderStatusLabel(st, lang)}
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
          {filteredOrders.length === 0 && <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-[var(--text-muted)]">{resourceStatus.orders.loading ? (lang === 'vi' ? 'Đang tải đơn hàng…' : 'Loading orders…') : (lang === 'vi' ? 'Không có đơn hàng phù hợp.' : 'No matching orders.')}</TableCell></TableRow>}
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
                <Badge variant="outline">{paymentStatusLabel(ord.paymentStatus, lang)}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant="accent">{orderStatusLabel(ord.orderStatus, lang)}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => selectOrder(ord)}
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
                  {lang === 'vi' ? 'Thanh toán' : 'Payment'}
                </Label>
                <Badge variant="outline">{paymentStatusLabel(selectedOrder.paymentStatus, lang)}</Badge>
              </div>

              <div>
                <Label className="mb-1.5">
                  {lang === 'vi' ? 'Trạng thái đơn hàng' : 'Order Status'}
                </Label>
                <Select
                  value={nextStatus}
                  onValueChange={(v) => setNextStatus(v as OrderStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending" disabled>{orderStatusLabel('pending', lang)}</SelectItem>
                    <SelectItem value="confirmed">{orderStatusLabel('confirmed', lang)}</SelectItem>
                    <SelectItem value="packing">{orderStatusLabel('packing', lang)}</SelectItem>
                    <SelectItem value="shipped">{orderStatusLabel('shipped', lang)}</SelectItem>
                    <SelectItem value="completed">{orderStatusLabel('completed', lang)}</SelectItem>
                    <SelectItem value="cancelled">{orderStatusLabel('cancelled', lang)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1.5">{lang === 'vi' ? 'Lý do cập nhật trạng thái' : 'Status change reason'}</Label>
                <Textarea rows={2} value={statusReason} onChange={(e) => setStatusReason(e.target.value)} minLength={3} maxLength={500} />
                <p className="mt-1 text-xs text-[var(--text-muted)]">{lang === 'vi' ? 'Lý do này sẽ hiển thị trong lịch sử đơn hàng của khách.' : 'Customers will see this reason in their order history.'}</p>
                <Button type="button" className="mt-2" disabled={busy || !statusReason.trim() || nextStatus === selectedOrder.orderStatus} onClick={() => void submitStatus()}>
                  {busy ? (lang === 'vi' ? 'Đang lưu…' : 'Saving…') : (lang === 'vi' ? 'Lưu trạng thái' : 'Save status')}
                </Button>
                {statusSaved && <p role="status" aria-live="polite" className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700"><Check className="h-4 w-4" />{lang === 'vi' ? 'Đã cập nhật trạng thái đơn hàng.' : 'Order status updated successfully.'}</p>}
              </div>
            </div>

            {selectedOrder.paymentStatus === 'pending_verification' && (
              <form onSubmit={submitVerification} className="space-y-3 border border-[var(--border-strong)] p-4">
                <h3 className="font-semibold">{lang === 'vi' ? 'Xác minh chuyển khoản' : 'Verify bank transfer'}</h3>
                <p className="text-xs text-[var(--text-muted)]">{lang === 'vi' ? 'Chỉ xác nhận sau khi đã đối chiếu giao dịch ngân hàng.' : 'Confirm only after matching the bank transaction.'}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><Label className="mb-1">{lang === 'vi' ? 'Số tiền nhận' : 'Amount received'}</Label><Input type="number" min={1} value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} required /></div>
                  <div><Label className="mb-1">{lang === 'vi' ? 'Mã giao dịch ngân hàng' : 'Bank transaction reference'}</Label><Input value={transactionReference} onChange={(e) => setTransactionReference(e.target.value)} minLength={3} maxLength={128} required /></div>
                  <div className="sm:col-span-2"><Label className="mb-1">{lang === 'vi' ? 'Ghi chú xác minh' : 'Verification note'}</Label><Textarea rows={2} value={verificationNote} onChange={(e) => setVerificationNote(e.target.value)} minLength={3} maxLength={500} required /></div>
                </div>
                <Button type="submit" disabled={busy}>{lang === 'vi' ? 'Xác nhận đã nhận tiền' : 'Confirm payment received'}</Button>
              </form>
            )}
            {actionError && <p role="alert" className="border border-[var(--border-strong)] bg-[var(--accent-surface)] px-3 py-2 text-sm">{actionError}</p>}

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
              {selectedOrder.transactions.length === 0 && <li>{resourceStatus.orders.loading ? (lang === 'vi' ? 'Đang tải…' : 'Loading…') : (lang === 'vi' ? 'Chưa có lịch sử được trả về từ API.' : 'No history returned by the API.')}</li>}
              </ul>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
