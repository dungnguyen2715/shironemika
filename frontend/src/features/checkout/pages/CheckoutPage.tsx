import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, ChevronDown, Copy, ExternalLink, QrCode, Truck } from 'lucide-react';
import { toDataURL as createQrDataUrl } from 'qrcode';
import { StarOrnament } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group';
import { Textarea } from '@/shared/components/ui/textarea';
import { useApp } from '@/shared/context/AppContext';
import { ApiError } from '@/shared/api/client';
import { ordersApi, type CheckoutOrder } from '@/shared/api/orders';
import { toOrder } from '@/shared/api/mappers';
import type { Order } from '@/shared/types';
import { formatVND, getEffectivePrice, pickText } from '@/shared/utils/format';
import { getCachedProvinces, getCachedWards, loadProvinces, loadWards, type ProvinceOption, type WardOption } from '@/shared/api/vietnamLocations';

type CheckoutStep = 'form' | 'payment' | 'confirmed';

function formatCountdown(totalSeconds: number): string {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

const CHECKOUT_ATTEMPT_STORAGE_KEY = 'mika_checkout_attempt_v1';

interface CheckoutAttempt {
  idempotencyKey: string;
  guestOrderKey?: string;
}

function makeCheckoutAttempt(): CheckoutAttempt {
  return {
    idempotencyKey: crypto.randomUUID(),
    guestOrderKey: Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join(''),
  };
}

function readCheckoutAttempt(): CheckoutAttempt | null {
  try {
    const value = sessionStorage.getItem(CHECKOUT_ATTEMPT_STORAGE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as Partial<CheckoutAttempt>;
    if (typeof parsed.idempotencyKey !== 'string' || !/^[A-Za-z0-9_-]{16,128}$/.test(parsed.idempotencyKey)) return null;
    return { idempotencyKey: parsed.idempotencyKey };
  } catch {
    return null;
  }
}

function saveCheckoutAttempt(attempt: CheckoutAttempt): void {
  try { sessionStorage.setItem(CHECKOUT_ATTEMPT_STORAGE_KEY, JSON.stringify({ idempotencyKey: attempt.idempotencyKey })); } catch { /* Keep the attempt in memory when storage is unavailable. */ }
}

function clearCheckoutAttempt(attempt?: CheckoutAttempt | null): void {
  try {
    const stored = readCheckoutAttempt();
    if (!attempt || stored?.idempotencyKey === attempt.idempotencyKey) sessionStorage.removeItem(CHECKOUT_ATTEMPT_STORAGE_KEY);
  } catch { /* The checkout can continue when storage is unavailable. */ }
}

function checkoutServerErrorMessage(error: ApiError, translate: (key: string) => string): string {
  const message = error.code === 'PAYOS_NOT_CONFIGURED'
    ? translate('checkout.payosNotConfigured')
    : error.code?.startsWith('PAYOS_')
      ? translate('checkout.payosUnavailable')
      : translate('checkout.serverUnavailable');
  return `${message}${error.requestId ? ` (${error.requestId})` : ''}`;
}

interface SearchableAddressSelectProps {
  id: string;
  value: string;
  selectedLabel: string;
  options: Array<{ code: string; name: string }>;
  placeholder: string;
  disabled?: boolean;
  onValueChange: (value: string) => void;
  noResultsLabel: string;
}

function foldAddressText(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('vi');
}

const SearchableAddressSelect: React.FC<SearchableAddressSelectProps> = ({
  id, value, selectedLabel, options, placeholder, disabled = false, onValueChange, noResultsLabel,
}) => {
  const [query, setQuery] = useState(selectedLabel);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const listId = `${id}-options`;
  const normalizedQuery = foldAddressText(query.trim());
  const filteredOptions = normalizedQuery
    ? options.filter((option) => foldAddressText(option.name).includes(normalizedQuery))
    : options;

  useEffect(() => {
    if (!open) setQuery(selectedLabel);
  }, [open, selectedLabel]);

  const choose = (option: { code: string; name: string }) => {
    onValueChange(option.code);
    setQuery(option.name);
    setOpen(false);
    setActiveIndex(0);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      if (filteredOptions.length) setActiveIndex((current) => Math.min(current < 0 ? 0 : current + 1, filteredOptions.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (filteredOptions.length) setActiveIndex((current) => current < 0 ? filteredOptions.length - 1 : Math.max(current - 1, 0));
    } else if (event.key === 'Enter' && open && filteredOptions[activeIndex]) {
      event.preventDefault();
      choose(filteredOptions[activeIndex]);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      setQuery(selectedLabel);
    }
  };

  return (
    <div className="relative">
      <Input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && filteredOptions[activeIndex] ? `${listId}-${filteredOptions[activeIndex].code}` : undefined}
        aria-required="true"
        autoComplete="off"
        value={query}
        disabled={disabled}
        placeholder={placeholder}
        className="pr-10"
        onFocus={() => { setOpen(true); setQuery(''); setActiveIndex(-1); }}
        onBlur={() => { setOpen(false); setQuery(selectedLabel); }}
        onChange={(event) => {
          const next = event.target.value;
          setQuery(next);
          setOpen(true);
          setActiveIndex(0);
          if (value && foldAddressText(next) !== foldAddressText(selectedLabel)) onValueChange('');
        }}
        onKeyDown={handleKeyDown}
      />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
      {open && !disabled && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1 shadow-lg"
        >
          {filteredOptions.length ? filteredOptions.map((option, index) => (
            <li
              id={`${listId}-${option.code}`}
              key={option.code}
              role="option"
              aria-selected={value === option.code}
              className={`cursor-pointer px-3 py-2 text-sm ${index === activeIndex ? 'bg-[var(--accent-surface)]' : ''}`}
              onPointerDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => choose(option)}
            >
              {option.name}
            </li>
          )) : (
            <li className="px-3 py-2 text-sm text-[var(--text-muted)]">{noResultsLabel}</li>
          )}
        </ul>
      )}
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { cart, products, cartSubtotal, currentUser, authStatus, recordOrder, clearCart, lang, t } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const returnOrderId = searchParams.get('orderId');
  const returnPaymentResult = searchParams.get('payment');

  const [step, setStep] = useState<CheckoutStep>('form');
  const [isRestoringOrder, setIsRestoringOrder] = useState(Boolean(returnOrderId));
  const [fullName, setFullName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [provinceCode, setProvinceCode] = useState('');
  const [wardCode, setWardCode] = useState('');
  const [provinces, setProvinces] = useState<ProvinceOption[]>(getCachedProvinces);
  const [wards, setWards] = useState<WardOption[]>([]);
  const [provinceLoading, setProvinceLoading] = useState(true);
  const [wardLoading, setWardLoading] = useState(false);
  const [provinceError, setProvinceError] = useState(false);
  const [wardError, setWardError] = useState(false);
  const [usingCachedProvinces, setUsingCachedProvinces] = useState(false);
  const [usingCachedWards, setUsingCachedWards] = useState(false);
  const [addressRetry, setAddressRetry] = useState(0);
  const [addressDetail, setAddressDetail] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard'>('standard');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<'checking' | 'cancelled' | ''>('');
  const [isRefreshingPayment, setIsRefreshingPayment] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<CheckoutOrder | null>(null);
  const [payosQrImage, setPayosQrImage] = useState('');
  const [payosQrError, setPayosQrError] = useState(false);
  const [clockNow, setClockNow] = useState(Date.now());
  const checkoutAttempt = useRef<CheckoutAttempt | null>(null);
  const recoveryAttemptKey = useRef<string | null>(null);
  const [isRetryingPaymentLink, setIsRetryingPaymentLink] = useState(false);
  const expirySyncOrderId = useRef<string | null>(null);
  const restoredOrderId = useRef<string | null>(null);
  const selectedProvince = provinces.find((item) => item.code === provinceCode);
  const selectedWard = wards.find((item) => item.code === wardCode);
  const province = selectedProvince?.name ?? '';
  const ward = selectedWard?.name ?? '';
  const expiresAtMs = paymentOrder?.expiresAt ? Date.parse(paymentOrder.expiresAt) : Number.NaN;
  const remainingSeconds = Number.isFinite(expiresAtMs) ? Math.max(0, Math.ceil((expiresAtMs - clockNow) / 1000)) : null;
  const orderExpired = step === 'payment' && confirmedOrder?.paymentStatus === 'unpaid' && remainingSeconds === 0;

  useEffect(() => {
    const qrPayload = paymentOrder?.payment?.payos?.qrCode;
    if (!qrPayload) {
      setPayosQrImage('');
      setPayosQrError(false);
      return;
    }

    let active = true;
    setPayosQrImage('');
    setPayosQrError(false);
    void createQrDataUrl(qrPayload, {
      width: 640,
      margin: 3,
      errorCorrectionLevel: 'M',
      color: { dark: '#172033', light: '#ffffff' },
    }).then((dataUrl) => {
      if (active) setPayosQrImage(dataUrl);
    }).catch(() => {
      if (active) setPayosQrError(true);
    });

    return () => { active = false; };
  }, [paymentOrder?.payment?.payos?.qrCode]);

  useEffect(() => {
    const controller = new AbortController();
    setProvinceLoading(true);
    setProvinceError(false);
    void loadProvinces(controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setProvinces(result.items);
      setUsingCachedProvinces(result.usedCache);
    }).catch(() => { if (!controller.signal.aborted) setProvinceError(true); })
      .finally(() => { if (!controller.signal.aborted) setProvinceLoading(false); });
    return () => controller.abort();
  }, [addressRetry]);

  useEffect(() => {
    setWards([]);
    setWardCode('');
    setWardError(false);
    setUsingCachedWards(false);
    if (!selectedProvince?.slug) {
      setWardLoading(false);
      return;
    }
    const controller = new AbortController();
    setWards(getCachedWards(selectedProvince.slug));
    setWardLoading(true);
    void loadWards(selectedProvince.slug, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setWards(result.items);
      setUsingCachedWards(result.usedCache);
    }).catch(() => { if (!controller.signal.aborted) setWardError(true); })
      .finally(() => { if (!controller.signal.aborted) setWardLoading(false); });
    return () => controller.abort();
  }, [selectedProvince?.slug, addressRetry]);

  useEffect(() => {
    if (step !== 'payment' || confirmedOrder?.paymentStatus !== 'unpaid' || !Number.isFinite(expiresAtMs)) return;
    const timer = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [step, confirmedOrder?.paymentStatus, expiresAtMs]);

  useEffect(() => {
    if (!returnOrderId || restoredOrderId.current === returnOrderId) return;
    restoredOrderId.current = returnOrderId;
    let active = true;
    void ordersApi.getCheckout(returnOrderId).then((raw) => {
      if (!active || !raw.payment) return;
      const order = toOrder(raw);
      setPaymentOrder(raw);
      setConfirmedOrder(order);
      setPaymentNotice(returnPaymentResult === 'cancel' && order.paymentStatus === 'unpaid' && order.orderStatus === 'pending' ? 'cancelled' : '');
      setClockNow(Date.now());
      recordOrder(order);
      clearCart();
      setFormError('');
      setStep('payment');
    }).catch(() => {
      if (active) setFormError(lang === 'vi' ? 'Không thể tải lại đơn hàng. Hãy mở liên kết thanh toán từ email hoặc trang tài khoản.' : 'Could not restore this order. Open its payment link from your email or account page.');
    }).finally(() => { if (active) setIsRestoringOrder(false); });
    return () => { active = false; };
  }, [returnOrderId, returnPaymentResult]);

  useEffect(() => {
    if (returnOrderId || authStatus === 'loading') return;
    const attempt = readCheckoutAttempt();
    if (!attempt || recoveryAttemptKey.current === attempt.idempotencyKey) return;
    checkoutAttempt.current = attempt;
    recoveryAttemptKey.current = attempt.idempotencyKey;
    let active = true;
    setIsRestoringOrder(true);
    void ordersApi.recoverCheckout(attempt.idempotencyKey, attempt.guestOrderKey).then((raw) => {
      if (!active || !raw.payment) return;
      const order = toOrder(raw);
      clearCheckoutAttempt(attempt);
      checkoutAttempt.current = null;
      setPaymentOrder(raw);
      setConfirmedOrder(order);
      setPaymentNotice('');
      setClockNow(Date.now());
      recordOrder(order);
      clearCart();
      setFormError('');
      restoredOrderId.current = raw.id;
      setSearchParams({ orderId: raw.id, payment: 'return' }, { replace: true });
      setStep('payment');
    }).catch((error) => {
      if (!active) return;
      if (error instanceof ApiError && error.code === 'ORDER_EXPIRED') {
        clearCheckoutAttempt(attempt);
        checkoutAttempt.current = null;
        recoveryAttemptKey.current = null;
        setFormError(t('payment.expiredMessage'));
      } else if (error instanceof ApiError && error.status >= 500) {
        setFormError(checkoutServerErrorMessage(error, t));
      }
      // A 404 means the earlier request never committed. Keep its idempotency key for a safe retry.
    }).finally(() => { if (active) setIsRestoringOrder(false); });
    return () => { active = false; };
  }, [returnOrderId, authStatus]);

  useEffect(() => {
    if (!returnOrderId || step !== 'payment' || confirmedOrder?.paymentStatus !== 'unpaid' || confirmedOrder.orderStatus !== 'pending') return;
    let active = true;
    const refreshPaymentStatus = async () => {
      try {
        const order = await ordersApi.get(returnOrderId);
        if (!active || (order.paymentStatus === 'unpaid' && order.orderStatus === 'pending')) return;
        setConfirmedOrder(order);
        recordOrder(order);
      } catch { /* A transient refresh failure is retried on the next interval. */ }
    };
    const timer = window.setInterval(() => { void refreshPaymentStatus(); }, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [returnOrderId, step, confirmedOrder?.paymentStatus, confirmedOrder?.orderStatus]);

  useEffect(() => {
    if (paymentNotice !== 'checking' || !confirmedOrder) return;
    let active = true;
    const refreshPaymentStatus = async () => {
      try {
        const order = await ordersApi.get(confirmedOrder.id);
        if (!active) return;
        setConfirmedOrder(order);
        recordOrder(order);
        if (order.paymentStatus !== 'unpaid' || order.orderStatus !== 'pending') setPaymentNotice('');
      } catch { /* Retry the server check on the next interval. */ }
    };
    const timer = window.setInterval(() => { void refreshPaymentStatus(); }, 3000);
    return () => { active = false; window.clearInterval(timer); };
  }, [paymentNotice, confirmedOrder?.id, recordOrder]);

  useEffect(() => {
    if (!orderExpired || !confirmedOrder || expirySyncOrderId.current === confirmedOrder.id) return;
    expirySyncOrderId.current = confirmedOrder.id;
    let active = true;
    void ordersApi.get(confirmedOrder.id).then((order) => {
      if (active) {
        setConfirmedOrder(order);
        recordOrder(order);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [orderExpired, confirmedOrder?.id]);

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim() || !phone.trim() || !email.trim() || !selectedProvince || !selectedWard || !addressDetail.trim()) {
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

    setIsSubmitting(true);
    const attempt = checkoutAttempt.current ?? readCheckoutAttempt() ?? makeCheckoutAttempt();
    attempt.guestOrderKey ??= Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('');
    checkoutAttempt.current = attempt;
    saveCheckoutAttempt(attempt);
    try {
      const result = await ordersApi.checkout({
        items: cart,
        customer: { name: fullName.trim(), email: email.trim(), phone: phone.trim() },
        shippingAddress: { province, ward, addressDetail: addressDetail.trim(), deliveryMethod },
      }, attempt.idempotencyKey, currentUser ? undefined : attempt.guestOrderKey);
      clearCheckoutAttempt(attempt);
      checkoutAttempt.current = null;
      recoveryAttemptKey.current = null;
      setPaymentOrder(result.raw);
      setConfirmedOrder(result.order);
      restoredOrderId.current = result.raw.id;
      setSearchParams({ orderId: result.raw.id, payment: 'return' }, { replace: true });
      expirySyncOrderId.current = null;
      setClockNow(Date.now());
      recordOrder(result.order);
      clearCart();
      setStep('payment');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      if (error instanceof ApiError && error.code === 'IDEMPOTENCY_CONFLICT') {
        clearCheckoutAttempt(attempt);
        checkoutAttempt.current = null;
        recoveryAttemptKey.current = null;
        setFormError(t('checkout.previousAttemptDifferent'));
      } else if (error instanceof ApiError && error.code === 'ORDER_EXPIRED') {
        clearCheckoutAttempt(attempt);
        checkoutAttempt.current = null;
        recoveryAttemptKey.current = null;
        setFormError(t('payment.expiredMessage'));
      } else if (error instanceof ApiError && error.status >= 500) {
        try {
          const raw = await ordersApi.recoverCheckout(attempt.idempotencyKey, attempt.guestOrderKey);
          if (raw.payment) {
            clearCheckoutAttempt(attempt);
            checkoutAttempt.current = null;
            recoveryAttemptKey.current = null;
            const order = toOrder(raw);
            setPaymentOrder(raw);
            setConfirmedOrder(order);
            restoredOrderId.current = raw.id;
            setSearchParams({ orderId: raw.id, payment: 'return' }, { replace: true });
            setClockNow(Date.now());
            recordOrder(order);
            clearCart();
            setStep('payment');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
        } catch { /* Show the request ID below if recovery cannot reach the server. */ }
        setFormError(checkoutServerErrorMessage(error, t));
      } else {
        setFormError(error instanceof Error ? error.message : 'Could not create order.');
      }
    }
    finally { setIsSubmitting(false); }
  };

  const handleRetryPaymentLink = async () => {
    if (!confirmedOrder) return;
    setIsRetryingPaymentLink(true);
    setFormError('');
    try {
      const raw = await ordersApi.retryPaymentLink(confirmedOrder.id);
      setPaymentOrder(raw);
      setConfirmedOrder(toOrder(raw));
      if (!raw.payment?.checkoutUrl) setFormError(t('payment.retryLinkError'));
    } catch (error) {
      if (error instanceof ApiError && error.code === 'ORDER_EXPIRED') {
        setClockNow(Number.isFinite(expiresAtMs) ? expiresAtMs : Date.now());
      } else {
        const requestId = error instanceof ApiError ? error.requestId : undefined;
        setFormError(`${t('payment.retryLinkError')}${requestId ? ` (${requestId})` : ''}`);
      }
    } finally {
      setIsRetryingPaymentLink(false);
    }
  };

  const handleRefreshPaymentStatus = async () => {
    if (!confirmedOrder) return;
    setIsRefreshingPayment(true);
    setPaymentNotice('checking');
    setFormError('');
    try {
      const order = await ordersApi.get(confirmedOrder.id);
      setConfirmedOrder(order);
      recordOrder(order);
      if (order.paymentStatus !== 'unpaid' || order.orderStatus !== 'pending') setPaymentNotice('');
    } catch (error) {
      if (error instanceof ApiError && error.code === 'ORDER_EXPIRED') {
        setFormError('');
        setClockNow(Number.isFinite(expiresAtMs) ? expiresAtMs : Date.now());
      } else {
        setFormError(t('payment.statusRefreshError'));
      }
    }
    finally { setIsRefreshingPayment(false); }
  };

  const copyValue = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  if (isRestoringOrder) {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <p className="text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải lại đơn hàng…' : 'Restoring your order…'}</p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (cart.length === 0 && step === 'form') {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-display text-4xl font-semibold">{t('cart.empty')}</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">{formError || t('cart.emptyHint')}</p>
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
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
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
                <span className="mt-1 block font-normal text-[var(--text-contrast-muted)]">{t('checkout.orderDeadlineInfo')}</span>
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
                  <SearchableAddressSelect
                    id="chk-province"
                    value={provinceCode}
                    selectedLabel={province}
                    options={provinces}
                    placeholder={provinceLoading ? t('checkout.loadingAddresses') : t('checkout.selectProvince')}
                    disabled={provinces.length === 0}
                    noResultsLabel={t('checkout.addressNoResults')}
                    onValueChange={(value) => { setProvinceCode(value); setWardCode(''); setWards([]); }}
                  />
                </div>

                <div>
                  <Label htmlFor="chk-ward" className="mb-1.5">
                    {t('checkout.ward')} *
                  </Label>
                  <SearchableAddressSelect
                    id="chk-ward"
                    value={wardCode}
                    selectedLabel={ward}
                    options={wards}
                    placeholder={wardLoading ? t('checkout.loadingAddresses') : t('checkout.selectWard')}
                    disabled={!selectedProvince || wards.length === 0}
                    noResultsLabel={t('checkout.addressNoResults')}
                    onValueChange={setWardCode}
                  />
                </div>
              </div>
              {(provinceError || wardError) && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <span>{t('checkout.addressLoadError')}</span>
                  <Button type="button" variant="outline" size="sm" onClick={() => setAddressRetry((value) => value + 1)}>{t('common.retry')}</Button>
                </div>
              )}
              {(usingCachedProvinces || usingCachedWards) && !provinceError && !wardError && (
                <p className="text-xs text-[var(--text-muted)]">{t('checkout.addressUsingCache')}</p>
              )}
              <p className="text-[10px] text-[var(--text-soft)]">
                {t('checkout.addressAttribution')} <a className="underline" href="https://diachiviet.com/api-tinh-thanh/" target="_blank" rel="noreferrer">Địa Chỉ Việt</a> · CC BY 4.0
              </p>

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

              <Button type="submit" size="lg" className="w-full text-[var(--text-contrast-accent)]" disabled={isSubmitting}>
                {isSubmitting ? (lang === 'vi' ? 'Đang tạo đơn…' : 'Creating order…') : t('checkout.proceedPayment')}
              </Button>
            </form>

            {/* Substantial Contrast Order Summary Card */}
            <aside className="lg:col-span-5">
              <Card tone="contrast" className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-[var(--text-contrast-accent)]">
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
                      <span className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast-accent)]">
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

        {/* STEP 2: PayOS Checkout */}
        {step === 'payment' && (
          <Card tone="contrast" className="mx-auto max-w-3xl p-6 sm:p-10">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[var(--text-contrast-accent)]">
              <QrCode className="h-4 w-4" strokeWidth={1.7} />
              <span>PAYOS CHECKOUT</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {t('payment.title')}
            </h1>
            {confirmedOrder?.paymentStatus === 'paid' ? (
              <div className="mt-6 border border-[var(--accent)] bg-[var(--bg-contrast-soft)] p-5" role="status">
                <p className="text-sm leading-relaxed">{t('payment.paidMessage')}</p>
                <Button asChild variant="accent" className="mt-4">
                  <Link to="/shop">{t('confirm.backToShop')}</Link>
                </Button>
              </div>
            ) : confirmedOrder?.paymentStatus === 'pending_verification' ? (
              <div className="mt-6 border border-[var(--accent)] bg-[var(--bg-contrast-soft)] p-5" role="status">
                <p className="text-sm leading-relaxed">{t('payment.reviewMessage')}</p>
              </div>
            ) : confirmedOrder?.orderStatus === 'cancelled' ? (
              <div className="mt-6 border border-[var(--accent)] bg-[var(--bg-contrast-soft)] p-5" role="alert">
                <p className="text-sm leading-relaxed">{t('payment.orderCancelledMessage')}</p>
                <Button asChild variant="accent" className="mt-4">
                  <Link to="/shop">{t('confirm.backToShop')}</Link>
                </Button>
              </div>
            ) : orderExpired ? (
              <div className="mt-6 border border-[var(--accent)] bg-[var(--bg-contrast-soft)] p-5" role="alert">
                <p className="text-sm leading-relaxed">{t('payment.expiredMessage')}</p>
                <Button asChild variant="accent" className="mt-4">
                  <Link to="/shop">{t('confirm.backToShop')}</Link>
                </Button>
              </div>
            ) : (
              <>
                {remainingSeconds !== null && (
                  <div className="mt-4 border border-[var(--accent)] bg-[var(--bg-contrast-soft)] px-4 py-3 text-sm" role="status" aria-live="polite">
                    {t('payment.timeLeft')} <strong className="ml-1 font-mono text-[var(--text-contrast-accent)]">{formatCountdown(remainingSeconds)}</strong>
                  </div>
                )}
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-contrast-muted)]">
                  {t('payment.subtitle')}
                </p>

                <div className="mt-8 grid gap-6 border-y border-[var(--border-contrast)] py-8 sm:grid-cols-2">
                  <div>
                    <span className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast-accent)]">{t('payment.amount')}</span>
                    <span className="mt-1 block font-display text-2xl font-semibold">{formatVND(paymentOrder?.payment?.expectedAmount ?? confirmedOrder?.subtotal ?? 0)}</span>
                    <Button type="button" variant="contrastOutline" size="sm" onClick={() => copyValue('amt', String(paymentOrder?.payment?.expectedAmount ?? confirmedOrder?.subtotal ?? 0))} className="mt-2 h-7 px-2.5 text-[10px]">
                      {copiedField === 'amt' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedField === 'amt' ? t('common.copied') : (lang === 'vi' ? 'Sao chép số tiền' : 'Copy amount')}</span>
                    </Button>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast-accent)]">{t('confirm.orderNumber')}</span>
                    <span className="mt-1 block font-semibold">{confirmedOrder?.orderNumber ?? '—'}</span>
                    <span className="mt-2 block text-xs text-[var(--text-contrast-muted)]">{t('payment.memo')}: {paymentOrder?.payment?.transferMemo ?? confirmedOrder?.transferMemo ?? '—'}</span>
                  </div>
                </div>

                {paymentOrder?.payment?.checkoutUrl ? (
                  <div className="mt-6">
                    {paymentOrder.payment.payos?.qrCode ? (
                      <div className="grid gap-5 border border-[var(--border-contrast)] p-4 sm:p-6 md:grid-cols-[minmax(280px,420px)_minmax(0,1fr)] md:items-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="flex aspect-square w-full max-w-[420px] items-center justify-center bg-white p-4 sm:p-6">
                            {payosQrImage ? (
                              <img src={payosQrImage} alt={lang === 'vi' ? 'Mã QR thanh toán PayOS' : 'PayOS payment QR code'} className="h-full w-full object-contain" />
                            ) : payosQrError ? (
                              <p role="alert" className="text-center text-sm text-slate-800">{t('payment.qrRenderError')}</p>
                            ) : (
                              <p role="status" className="text-center text-sm text-slate-600">{t('payment.qrLoading')}</p>
                            )}
                          </div>
                          <p className="text-center text-sm text-[var(--text-contrast-muted)]">{t('payment.qrCaption')}</p>
                        </div>
                        <div>
                          <h3 className="font-display text-xl text-[var(--text-contrast-accent)]">{t('payment.detailsTitle')}</h3>
                          <dl className="mt-4 space-y-3 text-sm">
                            {paymentOrder.payment.payos.bankBin && (
                              <div>
                                <dt className="text-[var(--text-contrast-muted)]">{t('payment.bankBin')}</dt>
                                <dd className="mt-0.5 font-semibold">{paymentOrder.payment.payos.bankBin}</dd>
                              </div>
                            )}
                            {paymentOrder.payment.payos.accountName && (
                              <div>
                                <dt className="text-[var(--text-contrast-muted)]">{t('payment.accountHolder')}</dt>
                                <dd className="mt-0.5 font-semibold">{paymentOrder.payment.payos.accountName}</dd>
                              </div>
                            )}
                            {paymentOrder.payment.payos.accountNumber && (
                              <div>
                                <dt className="text-[var(--text-contrast-muted)]">{t('payment.accountNumber')}</dt>
                                <dd className="mt-0.5 font-semibold">{paymentOrder.payment.payos.accountNumber}</dd>
                              </div>
                            )}
                            <div>
                              <dt className="text-[var(--text-contrast-muted)]">{t('payment.amount')}</dt>
                              <dd className="mt-0.5 font-semibold">{formatVND(paymentOrder.payment.expectedAmount)}</dd>
                            </div>
                            <div>
                              <dt className="text-[var(--text-contrast-muted)]">{t('payment.memo')}</dt>
                              <dd className="mt-0.5 font-semibold">{paymentOrder.payment.transferMemo}</dd>
                            </div>
                          </dl>
                        </div>
                      </div>
                    ) : (
                      <p className="border border-[var(--border-contrast)] p-4 text-sm text-[var(--text-contrast-muted)]">{t('payment.qrUnavailable')}</p>
                    )}
                    <Button asChild variant="accent" size="lg" className="w-full">
                      <a href={paymentOrder.payment.checkoutUrl} target="_blank" rel="noopener noreferrer">
                        <QrCode className="h-4 w-4" />
                        <span>{t('payment.openPayos')}</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                    <p className="mt-2 text-center text-xs text-[var(--text-contrast-muted)]">{t('payment.hostedPageHint')}</p>
                    {paymentNotice && (
                      <p role="status" aria-live="polite" className="mt-3 text-center text-xs text-[var(--text-contrast-muted)]">
                        {paymentNotice === 'checking' ? t('payment.checkingStatus') : t('payment.cancelledNotice')}
                      </p>
                    )}
                  </div>
                ) : paymentOrder?.payment?.bank?.qrUrl ? (
                  <div className="mt-6 flex flex-col items-center gap-3 border border-[var(--border-contrast)] p-5 text-center">
                    <img src={paymentOrder.payment.bank.qrUrl} alt={lang === 'vi' ? 'Mã QR thanh toán đơn hàng' : 'Order payment QR code'} className="h-44 w-44 border-2 border-[#F7E4A4] bg-white object-contain p-2.5" />
                    <p className="text-sm font-semibold">{paymentOrder.payment.bank.bankName} · {paymentOrder.payment.bank.accountNumber}</p>
                    <p className="text-xs text-[var(--text-contrast-muted)]">{t('payment.amount')}: {formatVND(paymentOrder.payment.expectedAmount)}</p>
                  </div>
                ) : (
                  <div role="alert" className="mt-6 border border-[var(--accent)] px-3 py-3 text-sm">
                    <p>{t('payment.linkUnavailable')}</p>
                    <Button type="button" variant="contrastOutline" className="mt-3" onClick={() => void handleRetryPaymentLink()} disabled={isRetryingPaymentLink || orderExpired}>
                      {isRetryingPaymentLink ? t('payment.retryLinking') : t('payment.retryLink')}
                    </Button>
                  </div>
                )}

                <p className="mt-3 text-center text-xs text-[var(--text-contrast-muted)]">{t('payment.returnHint')}</p>
                <p className="mt-5 text-xs leading-relaxed text-[var(--text-contrast-muted)]">
                  {t('payment.policyNote')}
                </p>
                {formError && <p role="alert" className="mt-4 border border-[var(--accent)] px-3 py-2 text-sm">{formError}</p>}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Button
                    type="button"
                    variant="accent"
                    size="lg"
                    onClick={() => void handleRefreshPaymentStatus()}
                    className="flex-1"
                    disabled={isRefreshingPayment || orderExpired}
                  >
                    {isRefreshingPayment ? (lang === 'vi' ? 'Đang kiểm tra…' : 'Checking…') : t('payment.refreshStatus')}
                  </Button>
                </div>
              </>
            )}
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
