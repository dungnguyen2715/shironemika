import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Product, ProductCategory } from '../types';
import { ProductVisualPlaceholder, StarOrnament } from '../components/ArtPlaceholders';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { formatVND, getDiscountPercent, getEffectivePrice, pickText } from '../utils/format';

export const ShopPage: React.FC = () => {
  const { products, addToCart, lang, t } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>('all');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const categories: Array<{ id: 'all' | ProductCategory; label: string }> = [
    { id: 'all', label: t('shop.cat.all') },
    { id: 'albums', label: t('shop.cat.albums') },
    { id: 'standee', label: t('shop.cat.standee') },
    { id: 'prints', label: t('shop.cat.prints') },
    { id: 'keychains', label: t('shop.cat.keychains') },
  ];

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const handleQuickAdd = (product: Product) => {
    if (product.stock <= 0) return;
    addToCart(product.id, 1);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1400);
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:px-8">
        {/* Editorial Shop Header */}
        <section className="border-b border-[var(--border-strong)] pb-8">
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--text-muted)]">
            <StarOrnament size={12} className="text-[var(--brand-golden-star)]" />
            <span>{t('shop.eyebrow')}</span>
          </div>

          <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-4xl font-semibold sm:text-5xl">
                {t('shop.title')}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
                {t('shop.subtitle')}
              </p>
            </div>

            <div className="text-xs tracking-[0.14em] uppercase text-[var(--text-muted)]">
              {t('shop.physicalNote')}
            </div>
          </div>

          {/* Category Filter Bar */}
          <div className="mt-7 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  aria-pressed={active}
                  className={`border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--accent)] font-semibold text-[var(--accent-ink)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Product Grid */}
        <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const discountPct = getDiscountPercent(product.price, product.discountPrice);
            const finalPrice = getEffectivePrice(product.price, product.discountPrice);
            const outOfStock = product.stock <= 0;
            const lowStock = product.stock > 0 && product.stock <= 5;
            const added = justAddedId === product.id;

            return (
              <article
                key={product.id}
                className="group flex flex-col border border-[var(--border-hairline)] bg-[var(--bg-elevated)] transition hover:border-[var(--border-strong)]"
              >
                <Link
                  to={`/shop/${product.id}`}
                  className="relative block aspect-[4/3] overflow-hidden border-b border-[var(--border-hairline)]"
                >
                  <ProductVisualPlaceholder
                    category={product.category}
                    imageCode={product.images[0] || product.category}
                    label={pickText(product.name, lang)}
                    className="h-full w-full transition duration-300 group-hover:scale-[1.02]"
                  />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {discountPct && (
                      <span className="bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--accent-ink)]">
                        -{discountPct}%
                      </span>
                    )}
                    {outOfStock && (
                      <span className="border border-[var(--border-strong)] bg-[var(--bg-page)] px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--text-main)]">
                        {t('shop.outOfStock')}
                      </span>
                    )}
                    {lowStock && (
                      <span className="border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--text-contrast)]">
                        {t('shop.lowStock')}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                      <span>{t(`shop.cat.${product.category}`)}</span>
                      <span>
                        {outOfStock
                          ? t('shop.outOfStock')
                          : t('shop.remaining', { count: product.stock })}
                      </span>
                    </div>

                    <Link to={`/shop/${product.id}`} className="mt-2 block">
                      <h2 className="font-display text-2xl font-semibold leading-snug text-[var(--text-main)] group-hover:underline">
                        {pickText(product.name, lang)}
                      </h2>
                    </Link>
                  </div>

                  <div className="mt-5 flex items-end justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-semibold text-[var(--text-main)]">
                          {formatVND(finalPrice)}
                        </span>
                        {discountPct && (
                          <span className="text-xs text-[var(--text-soft)] line-through">
                            {formatVND(product.price)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleQuickAdd(product)}
                      className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase transition ${
                        outOfStock
                          ? 'cursor-not-allowed border-[var(--border-hairline)] opacity-45'
                          : added
                            ? 'border-[var(--border-strong)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--text-main)] hover:bg-[var(--bg-contrast)] hover:text-[var(--text-contrast)]'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                          <span>{t('shop.addedToCart')}</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>{outOfStock ? t('shop.outOfStock') : t('shop.addToCart')}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
