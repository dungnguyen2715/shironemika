import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Copy, QrCode, Truck } from 'lucide-react';
import { StarOrnament } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Textarea } from '@/shared/components/ui/textarea';
import { useApp } from '@/shared/context/AppContext';
import { vietnamLocations } from '@/shared/data/mockLocations';
import type { Order } from '@/shared/types';
import { formatVND, getEffectivePrice, pickText } from '@/shared/utils/format';

type CheckoutStep = 'form' | 'payment' | 'confirmed';

const MockQrMatrix: React.FC<{ seedText: string }> = ({ seedText }) => {
  const size = 15;
  const cells: boolean[] = [];
  let hash = 7;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 999983;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= size - 4;
      const inBottomLeft = r >= size - 4 && c < 4;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r >= size - 4 ? r - (size - 4) : r;
        const lc = c >= size - 4 ? c - (size - 4) : c;
        const border = lr === 0 || lr === 3 || lc === 0 || lc === 3;
        const core = lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2;
        cells.push(border || core);
      } else {
        const v = (hash + r * 17 + c * 29 + r * c) % 3;
        cells.push(v === 0);
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-44 w-44 border-2 border-[#F7E4A4] bg-[#F0F5FF] p-2.5 text-[#202A56]"
      role="img"
      aria-label="Mock Payment QR Code"
    >
      {cells.map((filled, idx) =>
        filled ? (
          <rect
            key={idx}
            x={idx % size}
            y={Math.floor(idx / size)}
            width={0.92}
            height={0.92}
            fill="currentColor"
          />
        ) : null
      )}
    </svg>
  );
};

export const CheckoutPage: React.FC = () => {
  const { cart, products, cartSubtotal, currentUser, placeOrder, lang, t } = useApp();

  const [step, setStep] = useState<CheckoutStep>('form');
  const [fullName, setFullName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [province, setProvince] = useState(vietnamLocations[0].name);
  const [ward, setWard] = useState(vietnamLocations[0].wards[0]);
  const [addressDetail, setAddressDetail] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard'>('standard');
  const [formError, setFormError] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [transferMemo] = useState(() => `MIKA${Math.floor(100000 + Math.random() * 899999)}`);

  const currentWards = useMemo(() => {
    return vietnamLocations.find((p) => p.name === province)?.wards ?? [];
  }, [province]);

  const handleProvinceChange = (nextProvince: string) => {
    setProvince(nextProvince);
    const nextWards = vietnamLocations.find((p) => p.name === nextProvince)?.wards ?? [];
    setWard(nextWards[0] ?? '');
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim() || !phone.trim() || !email.trim() || !province || !ward || !addressDetail.trim()) {
      setFormError(t('checkout.errRequired'));
      return;
    }
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length < 9 || cleanDigits.length > 11) {
      setFormError(t('checkout.errPhone'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError(t('checkout.errEmail'));
      return;
    }

    setStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmPayment = () => {
    const order = placeOrder({
      customerName: fullName,
      phone,
      email,
      province,
      ward,
      addressDetail,
      transferMemo,
    });
    setConfirmedOrder(order);
    setStep('confirmed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyValue = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  if (cart.length === 0 && step !== 'confirmed') {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-display text-4xl font-semibold">{t('cart.empty')}</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">{t('cart.emptyHint')}</p>
          <Button asChild className="mt-6">
            <Link to="/shop">
              <ArrowLeft className="h-4 w-4" />
              <span>{t('confirm.backToShop')}</span>
            </Link>
          </Button>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      {/* Contrast Stepper Banner */}
      <section className="border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--accent)]">
            <StarOrnament size={12} />
            <span>{t('checkout.eyebrow')}</span>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-xs tracking-[0.14em] uppercase">
            {[
              { id: 'form', label: t('checkout.step1') },
              { id: 'payment', label: t('checkout.step2') },
              { id: 'confirmed', label: t('checkout.step3') },
            ].map((s) => (
              <Badge
                key={s.id}
                variant={step === s.id ? 'accent' : 'contrastOutline'}
                className="px-3.5 py-1.5 text-xs"
              >
                {s.label}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        {/* STEP 1: Shipping & Contact Form */}
        {step === 'form' && (
          <div className="grid gap-10 lg:grid-cols-12">
            <form onSubmit={handleProceedToPayment} noValidate className="space-y-6 lg:col-span-7">
              <div className="border-l-4 border-[var(--accent)] bg-[var(--bg-contrast)] px-4 py-3 text-xs font-medium text-[var(--text-contrast)]">
                {t('checkout.guestNotice')}
              </div>

              <h1 className="font-display text-3xl font-semibold">{t('checkout.title')}</h1>

              {formError && (
                <div
                  role="alert"
                  className="border border-[var(--border-strong)] bg-[var(--accent-surface)] px-4 py-3 text-sm font-medium"
                >
                  {formError}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="chk-name" className="mb-1.5">
                    {t('checkout.fullName')} *
                  </Label>
                  <Input
                    id="chk-name"
                    name="fullname"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('checkout.fullNamePlaceholder')}
                  />
                  <div className="field-error-msg">{t('checkout.errRequired')}</div>
                </div>

                <div>
                  <Label htmlFor="chk-phone" className="mb-1.5">
                    {t('checkout.phone')} *
                  </Label>
                  <Input
                    id="chk-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t('checkout.phonePlaceholder')}
                  />
                  <div className="field-error-msg">{t('checkout.errPhone')}</div>
                </div>
              </div>

              <div>
                <Label htmlFor="chk-email" className="mb-1">
                  {t('checkout.email')} *
                </Label>
                <span className="mb-1.5 block text-xs text-[var(--text-muted)]">
                  Format: you@example.com
                </span>
                <Input
                  id="chk-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('checkout.emailPlaceholder')}
                />
                <div className="field-error-msg">{t('checkout.errEmail')}</div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="chk-province" className="mb-1.5">
                    {t('checkout.province')} *
                  </Label>
                  <Select value={province} onValueChange={handleProvinceChange}>
                    <SelectTrigger id="chk-province">
                      <SelectValue placeholder={t('checkout.selectProvince')} />
                    </SelectTrigger>
                    <SelectContent>
                      {vietnamLocations.map((loc) => (
                        <SelectItem key={loc.name} value={loc.name}>
                          {loc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="chk-ward" className="mb-1.5">
                    {t('checkout.ward')} *
                  </Label>
                  <Select value={ward} onValueChange={setWard}>
                    <SelectTrigger id="chk-ward">
                      <SelectValue placeholder={t('checkout.selectWard')} />
                    </SelectTrigger>
                    <SelectContent>
                      {currentWards.map((w) => (
                        <SelectItem key={w} value={w}>
                          {w}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="chk-address" className="mb-1.5">
                  {t('checkout.address')} *
                </Label>
                <Textarea
                  id="chk-address"
                  name="address"
                  required
                  rows={2}
                  autoComplete="street-address"
                  value={addressDetail}
                  onChange={(e) => setAddressDetail(e.target.value)}
                  placeholder={t('checkout.addressPlaceholder')}
                />
                <div className="field-error-msg">{t('checkout.errRequired')}</div>
              </div>

              <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
                <h2 className="text-xs font-semibold tracking-[0.14em] uppercase">
                  {t('checkout.deliveryMethod')}
                </h2>
                <RadioGroup
                  value={deliveryMethod}
                  onValueChange={(v) => setDeliveryMethod(v as 'standard')}
                >
                  <label className="flex cursor-pointer items-start gap-3 border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4">
                    <RadioGroupItem value="standard" id="del-std" className="mt-1" />
                    <Truck className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} />
                    <div>
                      <p className="text-sm font-semibold">{t('checkout.deliveryStandard')}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        {t('checkout.deliveryStandardDesc')}
                      </p>
                    </div>
                  </label>
                </RadioGroup>

                <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-4">
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase">
                    {t('checkout.shippingBoxTitle')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {t('checkout.shippingBoxDesc')}
                  </p>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full text-[var(--accent)]">
                {t('checkout.proceedPayment')}
              </Button>
            </form>

            {/* Substantial Contrast Order Summary Card */}
            <aside className="lg:col-span-5">
              <Card tone="contrast" className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-[var(--accent)]">
                    {t('checkout.orderSummary')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y divide-[var(--border-contrast)]">
                    {cart.map((ci) => {
                      const p = products.find((item) => item.id === ci.productId);
                      if (!p) return null;
                      const unit = getEffectivePrice(p.price, p.discountPrice);
                      return (
                        <li key={ci.productId} className="flex justify-between gap-3 py-3 text-sm">
                          <div>
                            <p className="font-medium">{pickText(p.name, lang)}</p>
                            <p className="text-xs text-[var(--text-contrast-muted)]">
                              × {ci.quantity}
                            </p>
                          </div>
                          <span className="shrink-0 font-semibold">
                            {formatVND(unit * ci.quantity)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-4 border-t-2 border-[var(--accent)] pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--accent)]">
                        {t('cart.subtotal')}
                      </span>
                      <span className="font-display text-3xl font-semibold">
                        {formatVND(cartSubtotal)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[var(--text-contrast-muted)]">
                      {t('cart.shippingNote')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </aside>
          </div>
        )}

        {/* STEP 2: QR Code Bank Transfer */}
        {step === 'payment' && (
          <Card tone="contrast" className="mx-auto max-w-3xl p-6 sm:p-10">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[var(--accent)]">
              <QrCode className="h-4 w-4" strokeWidth={1.7} />
              <span>BANK TRANSFER VIA QR</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {t('payment.title')}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-contrast-muted)]">
              {t('payment.subtitle')}
            </p>

            <div className="mt-8 grid items-center gap-8 border-y border-[var(--border-contrast)] py-8 md:grid-cols-12">
              <div className="flex flex-col items-center md:col-span-5">
                <MockQrMatrix seedText={`${transferMemo}-${cartSubtotal}`} />
                <span className="mt-3 text-center text-[11px] text-[var(--text-contrast-muted)]">
                  {t('payment.qrCaption')}
                </span>
              </div>

              <div className="space-y-3.5 text-sm md:col-span-7">
                {[
                  { key: 'bank', label: t('payment.bankName'), value: 'Vietcombank (Mock Prototype)' },
                  { key: 'acc', label: t('payment.accountNumber'), value: '0071 000 882 991', copyable: true },
                  { key: 'holder', label: t('payment.accountHolder'), value: 'SHIRONE MIKA' },
                  { key: 'amt', label: t('payment.amount'), value: formatVND(cartSubtotal), copyable: true },
                  { key: 'memo', label: t('payment.memo'), value: transferMemo, copyable: true },
                ].map((row) => (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-3 border-b border-[var(--border-contrast)] pb-2.5"
                  >
                    <div>
                      <span className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--accent)]">
                        {row.label}
                      </span>
                      <span className="font-semibold">{row.value}</span>
                    </div>
                    {row.copyable && (
                      <Button
                        type="button"
                        variant="contrastOutline"
                        size="sm"
                        onClick={() => copyValue(row.key, row.value)}
                        className="h-7 px-2.5 text-[10px]"
                      >
                        {copiedField === row.key ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{copiedField === row.key ? t('common.copied') : 'Copy'}</span>
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[var(--text-contrast-muted)]">
              {t('payment.policyNote')}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="accent"
                size="lg"
                onClick={handleConfirmPayment}
                className="flex-1"
              >
                {t('payment.confirmBtn')}
              </Button>
              <Button
                type="button"
                variant="contrastOutline"
                size="lg"
                onClick={() => setStep('form')}
              >
                {t('payment.backToEdit')}
              </Button>
            </div>
          </Card>
        )}

        {/* STEP 3: Order Confirmation */}
        {step === 'confirmed' && confirmedOrder && (
          <Card className="mx-auto max-w-3xl border-2 p-6 sm:p-10">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-[var(--text-muted)]">
              <CheckCircle2 className="h-4 w-4 text-[var(--text-main)]" strokeWidth={1.8} />
              <span>{t('confirm.eyebrow')}</span>
            </div>

            <h1 className="mt-3 font-display text-4xl font-semibold">{t('confirm.title')}</h1>

            <Badge variant="contrast" className="mt-5 px-4 py-2 text-xs">
              {t('confirm.orderNumber')}: {confirmedOrder.orderNumber}
            </Badge>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
              {t('confirm.desc')}
            </p>

            <div className="mt-6 border-t border-[var(--border-hairline)] pt-5 text-sm">
              <p className="font-semibold">
                {confirmedOrder.customerName} · {confirmedOrder.phone}
              </p>
              <p className="mt-1 text-[var(--text-muted)]">
                {confirmedOrder.addressDetail}, {confirmedOrder.ward}, {confirmedOrder.province}
              </p>

              <ul className="mt-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {confirmedOrder.items.map((item) => (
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

              <div className="mt-3 flex justify-between text-base font-bold">
                <span>{t('cart.subtotal')}</span>
                <span>{formatVND(confirmedOrder.subtotal)}</span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/shop">{t('confirm.backToShop')}</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/account">{t('confirm.viewAccount')}</Link>
              </Button>
            </div>
          </Card>
        )}
      </main>

      <SiteFooter />
    </div>
  );
};
