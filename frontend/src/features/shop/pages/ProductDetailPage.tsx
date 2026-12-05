import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { ProductVisualPlaceholder, StarOrnament } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { useApp } from '@/shared/context/AppContext';
import { formatVND, getDiscountPercent, getEffectivePrice, pickText } from '@/shared/utils/format';

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { products, addToCart, cartCount, setIsCartOpen, lang, t, resourceStatus } = useApp();

  const product = products.find((p) => p.id === productId);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedImageIndex(0);
    setQty(1);
    setAddedFeedback(false);
  }, [productId]);

  if (!product && resourceStatus.products.loading) {
    return <main className="min-h-screen bg-[var(--bg-page)] p-10 text-center text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải sản phẩm…' : 'Loading product…'}</main>;
  }

  if (!product) {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
        <SiteHeader />
        <main className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h1 className="font-display text-3xl font-semibold">404 — Product Not Found</h1>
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

  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const finalPrice = getEffectivePrice(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(product.id, qty);
    setAddedFeedback(true);
    setIsCartOpen(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart(product.id, qty);
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Button asChild variant="ghost" size="sm" className="px-0 hover:bg-transparent">
          <Link to="/shop">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>{t('confirm.backToShop')}</span>
          </Link>
        </Button>

        {/* Main Detail Spread */}
        <section className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <div className="aspect-square w-full border-2 border-[var(--border-strong)]">
              <ProductVisualPlaceholder
                category={product.category}
                imageCode={product.images[selectedImageIndex] || product.images[0] || product.category}
                label={pickText(product.name, lang)}
                className="h-full w-full"
              />
            </div>

            {product.images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`aspect-square border transition ${
                      selectedImageIndex === idx
                        ? 'border-2 border-[var(--border-strong)] ring-2 ring-[var(--accent)]'
                        : 'border-[var(--border-hairline)] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ProductVisualPlaceholder
                      category={product.category}
                      imageCode={img}
                      label=""
                      className="h-full w-full p-2"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Contrast Purchase Monolith */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="contrast" className="px-3 py-1">
                  <StarOrnament size={10} />
                  {t(`shop.cat.${product.category}`)}
                </Badge>
                {discountPct && <Badge variant="accent">-{discountPct}%</Badge>}
              </div>

              <h1 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">
                {pickText(product.name, lang)}
              </h1>

              <div className="mt-5 flex items-baseline gap-3 border-y border-[var(--border-strong)] py-4">
                <span className="font-display text-4xl font-semibold text-[var(--text-main)]">
                  {formatVND(finalPrice)}
                </span>
                {discountPct && (
                  <span className="text-base text-[var(--text-soft)] line-through">
                    {formatVND(product.price)}
                  </span>
                )}
              </div>

              <p className="mt-5 text-sm leading-loose text-[var(--text-muted)] sm:text-[15px]">
                {pickText(product.description, lang)}
              </p>

              <dl className="mt-6 space-y-2.5 border-t border-[var(--border-hairline)] pt-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--text-muted)]">{t('shop.inStock')}</dt>
                  <dd className="font-semibold">
                    {outOfStock
                      ? t('shop.outOfStock')
                      : t('shop.remaining', { count: product.stock })}
                  </dd>
                </div>
                {product.dimensions && (
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">{t('shop.dimensions')}</dt>
                    <dd className="font-medium">{product.dimensions}</dd>
                  </div>
                )}
              </dl>

              <p className="mt-4 text-xs text-[var(--text-muted)]">{t('shop.physicalNote')}</p>
            </div>

            {/* Contrast Acquisition Box */}
            <div className="anime-halftone-contrast mt-8 border-2 border-[var(--accent)] bg-[var(--bg-contrast)] p-6 text-[var(--text-contrast)]">
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-contrast-accent)]">
                    {t('shop.quantity')}
                  </span>
                  <div className="inline-flex items-center border border-[var(--border-contrast)] bg-[var(--bg-contrast-soft)]">
                    <button
                      type="button"
                      disabled={outOfStock || qty <= 1}
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-11 w-10 items-center justify-center disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2.5rem] text-center text-sm font-bold">{qty}</span>
                    <button
                      type="button"
                      disabled={outOfStock || qty >= product.stock}
                      onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                      aria-label="Increase quantity"
                      className="flex h-11 w-10 items-center justify-center disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="contrastOutline"
                  size="lg"
                  disabled={outOfStock}
                  onClick={handleAdd}
                  className="flex-1"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={1.8} />
                      <span>{t('shop.addedToCart')}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" strokeWidth={1.7} />
                      <span>{outOfStock ? t('shop.outOfStock') : t('shop.addToCart')}</span>
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <Button
                  type="button"
                  variant="accent"
                  size="lg"
                  disabled={outOfStock}
                  onClick={handleBuyNow}
                  className="flex-1"
                >
                  <span>{t('shop.buyNow')}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                </Button>

                <Button
                  type="button"
                  variant="contrastOutline"
                  size="lg"
                  onClick={() => setIsCartOpen(true)}
                  aria-label={`${t('nav.cart')} (${cartCount})`}
                  title={t('cart.title')}
                  className="shrink-0 gap-1.5 px-3.5"
                >
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.8} />
                  <span className="inline-flex min-w-[18px] items-center justify-center bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--accent-ink)]">
                    {cartCount}
                  </span>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-20 border-t border-[var(--border-strong)] pt-10">
          <h2 className="font-display text-3xl font-semibold">{t('shop.relatedTitle')}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/shop/${item.id}`}
                className="group border border-[var(--border-strong)] bg-[var(--bg-elevated)] transition hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] border-b border-[var(--border-strong)]">
                  <ProductVisualPlaceholder
                    category={item.category}
                    imageCode={item.images[0] || item.category}
                    label={pickText(item.name, lang)}
                    className="h-full w-full"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-xl font-semibold group-hover:underline">
                    {pickText(item.name, lang)}
                  </h3>
                  <p className="mt-1 text-sm font-bold">
                    {formatVND(getEffectivePrice(item.price, item.discountPrice))}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
