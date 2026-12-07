import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { TooltipProvider } from '@/shared/components/ui/tooltip';
import { AppProvider, useApp } from '@/shared/context/AppContext';
import { CartDrawer } from '@/shared/components/CartDrawer';
import { SparkleOverlay } from '@/shared/components/SparkleOverlay';

const AboutPage = lazy(() => import('@/features/about/pages/AboutPage').then((module) => ({ default: module.AboutPage })));
const AccountPage = lazy(() => import('@/features/account/pages/AccountPage').then((module) => ({ default: module.AccountPage })));
const AdminPage = lazy(() => import('@/features/admin/pages/AdminPage').then((module) => ({ default: module.AdminPage })));
const CheckoutPage = lazy(() => import('@/features/checkout/pages/CheckoutPage').then((module) => ({ default: module.CheckoutPage })));
const EventDetailPage = lazy(() => import('@/features/events/pages/EventDetailPage').then((module) => ({ default: module.EventDetailPage })));
const EventsPage = lazy(() => import('@/features/events/pages/EventsPage').then((module) => ({ default: module.EventsPage })));
const LandingPage = lazy(() => import('@/features/home/pages/LandingPage').then((module) => ({ default: module.LandingPage })));
const ProductDetailPage = lazy(() => import('@/features/shop/pages/ProductDetailPage').then((module) => ({ default: module.ProductDetailPage })));
const ShopPage = lazy(() => import('@/features/shop/pages/ShopPage').then((module) => ({ default: module.ShopPage })));
const StreamPage = lazy(() => import('@/features/stream/pages/StreamPage').then((module) => ({ default: module.StreamPage })));

const AdminApiStatus: React.FC = () => {
  const { pathname } = useLocation();
  const { resourceStatus, refreshAdmin, currentUserRole, lang } = useApp();
  if (!pathname.startsWith('/mika-studio-admin') || currentUserRole !== 'admin') return null;

  const labels: Partial<Record<keyof typeof resourceStatus, string>> = {
    admin: lang === 'vi' ? 'bảng quản trị' : 'admin dashboard',
    orders: lang === 'vi' ? 'đơn hàng' : 'orders',
    customers: lang === 'vi' ? 'khách hàng' : 'customers',
    products: lang === 'vi' ? 'sản phẩm' : 'products',
    site: lang === 'vi' ? 'nội dung trang' : 'site content',
    news: lang === 'vi' ? 'tin tức' : 'news',
    achievements: lang === 'vi' ? 'thành tựu' : 'achievements',
    events: lang === 'vi' ? 'sự kiện' : 'events',
  };
  const failures = (Object.entries(resourceStatus) as Array<[keyof typeof resourceStatus, (typeof resourceStatus)[keyof typeof resourceStatus]]>)
    .filter(([key, status]) => status.error && Boolean(labels[key]));

  if (!failures.length) return null;
  return (
    <aside
      className="fixed right-4 bottom-4 z-50 max-w-md border border-[var(--border-strong)] bg-[var(--bg-elevated)]/95 px-4 py-2.5 text-xs text-[var(--text-main)] shadow-lg backdrop-blur-md"
      aria-live="polite"
    >
      <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
        <span>{failures.map(([key, status]) => `${labels[key]}: ${status.error}`).join(' · ')}</span>
        <button type="button" className="font-semibold underline" onClick={() => void refreshAdmin()}>
          {lang === 'vi' ? 'Thử lại' : 'Retry'}
        </button>
      </div>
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
          <AdminApiStatus />
          <SparkleOverlay />
          <CartDrawer />
          <Suspense fallback={<div className="min-h-[100dvh] bg-[var(--bg-page)]" role="status" aria-label="Loading page" />}>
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
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  );
};

export default App;
