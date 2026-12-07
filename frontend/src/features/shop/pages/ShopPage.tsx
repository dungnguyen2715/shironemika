import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingBag } from 'lucide-react';
import { ProductVisualPlaceholder, StarOrnament } from '@/shared/components/ArtPlaceholders';
import { SiteFooter } from '@/shared/components/SiteFooter';
import { SiteHeader } from '@/shared/components/SiteHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { useApp } from '@/shared/context/AppContext';
import type { Product, ProductCategory } from '@/shared/types';
import { formatVND, getDiscountPercent, getEffectivePrice, pickText } from '@/shared/utils/format';

export const ShopPage: React.FC = () => {
  const { products, addToCart, lang, t, resourceStatus } = useApp();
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

      {/* Full-Width 30% Contrast Boutique Banner */}
      <section className="anime-halftone-contrast border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--text-contrast-accent)]">
                <StarOrnament size={12} />
                <span>{t('shop.eyebrow')}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <h1 className="font-display text-4xl font-semibold sm:text-5xl">
                  {t('shop.title')}
                </h1>
                <span className="font-jp text-base tracking-[0.22em] text-[var(--text-contrast-accent)]">
                  公式グッズ
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-contrast-muted)]">
                {t('shop.subtitle')}
              </p>
            </div>

            <div className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--text-contrast-muted)]">
              {t('shop.physicalNote')}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-2 border-t border-[var(--border-contrast)] pt-5">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <Button
                  key={cat.id}
                  type="button"
                  size="sm"
                  variant={active ? 'accent' : 'contrastOutline'}
                  onClick={() => setSelectedCategory(cat.id)}
                  aria-pressed={active}
                >
                  {cat.label}
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        {/* Custom Editorial Merchandise Grid */}
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resourceStatus.products.loading && <p role="status" className="col-span-full border border-dashed border-[var(--border-strong)] p-10 text-center text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đang tải sản phẩm…' : 'Loading products…'}</p>}
          {!resourceStatus.products.loading && filteredProducts.length === 0 && <p className="col-span-full border border-dashed border-[var(--border-strong)] p-10 text-center text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Hiện chưa có sản phẩm trong danh mục này.' : 'No products are available in this category.'}</p>}
          {filteredProducts.map((product) => {
            const discountPct = getDiscountPercent(product.price, product.discountPrice);
            const finalPrice = getEffectivePrice(product.price, product.discountPrice);
            const outOfStock = product.stock <= 0;
            const lowStock = product.stock > 0 && product.stock <= 5;
            const added = justAddedId === product.id;

            return (
              <article
                key={product.id}
                className="group flex flex-col border border-[var(--border-strong)] bg-[var(--bg-elevated)] transition duration-200 hover:-translate-y-0.5"
              >
                <Link
                  to={`/shop/${product.id}`}
                  className="relative block aspect-[4/3] overflow-hidden border-b border-[var(--border-strong)]"
                >
                  <ProductVisualPlaceholder
                    category={product.category}
                    imageCode={product.images[0] || product.category}
                    label={pickText(product.name, lang)}
                    className="h-full w-full transition duration-300 group-hover:scale-[1.02]"
                  />

                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {discountPct && <Badge variant="accent">-{discountPct}%</Badge>}
                    {outOfStock && (
                      <Badge variant="contrastLight">{t('shop.outOfStock')}</Badge>
                    )}
                    {lowStock && <Badge variant="contrast">{t('shop.lowStock')}</Badge>}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--text-muted)]">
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

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-[var(--text-main)]">
                        {formatVND(finalPrice)}
                      </span>
                      {discountPct && (
                        <span className="text-xs text-[var(--text-soft)] line-through">
                          {formatVND(product.price)}
                        </span>
                      )}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant={added ? 'accent' : 'default'}
                      disabled={outOfStock}
                      onClick={() => handleQuickAdd(product)}
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                          <span>{t('shop.addedToCart')}</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.7} />
                          <span>{outOfStock ? t('shop.outOfStock') : t('shop.addToCart')}</span>
                        </>
                      )}
                    </Button>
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
