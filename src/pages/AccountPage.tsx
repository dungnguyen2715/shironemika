import React, { useMemo, useState } from 'react';
import { LogOut, Package, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';
import { StarOrnament } from '../components/ArtPlaceholders';
import { ModalDialog } from '../components/ModalDialog';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { formatVND, pickText } from '../utils/format';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    orders,
    loginMockGoogle,
    loginMockEmail,
    registerMockEmail,
    logoutCustomer,
    lang,
    t,
  } = useApp();

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('linh.tran@example.com');
  const [password, setPassword] = useState('demo1234');
  const [authError, setAuthError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const userOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter(
      (o) =>
        o.customerId === currentUser.id ||
        o.email.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [currentUser, orders]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authTab === 'login') {
      const res = loginMockEmail(email);
      if (!res.ok) setAuthError(res.error ?? 'Error');
    } else {
      if (!name.trim() || !email.trim() || !phone.trim()) {
        setAuthError(t('checkout.errRequired'));
        return;
      }
      const res = registerMockEmail(name, email, phone);
      if (!res.ok) setAuthError(res.error ?? 'Error');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      {/* Contrast Banner */}
      <section className="border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--accent)]">
            <StarOrnament size={12} />
            <span>{t('account.eyebrow')}</span>
          </div>
          <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">
            {t('account.title')}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-contrast-muted)]">
            {t('account.guestHint')}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        {!currentUser ? (
          <section className="mx-auto max-w-lg border-2 border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8">
            <button
              type="button"
              onClick={loginMockGoogle}
              className="flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--accent)] px-4 py-3 text-xs font-bold tracking-[0.14em] uppercase text-[var(--accent-ink)] transition hover:opacity-90"
            >
              <User className="h-4 w-4" strokeWidth={1.7} />
              <span>{t('account.googleBtn')}</span>
            </button>

            <div className="my-6 flex items-center gap-3 text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
              <span className="h-px flex-1 bg-[var(--border-hairline)]" />
              <span>OR</span>
              <span className="h-px flex-1 bg-[var(--border-hairline)]" />
            </div>

            <div className="mb-5 grid grid-cols-2 border border-[var(--border-strong)]">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`py-2.5 text-xs font-semibold tracking-[0.14em] uppercase ${
                  authTab === 'login'
                    ? 'bg-[var(--bg-contrast)] text-[var(--accent)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {t('account.tabLogin')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError('');
                }}
                className={`py-2.5 text-xs font-semibold tracking-[0.14em] uppercase ${
                  authTab === 'register'
                    ? 'bg-[var(--bg-contrast)] text-[var(--accent)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {t('account.tabRegister')}
              </button>
            </div>

            {authError && (
              <div className="mb-4 border border-[var(--border-strong)] bg-[var(--accent-surface)] px-3 py-2 text-xs font-medium">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authTab === 'register' && (
                <>
                  <div>
                    <label htmlFor="acc-name" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em]">
                      {t('checkout.fullName')}
                    </label>
                    <input
                      id="acc-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="acc-phone" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em]">
                      {t('checkout.phone')}
                    </label>
                    <input
                      id="acc-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="acc-email" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em]">
                  {t('checkout.email')}
                </label>
                <input
                  id="acc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="acc-pass" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em]">
                  {t('account.password')}
                </label>
                <input
                  id="acc-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full border border-[var(--border-strong)] bg-[var(--bg-contrast)] py-3 text-xs font-bold tracking-[0.16em] uppercase text-[var(--text-contrast)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                {authTab === 'login' ? t('account.loginBtn') : t('account.registerBtn')}
              </button>
            </form>
          </section>
        ) : (
          <section className="space-y-8">
            {/* Profile Banner in Substantial Contrast */}
            <div className="anime-halftone-contrast flex flex-wrap items-center justify-between gap-4 border-2 border-[var(--accent)] bg-[var(--bg-contrast)] p-6 text-[var(--text-contrast)]">
              <div>
                <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
                  {t('account.signedInAs')} · {currentUser.provider.toUpperCase()}
                </span>
                <h2 className="mt-1 font-display text-3xl font-semibold">{currentUser.name}</h2>
                <p className="text-sm text-[var(--text-contrast-muted)]">
                  {currentUser.email} · {currentUser.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={logoutCustomer}
                className="inline-flex items-center gap-2 border border-[var(--border-contrast)] px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t('account.logout')}</span>
              </button>
            </div>

            {/* Order History */}
            <div>
              <h2 className="font-display text-3xl font-semibold">{t('account.historyTitle')}</h2>
              {userOrders.length === 0 ? (
                <div className="mt-4 border border-dashed border-[var(--border-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
                  {t('account.noOrders')}
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {userOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5"
                    >
                      <div className="flex items-start gap-3">
                        <Package className="mt-1 h-4 w-4 text-[var(--text-muted)]" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold">{ord.orderNumber}</span>
                            <span className="bg-[var(--bg-contrast)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--accent)]">
                              {ord.orderStatus}
                            </span>
                            <span className="bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--accent-ink)]">
                              {ord.paymentStatus}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">{ord.createdAt}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-bold">{formatVND(ord.subtotal)}</span>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(ord)}
                          className="border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-3.5 py-1.5 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--text-contrast)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                        >
                          {t('account.viewDetail')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <ModalDialog
        open={selectedOrder !== null}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `${t('account.orderDetailTitle')} · ${selectedOrder.orderNumber}`
            : ''
        }
      >
        {selectedOrder && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-3 border-b border-[var(--border-hairline)] pb-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase text-[var(--text-muted)]">{t('checkout.fullName')}</p>
                <p className="font-semibold">{selectedOrder.customerName}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {selectedOrder.phone} · {selectedOrder.email}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase text-[var(--text-muted)]">{t('checkout.address')}</p>
                <p>
                  {selectedOrder.addressDetail}, {selectedOrder.ward}, {selectedOrder.province}
                </p>
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {selectedOrder.items.map((i) => (
                <li key={i.productId} className="flex justify-between py-2.5">
                  <span>
                    {pickText(i.name, lang)} × {i.quantity}
                  </span>
                  <span className="font-semibold">{formatVND(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="flex justify-between border-t border-[var(--border-strong)] pt-3 text-base font-bold">
              <span>{t('cart.subtotal')}</span>
              <span>{formatVND(selectedOrder.subtotal)}</span>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Log
              </p>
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

      <SiteFooter />
    </div>
  );
};
