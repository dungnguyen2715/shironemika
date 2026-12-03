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
import type { CustomerAccount } from '@/shared/types';
import { formatVND } from '@/shared/utils/format';

export const AdminCustomerManager: React.FC = () => {
  const { customers, orders, lang } = useApp();
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerAccount | null>(null);

  const getCustomerOrders = (cust: CustomerAccount) =>
    orders.filter(
      (o) =>
        o.customerId === cust.id || o.email.toLowerCase() === cust.email.toLowerCase()
    );

  return (
    <div className="space-y-5">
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
            const custOrders = getCustomerOrders(cust);
            const spent = custOrders
              .filter((o) => o.orderStatus !== 'cancelled')
              .reduce((acc, o) => acc + o.subtotal, 0);
            return (
              <TableRow key={cust.id}>
                <TableCell className="font-semibold">{cust.name}</TableCell>
                <TableCell className="text-xs text-[var(--text-muted)]">
                  <span className="block">{cust.email}</span>
                  <span>{cust.phone}</span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{cust.provider}</Badge>
                </TableCell>
                <TableCell className="font-medium">{custOrders.length}</TableCell>
                <TableCell className="font-semibold">{formatVND(spent)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedCustomer(cust)}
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
        open={selectedCustomer !== null}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer ? selectedCustomer.name : ''}
      >
        {selectedCustomer && (
          <div className="space-y-5 text-sm">
            <div className="border-b border-[var(--border-hairline)] pb-4">
              <p>
                <strong>Email:</strong> {selectedCustomer.email}
              </p>
              <p>
                <strong>Phone:</strong> {selectedCustomer.phone}
              </p>
              <p>
                <strong>Account Type:</strong> {selectedCustomer.provider.toUpperCase()} · Joined{' '}
                {selectedCustomer.joinedAt}
              </p>
            </div>

            <div>
              <h3 className="mb-3 font-display text-xl font-semibold">
                {lang === 'vi' ? 'Lịch sử đơn hàng' : 'Order History'}
              </h3>
              {getCustomerOrders(selectedCustomer).length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No orders yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {getCustomerOrders(selectedCustomer).map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
                    >
                      <div>
                        <p className="font-semibold">{ord.orderNumber}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {ord.createdAt} · {ord.orderStatus} · {ord.paymentStatus}
                        </p>
                      </div>
                      <span className="font-semibold">{formatVND(ord.subtotal)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
