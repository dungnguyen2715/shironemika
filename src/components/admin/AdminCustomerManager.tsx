import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { CustomerAccount } from '../../types';
import { formatVND } from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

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
      <div className="overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast)]">
              <th className="px-4 py-3">{lang === 'vi' ? 'Khách hàng' : 'Customer'}</th>
              <th className="px-4 py-3">Email / Phone</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Loại' : 'Type'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Số đơn' : 'Orders'}</th>
              <th className="px-4 py-3">{lang === 'vi' ? 'Tổng chi tiêu' : 'Total Spent'}</th>
              <th className="px-4 py-3 text-right">{lang === 'vi' ? 'Chi tiết' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {customers.map((cust) => {
              const custOrders = getCustomerOrders(cust);
              const spent = custOrders
                .filter((o) => o.orderStatus !== 'cancelled')
                .reduce((acc, o) => acc + o.subtotal, 0);
              return (
                <tr key={cust.id} className="hover:bg-[var(--bg-subtle)]">
                  <td className="px-4 py-3.5 font-semibold">{cust.name}</td>
                  <td className="px-4 py-3.5 text-xs text-[var(--text-muted)]">
                    <span className="block">{cust.email}</span>
                    <span>{cust.phone}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="border border-[var(--border-hairline)] px-2 py-0.5 text-[10px] uppercase">
                      {cust.provider}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-medium">{custOrders.length}</td>
                  <td className="px-4 py-3.5 font-semibold">{formatVND(spent)}</td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(cust)}
                      className="inline-flex items-center gap-1 border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium uppercase hover:bg-[var(--accent-surface)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{lang === 'vi' ? 'Xem' : 'View'}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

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
