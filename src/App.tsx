import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppProvider } from '@/context/AppContext';
import { CartDrawer } from '@/components/CartDrawer';
import { SparkleOverlay } from '@/components/SparkleOverlay';
import { AboutPage } from '@/pages/AboutPage';
import { AccountPage } from '@/pages/AccountPage';
import { AdminPage } from '@/pages/AdminPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { EventsPage } from '@/pages/EventsPage';
import { LandingPage } from '@/pages/LandingPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { ShopPage } from '@/pages/ShopPage';
import { StreamPage } from '@/pages/StreamPage';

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
