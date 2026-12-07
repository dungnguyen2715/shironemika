import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  LayoutDashboard,
  Package,
  RefreshCw,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { StarOrnament } from '@/shared/components/ArtPlaceholders';
import { ThemeLangControls } from '@/shared/components/ThemeLangControls';
import { AdminContentManager } from '@/features/admin/components/AdminContentManager';
import { AdminCustomerManager } from '@/features/admin/components/AdminCustomerManager';
import { AdminOrderManager } from '@/features/admin/components/AdminOrderManager';
import { AdminOverview } from '@/features/admin/components/AdminOverview';
import { AdminProductManager } from '@/features/admin/components/AdminProductManager';
import { Button } from '@/shared/components/ui/button';
import { useApp } from '@/shared/context/AppContext';

type AdminTab = 'overview' | 'content' | 'products' | 'orders' | 'customers';

export const AdminPage: React.FC = () => {
  const { lang, t, authStatus, currentUserRole, refreshAdmin } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  if (authStatus === 'loading') {
    return <main className="min-h-screen bg-[var(--bg-page)] p-10 text-center">{lang === 'vi' ? 'Đang kiểm tra quyền truy cập…' : 'Checking access…'}</main>;
  }
  if (currentUserRole !== 'admin') {
    return (
      <main className="min-h-screen bg-[var(--bg-page)] p-10 text-center text-[var(--text-main)]">
        <h1 className="font-display text-3xl font-semibold">{lang === 'vi' ? 'Bạn cần quyền quản trị' : 'Admin access required'}</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">{lang === 'vi' ? 'Đăng nhập bằng tài khoản quản trị được cấp quyền để tiếp tục.' : 'Sign in with an authorized administrator account to continue.'}</p>
        <Button asChild className="mt-5"><Link to="/account">{lang === 'vi' ? 'Đến đăng nhập' : 'Sign in'}</Link></Button>
      </main>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
    { id: 'overview', label: t('admin.tab.overview'), icon: LayoutDashboard },
    { id: 'content', label: t('admin.tab.content'), icon: FileText },
    { id: 'products', label: t('admin.tab.products'), icon: Package },
    { id: 'orders', label: t('admin.tab.orders'), icon: ShoppingCart },
    { id: 'customers', label: t('admin.tab.customers'), icon: Users },
  ];

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-main)]">
      {/* Contrast Admin Top Header */}
      <header className="sticky top-0 z-30 border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] text-[var(--text-contrast)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Button asChild variant="contrastOutline" size="sm">
              <Link to="/">
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>{t('nav.home')}</span>
              </Link>
            </Button>

            <div className="flex items-center gap-2.5">
              <StarOrnament size={14} className="text-[var(--text-contrast-accent)]" />
              <div>
                <span className="font-display block text-xl font-semibold leading-none">
                  Shirone Mika · Admin
                </span>
                <span className="font-jp text-[10px] tracking-[0.2em] text-[var(--text-contrast-muted)]">
                  管理パネル
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button type="button" variant="contrastOutline" size="sm" onClick={() => void refreshAdmin()}>
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span className="hidden sm:inline">{lang === 'vi' ? 'Làm mới dữ liệu' : 'Refresh data'}</span>
            </Button>

            <ThemeLangControls onContrast />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Substantial Contrast Sidebar Monolith */}
        <aside className="mb-8 lg:col-span-3 lg:mb-0">
          <div className="anime-halftone-contrast border-2 border-[var(--accent)] bg-[var(--bg-contrast)] p-6 text-[var(--text-contrast)]">
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--text-contrast-accent)]">
              {t('admin.eyebrow')}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold">Shirone Mika</h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-contrast-muted)]">
              {t('admin.subtitle')}
            </p>

            <nav aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2 lg:flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <Button
                    key={item.id}
                    type="button"
                    variant={active ? 'accent' : 'contrastOutline'}
                    onClick={() => setActiveTab(item.id)}
                    className="justify-start gap-2.5 bg-[var(--bg-contrast-soft)] data-[active=true]:bg-[var(--accent)]"
                    data-active={active}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                    <span>{item.label}</span>
                  </Button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9">
          {activeTab === 'overview' && (
            <AdminOverview onNavigateTab={(tab) => setActiveTab(tab)} />
          )}
          {activeTab === 'content' && <AdminContentManager />}
          {activeTab === 'products' && <AdminProductManager />}
          {activeTab === 'orders' && <AdminOrderManager />}
          {activeTab === 'customers' && <AdminCustomerManager />}
        </main>
      </div>
    </div>
  );
};
