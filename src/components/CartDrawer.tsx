import React, { useEffect, useId, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND, getEffectivePrice, pickText } from '../utils/format';
import { ProductVisualPlaceholder } from './ArtPlaceholders';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    lang,
    t,
  } = useApp();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCartOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isCartOpen && dialog.open) {
      dialog.close();
    }
  }, [isCartOpen]);

  // Fallback light-dismiss for Safari
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) setIsCartOpen(false);
      pressedOutside = false;
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [setIsCartOpen]);

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => setIsCartOpen(false)}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="mr-0 ml-auto h-[100dvh] max-h-none w-[min(28rem,92vw)] border-y-0 border-r-0 border-l-2 border-[var(--accent)] bg-[var(--bg-page)] p-0 shadow-2xl"
    >
      <div className="flex h-full flex-col">
        {/* Substantial Contrast Header */}
        <div className="flex items-center justify-between border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] px-6 py-4 text-[var(--text-contrast)]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.7} />
            <h1 id={titleId} className="font-display text-2xl font-semibold">
              {t('cart.title')}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label={t('common.close')}
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-contrast)] text-[var(--text-contrast)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
          >
            <X className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center border border-dashed border-[var(--border-strong)] p-8 text-center">
              <ShoppingBag className="h-8 w-8 text-[var(--text-soft)]" strokeWidth={1.3} />
              <p className="mt-4 font-display text-xl font-semibold text-[var(--text-main)]">
                {t('cart.empty')}
              </p>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">{t('cart.emptyHint')}</p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="mt-6 border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[var(--text-contrast)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                {t('cart.continueShopping')}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const unitPrice = getEffectivePrice(product.price, product.discountPrice);
                const lineTotal = unitPrice * item.quantity;
                return (
                  <li key={item.productId} className="flex gap-4 py-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden border border-[var(--border-strong)]">
                      <ProductVisualPlaceholder
                        category={product.category}
                        imageCode={product.images[0]}
                        label=""
                        className="h-full w-full p-1.5"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold leading-snug text-[var(--text-main)]">
                          {pickText(product.name, lang)}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={t('cart.remove')}
                          className="p-1 text-[var(--text-soft)] transition hover:text-[var(--text-main)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[var(--border-strong)]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-[var(--text-main)] hover:bg-[var(--bg-subtle)]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[2rem] text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, item.quantity + 1)}
                            disabled={item.quantity >= product.stock}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-[var(--text-main)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[var(--text-main)]">
                          {formatVND(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Contrast Footer */}
        {cart.length > 0 && (
          <div className="border-t-2 border-[var(--accent)] bg-[var(--bg-contrast)] px-6 py-5 text-[var(--text-contrast)]">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
                {t('cart.subtotal')}
              </span>
              <span className="font-display text-3xl font-semibold">
                {formatVND(cartSubtotal)}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-contrast-muted)]">
              {t('cart.shippingNote')}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full bg-[var(--accent)] py-3 text-xs font-bold tracking-[0.18em] uppercase text-[var(--accent-ink)] transition hover:opacity-90"
              >
                {t('cart.checkout')}
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="w-full border border-[var(--border-contrast)] py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[var(--text-contrast)] transition hover:bg-[var(--bg-contrast-soft)]"
              >
                {t('cart.continueShopping')}
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};
