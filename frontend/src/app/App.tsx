import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { TooltipProvider } from '@/shared/components/ui/tooltip';
import { AppProvider } from '@/shared/context/AppContext';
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
