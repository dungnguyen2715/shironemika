import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { StarOrnament } from '@/shared/components/ArtPlaceholders';
import { ThemeLangControls } from '@/shared/components/ThemeLangControls';
import { Button } from '@/shared/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/shared/components/ui/sheet';
import { useApp } from '@/shared/context/AppContext';

export const SiteHeader: React.FC = () => {
  const { t, cartCount, setIsCartOpen, currentUser } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const navItems = [
    { to: '/about', label: t('nav.about'), jp: '紹介' },
    { to: '/events', label: t('nav.events'), jp: '催事' },
    { to: '/stream', label: t('nav.stream'), jp: '配信' },
    { to: '/shop', label: t('nav.shop'), jp: 'グッズ' },
  ];

  // Unified high-contrast underline styling consistent in both Starlight & Galaxy
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `group relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-2 text-xs font-semibold tracking-[0.16em] uppercase transition ${
      isActive
        ? 'text-[var(--text-main)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[var(--accent)]'
        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--accent)] bg-[var(--bg-page)]/95 text-[var(--text-main)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Wordmark — Always Single Line */}
        <Link
          to="/"
          className="group inline-flex shrink-0 items-center gap-3 whitespace-nowrap text-[var(--text-main)]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--border-strong)] bg-[var(--accent)] text-[var(--accent-ink)]">
            <StarOrnament
              size={14}
              className="transition-transform duration-300 group-hover:rotate-45"
            />
          </span>
          <div className="flex items-baseline gap-2.5 leading-none">
            <span className="font-display text-xl font-semibold tracking-wide sm:text-2xl">
              Shirone Mika
            </span>
            <span className="font-jp hidden text-[10px] tracking-[0.22em] text-[var(--text-muted)] xl:inline">
              白音ミカ
            </span>
          </div>
        </Link>

        {/* Desktop Nav — Strictly Single Horizontal Row */}
        <nav aria-label="Primary" className="hidden flex-nowrap items-center gap-4 lg:gap-7 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              <span>{item.label}</span>
              <span className="font-jp hidden text-[10px] opacity-60 xl:inline">{item.jp}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Controls — Unified Across Light/Dark & Signed-In/Signed-Out States */}
        <div className="flex shrink-0 flex-nowrap items-center gap-1.5 whitespace-nowrap lg:gap-2">
          <div className="hidden sm:block">
            <ThemeLangControls />
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden h-8 shrink-0 gap-1.5 px-2 text-[11px] whitespace-nowrap md:inline-flex lg:px-3"
          >
            <Link to="/account" aria-label={t('nav.account')}>
              <User className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
              <span className="hidden lg:inline">{t('nav.account')}</span>
              {currentUser && (
                <span
                  aria-label="Signed in"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] ring-1 ring-[var(--border-strong)]"
                />
              )}
            </Link>
          </Button>

          <Button
            type="button"
            variant="accent"
            size="sm"
            onClick={() => setIsCartOpen(true)}
            aria-label={`${t('nav.cart')} (${cartCount})`}
            className="h-8 shrink-0 gap-1.5 px-2.5 text-[11px] whitespace-nowrap lg:px-3"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span className="hidden lg:inline">{t('nav.cart')}</span>
            <span className="inline-flex min-w-[18px] items-center justify-center bg-[var(--bg-contrast)] px-1 text-[10px] font-bold text-[var(--text-contrast)]">
              {cartCount}
            </span>
          </Button>

          {/* Mobile Navigation Sheet */}
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t('nav.menu')}
                className="h-8 w-8 shrink-0 md:hidden"
              >
                <Menu className="h-4 w-4" strokeWidth={1.6} />
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[min(22rem,85vw)] bg-[var(--bg-contrast)] p-6 text-[var(--text-contrast)]">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--border-contrast)] pb-4">
                    <div>
                      <SheetTitle className="text-xl">Shirone Mika</SheetTitle>
                      <span className="font-jp text-[10px] tracking-[0.22em] text-[var(--text-contrast-accent)]">
                        白音ミカ公式サイト
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="contrastOutline"
                      size="icon"
                      onClick={() => setDrawerOpen(false)}
                      aria-label={t('nav.closeMenu')}
                    >
                      <X className="h-4 w-4" strokeWidth={1.6} />
                    </Button>
                  </div>

                  <nav className="mt-6 flex flex-col gap-2">
                    {[
                      { to: '/', label: t('nav.home') },
                      { to: '/about', label: t('nav.about') },
                      { to: '/events', label: t('nav.events') },
                      { to: '/stream', label: t('nav.stream') },
                      { to: '/shop', label: t('nav.shop') },
                      { to: '/account', label: t('nav.account') },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setDrawerOpen(false)}
                        className="border border-[var(--border-contrast)] px-4 py-3 text-xs font-semibold tracking-[0.16em] uppercase transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>

                <div className="border-t border-[var(--border-contrast)] pt-4">
                  <ThemeLangControls onContrast />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
