import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, SlidersHorizontal, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StarOrnament } from './ArtPlaceholders';
import { ThemeLangControls } from './ThemeLangControls';

export const SiteHeader: React.FC = () => {
  const { t, cartCount, setIsCartOpen, currentUser } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  const navItems = [
    { to: '/about', label: t('nav.about'), jp: '紹介' },
    { to: '/stream', label: t('nav.stream'), jp: '配信' },
    { to: '/shop', label: t('nav.shop'), jp: 'グッズ' },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `group relative flex items-center gap-1.5 py-2 text-xs font-semibold tracking-[0.18em] uppercase transition ${
      isActive
        ? 'text-[var(--accent)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[var(--accent)]'
        : 'text-[var(--text-contrast-muted)] hover:text-[var(--text-contrast)]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Wordmark */}
        <Link
          to="/"
          className="group inline-flex items-center gap-3 text-[var(--text-contrast)]"
        >
          <span className="flex h-8 w-8 items-center justify-center border border-[var(--border-contrast)] bg-[var(--accent)] text-[var(--accent-ink)]">
            <StarOrnament
              size={14}
              className="transition-transform duration-300 group-hover:rotate-45"
            />
          </span>
          <div className="leading-none">
            <span className="font-display block text-xl font-semibold tracking-wide sm:text-2xl">
              Shirone Mika
            </span>
            <span className="font-jp block text-[10px] tracking-[0.24em] text-[var(--text-contrast-muted)]">
              白音ミカ
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              <span>{item.label}</span>
              <span className="font-jp text-[10px] opacity-60">{item.jp}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="hidden sm:block">
            <ThemeLangControls onContrast />
          </div>

          <Link
            to="/account"
            aria-label={t('nav.account')}
            className="hidden items-center gap-1.5 border border-[var(--border-contrast)] px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-contrast)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] md:inline-flex"
          >
            <User className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span className="max-w-[84px] truncate">
              {currentUser ? currentUser.name.split(' ').slice(-1)[0] : t('nav.account')}
            </span>
          </Link>

          <Link
            to="/admin"
            aria-label={t('nav.admin')}
            className="hidden items-center gap-1.5 border border-[var(--border-contrast)] px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-contrast-muted)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] lg:inline-flex"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>{t('nav.admin')}</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`${t('nav.cart')} (${cartCount})`}
            className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent-ink)] transition hover:opacity-90"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span className="hidden sm:inline">{t('nav.cart')}</span>
            <span className="inline-flex min-w-[18px] items-center justify-center bg-[var(--bg-contrast)] px-1 text-[10px] font-bold text-[var(--text-contrast)]">
              {cartCount}
            </span>
          </button>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={t('nav.menu')}
            aria-expanded={drawerOpen}
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-contrast)] text-[var(--text-contrast)] md:hidden"
          >
            <Menu className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={drawerRef}
        aria-label="Mobile Navigation"
        onClose={() => setDrawerOpen(false)}
        {...({ closedby: 'any' } as Record<string, string>)}
        className="mr-0 ml-auto h-[100dvh] max-h-none w-[min(22rem,85vw)] border-y-0 border-r-0 border-l-2 border-[var(--accent)] bg-[var(--bg-contrast)] p-0 text-[var(--text-contrast)]"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--border-contrast)] pb-4">
              <div>
                <span className="font-display block text-xl font-semibold">Shirone Mika</span>
                <span className="font-jp text-[10px] tracking-[0.22em] text-[var(--accent)]">
                  白音ミカ公式サイト
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t('nav.closeMenu')}
                autoFocus
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-contrast)]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <nav className="mt-6 flex flex-col gap-2">
              {[
                { to: '/', label: t('nav.home') },
                { to: '/about', label: t('nav.about') },
                { to: '/stream', label: t('nav.stream') },
                { to: '/shop', label: t('nav.shop') },
                { to: '/account', label: t('nav.account') },
                { to: '/admin', label: t('nav.admin') },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `border-b border-[var(--border-contrast)] py-3 text-sm tracking-[0.16em] uppercase transition ${
                      isActive ? 'font-bold text-[var(--accent)]' : 'text-[var(--text-contrast-muted)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="border-t border-[var(--border-contrast)] pt-5">
            <ThemeLangControls onContrast />
          </div>
        </div>
      </dialog>
    </header>
  );
};
