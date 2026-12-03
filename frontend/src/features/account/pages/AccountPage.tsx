import React, { useMemo, useState } from 'react';
import { LogOut, Package, User } from 'lucide-react';
import { StarOrnament } from '@/shared/components/ArtPlaceholders';
import { ModalDialog } from '@/shared/components/ModalDialog';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useApp } from '@/shared/context/AppContext';
import type { Order } from '@/shared/types';
import { formatVND, pickText } from '@/shared/utils/format';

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
          <Card className="mx-auto max-w-lg border-2 p-6 sm:p-8">
            <Button
              type="button"
              variant="accent"
              size="lg"
              onClick={loginMockGoogle}
              className="w-full"
            >
              <User className="h-4 w-4" strokeWidth={1.7} />
              <span>{t('account.googleBtn')}</span>
            </Button>

            <div className="my-6 flex items-center gap-3 text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
              <span className="h-px flex-1 bg-[var(--border-hairline)]" />
              <span>OR</span>
              <span className="h-px flex-1 bg-[var(--border-hairline)]" />
            </div>

            <Tabs
              value={authTab}
              onValueChange={(v) => {
                setAuthTab(v as 'login' | 'register');
                setAuthError('');
              }}
              className="mb-5"
            >
              <TabsList className="grid w-full grid-cols-2 gap-0 border border-[var(--border-strong)]">
                <TabsTrigger value="login" className="border-0">
                  {t('account.tabLogin')}
                </TabsTrigger>
                <TabsTrigger value="register" className="border-0">
                  {t('account.tabRegister')}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {authError && (
              <div className="mb-4 border border-[var(--border-strong)] bg-[var(--accent-surface)] px-3 py-2 text-xs font-medium">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authTab === 'register' && (
                <>
                  <div>
                    <Label htmlFor="acc-name" className="mb-1">
                      {t('checkout.fullName')}
                    </Label>
                    <Input
                      id="acc-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="acc-phone" className="mb-1">
                      {t('checkout.phone')}
                    </Label>
                    <Input
                      id="acc-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="acc-email" className="mb-1">
                  {t('checkout.email')}
                </Label>
                <Input
                  id="acc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="acc-pass" className="mb-1">
                  {t('account.password')}
                </Label>
                <Input
                  id="acc-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <Button type="submit" size="lg" className="w-full">
                {authTab === 'login' ? t('account.loginBtn') : t('account.registerBtn')}
              </Button>
            </form>
          </Card>
        ) : (
          <section className="space-y-8">
            <Card tone="contrast" className="flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
                  {t('account.signedInAs')} · {currentUser.provider.toUpperCase()}
                </span>
                <h2 className="mt-1 font-display text-3xl font-semibold">{currentUser.name}</h2>
                <p className="text-sm text-[var(--text-contrast-muted)]">
                  {currentUser.email} · {currentUser.phone}
                </p>
              </div>
              <Button type="button" variant="contrastOutline" size="sm" onClick={logoutCustomer}>
                <LogOut className="h-3.5 w-3.5" />
                <span>{t('account.logout')}</span>
              </Button>
            </Card>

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
                            <Badge variant="contrast">{ord.orderStatus}</Badge>
                            <Badge variant="accent">{ord.paymentStatus}</Badge>
                          </div>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">{ord.createdAt}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-bold">{formatVND(ord.subtotal)}</span>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setSelectedOrder(ord)}
                        >
                          {t('account.viewDetail')}
                        </Button>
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
