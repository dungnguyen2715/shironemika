import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { TooltipProvider } from '@/shared/components/ui/tooltip';
import { AppProvider, useApp } from '@/shared/context/AppContext';
import { CartDrawer } from '@/shared/components/CartDrawer';
import { SparkleOverlay } from '@/shared/components/SparkleOverlay';
import { AboutPage } from '@/features/about/pages/AboutPage';
import { AccountPage } from '@/features/account/pages/AccountPage';
import { AdminPage } from '@/features/admin/pages/AdminPage';
import { CheckoutPage } from '@/features/checkout/pages/CheckoutPage';
import { EventDetailPage } from '@/features/events/pages/EventDetailPage';
import { EventsPage } from '@/features/events/pages/EventsPage';
import { LandingPage } from '@/features/home/pages/LandingPage';
import { ProductDetailPage } from '@/features/shop/pages/ProductDetailPage';
import { ShopPage } from '@/features/shop/pages/ShopPage';
import { StreamPage } from '@/features/stream/pages/StreamPage';

const ApiStatus: React.FC = () => {
  const { resourceStatus, refreshPublic, refreshAdmin, currentUserRole, lang } = useApp();
  const labels: Record<keyof typeof resourceStatus, string> = {
    site: lang === 'vi' ? 'nội dung trang' : 'site content',
    news: lang === 'vi' ? 'tin tức' : 'news',
    achievements: lang === 'vi' ? 'thành tựu' : 'achievements',
    events: lang === 'vi' ? 'sự kiện' : 'events',
    products: lang === 'vi' ? 'sản phẩm' : 'products',
    stream: 'stream', auth: 'auth', orders: lang === 'vi' ? 'đơn hàng' : 'orders',
    admin: lang === 'vi' ? 'bảng quản trị' : 'admin dashboard',
    customers: lang === 'vi' ? 'khách hàng' : 'customers',
  };
  const entries = Object.entries(resourceStatus) as Array<[keyof typeof resourceStatus, (typeof resourceStatus)[keyof typeof resourceStatus]]>;
  const failures = entries.filter(([, status]) => status.error);
  const loading = entries.some(([key, status]) => status.loading && ['site', 'news', 'achievements', 'events', 'products'].includes(key));
  if (!failures.length && !loading) return null;
  return (
    <aside className="border-b border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs text-[var(--text-muted)]" aria-live="polite">
      {failures.length ? <div role="alert" className="flex flex-wrap items-center justify-between gap-2">
        <span>{failures.map(([key, status]) => `${labels[key as keyof typeof labels]}: ${status.error}`).join(' · ')}</span>
        <button type="button" className="underline" onClick={() => void (currentUserRole === 'admin' ? refreshAdmin() : refreshPublic())}>{lang === 'vi' ? 'Thử lại' : 'Retry'}</button>
      </div> : <span role="status">{lang === 'vi' ? 'Đang tải dữ liệu từ máy chủ…' : 'Loading data from the server…'}</span>}
    </aside>
  );
};

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <TooltipProvider delayDuration={250}>
        <BrowserRouter>
          <ScrollToTop />
          <ApiStatus />
          <SparkleOverlay />
          <CartDrawer />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/news/:newsId" element={<EventDetailPage kind="news" />} />
            <Route path="/events/:eventId" element={<EventDetailPage kind="event" />} />
            <Route path="/stream" element={<StreamPage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/shop/:productId" element={<ProductDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/mika-studio-admin" element={<AdminPage />} />
            <Route path="*" element={<LandingPage />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  );
};

export default App;
