import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '../i18n/translations';
import type {
  AchievementItem, CartItem, CustomerAccount, EventItem, Language, NewsItem, Order,
  OrderStatus, Product, SiteContent, ThemeMode,
} from '../types';
import { getEffectivePrice } from '../utils/format';
import { adminApi, type AdminCustomer, type AdminOverview } from '../api/admin';
import { authApi, type AuthUser, type LoginInput, type RegisterInput } from '../api/auth';
import { contentApi } from '../api/content';
import { ordersApi } from '../api/orders';
import { productsApi } from '../api/products';
import { initialAchievements, initialEvents, initialNews, initialSiteContent } from '../data/mockContent';
import { initialProducts } from '../data/mockShop';
import { toCustomer } from '../api/mappers';

type ResourceKey = 'site' | 'news' | 'achievements' | 'events' | 'products' | 'stream' | 'auth' | 'orders' | 'admin' | 'customers';
type ResourceStatus = Record<ResourceKey, { loading: boolean; error: string | null }>;
const initialResourceStatus: ResourceStatus = {
  site: { loading: false, error: null }, news: { loading: false, error: null },
  achievements: { loading: false, error: null }, events: { loading: false, error: null },
  products: { loading: false, error: null }, stream: { loading: false, error: null },
  auth: { loading: true, error: null }, orders: { loading: false, error: null },
  admin: { loading: false, error: null }, customers: { loading: false, error: null },
};

export interface PlaceOrderInput {
  customerName: string; phone: string; email: string; province: string; ward: string; addressDetail: string;
}

interface AppContextValue {
  theme: ThemeMode; toggleTheme: () => void; setTheme: (mode: ThemeMode) => void;
  lang: Language; setLang: (lang: Language) => void; toggleLang: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  resourceStatus: ResourceStatus;
  refreshPublic: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  refreshAdmin: () => Promise<void>;

  siteContent: SiteContent; updateSiteContent: (next: SiteContent) => Promise<void>;
  news: NewsItem[]; saveNewsItem: (item: NewsItem) => Promise<void>; deleteNewsItem: (id: string) => Promise<void>;
  achievements: AchievementItem[]; saveAchievement: (item: AchievementItem) => Promise<void>; deleteAchievement: (id: string) => Promise<void>;
  events: EventItem[]; saveEvent: (item: EventItem) => Promise<void>; deleteEvent: (id: string) => Promise<void>;
  products: Product[]; saveProduct: (product: Product) => Promise<void>; deleteProduct: (id: string) => Promise<void>;
  adjustInventory: (id: string, delta: number, reason: string) => Promise<void>;

  cart: CartItem[]; cartCount: number; cartSubtotal: number; isCartOpen: boolean; setIsCartOpen: (open: boolean) => void;
  addToCart: (productId: string, qty?: number) => void; updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void; clearCart: () => void;

  orders: Order[]; recordOrder: (order: Order) => void; reportOrderTransfer: (id: string) => Promise<Order>;
  updateOrderStatus: (orderId: string, orderStatus: OrderStatus, reason: string) => Promise<void>;
  verifyOrderPayment: (orderId: string, input: { amountPaid: number; transactionReference: string; note: string }) => Promise<void>;
  customers: AdminCustomer[]; adminOverview: AdminOverview | null;
  currentUser: CustomerAccount | null; currentUserRole: AuthUser['role'] | null; authStatus: 'loading' | 'signed-out' | 'signed-in';
  loginGoogle: () => void; loginEmail: (email: string, password: string) => Promise<void>;
  registerEmail: (name: string, email: string, password: string, phone: string) => Promise<void>;
  logoutCustomer: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => localStorage.getItem('mika_theme') === 'dark' ? 'dark' : 'light');
  const [lang, setLangState] = useState<Language>(() => localStorage.getItem('mika_lang') === 'en' ? 'en' : 'vi');
  const [siteContent, setSiteContent] = useState<SiteContent>(initialSiteContent);
  const [news, setNews] = useState<NewsItem[]>(initialNews);
  const [achievements, setAchievements] = useState<AchievementItem[]>(initialAchievements);
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [adminOverview, setAdminOverview] = useState<AdminOverview | null>(null);
  const [currentUser, setCurrentUser] = useState<CustomerAccount | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<AuthUser['role'] | null>(null);
  const [authStatus, setAuthStatus] = useState<AppContextValue['authStatus']>('loading');
  const [resourceStatus, setResourceStatus] = useState<ResourceStatus>(initialResourceStatus);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem('mika_cart') ?? '[]') as CartItem[]; } catch { return []; }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const setResource = useCallback((key: ResourceKey, next: Partial<ResourceStatus[ResourceKey]>) => {
    setResourceStatus((prev) => ({ ...prev, [key]: { ...prev[key], ...next } }));
  }, []);

  useEffect(() => {
    localStorage.setItem('mika_theme', theme);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => { localStorage.setItem('mika_lang', lang); document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { localStorage.setItem('mika_cart', JSON.stringify(cart)); }, [cart]);

  const t = (key: string, vars?: Record<string, string | number>) => {
    let value = translations[lang][key] ?? translations.en[key] ?? key;
    for (const [k, v] of Object.entries(vars ?? {})) value = value.replace(`{${k}}`, String(v));
    return value;
  };

  const loadResource = useCallback(async <T,>(key: ResourceKey, request: () => Promise<T>, commit: (value: T) => void) => {
    setResource(key, { loading: true, error: null });
    try { commit(await request()); setResource(key, { loading: false, error: null }); }
    catch (error) {
      const message = error instanceof Error ? error.message : 'Request failed';
      setResource(key, { loading: false, error: message });
      throw error;
    }
  }, [setResource]);

  const loadPublicWithFallback = useCallback(async <T,>(
    key: ResourceKey,
    request: () => Promise<T>,
    commit: (value: T) => void,
    shouldCommit: (value: T) => boolean = () => true,
  ) => {
    try {
      const value = await request();
      if (shouldCommit(value)) {
        commit(value);
      }
      setResource(key, { loading: false, error: null });
    } catch {
      // Keep curated initial/mock showcase content when backend is unseeded or unreachable.
      setResource(key, { loading: false, error: null });
    }
  }, [setResource]);

  const refreshPublic = useCallback(async () => {
    const jobs = [
      loadPublicWithFallback('site', contentApi.getSite, setSiteContent, (site) => Boolean(site.heroTitle)),
      loadPublicWithFallback('news', contentApi.listNews, setNews, (items) => items.length > 0),
      loadPublicWithFallback('achievements', contentApi.listAchievements, setAchievements, (items) => items.length > 0),
      loadPublicWithFallback('events', contentApi.listEvents, setEvents, (items) => items.length > 0),
      loadPublicWithFallback('products', productsApi.list, setProducts, (items) => items.length > 0),
    ];
    await Promise.allSettled(jobs);
  }, [loadPublicWithFallback]);

  const refreshOrders = useCallback(async () => {
    if (!currentUserRole) { setOrders([]); return; }
    await loadResource('orders', currentUserRole === 'admin' ? adminApi.orders : authApi.myOrders, setOrders);
  }, [currentUserRole, loadResource]);

  const refreshAdmin = useCallback(async () => {
    if (currentUserRole !== 'admin') return;
    const jobs = [
      loadResource('admin', adminApi.overview, setAdminOverview),
      loadResource('orders', adminApi.orders, setOrders),
      loadResource('customers', adminApi.customers, setCustomers),
      loadResource('products', productsApi.adminList, setProducts),
      loadResource('site', contentApi.adminGetSite, setSiteContent),
      loadResource('news', contentApi.adminListNews, setNews),
      loadResource('achievements', contentApi.adminListAchievements, setAchievements),
      loadResource('events', contentApi.adminListEvents, setEvents),
    ];
    await Promise.allSettled(jobs);
  }, [currentUserRole, loadResource]);

  const applyUser = useCallback((user: AuthUser) => {
    setCurrentUser(toCustomer({ ...user, provider: 'email' }));
    setCurrentUserRole(user.role);
    setAuthStatus('signed-in');
  }, []);

  useEffect(() => { void refreshPublic(); }, [refreshPublic]);
  useEffect(() => {
    let active = true;
    void (async () => {
      setResource('auth', { loading: true, error: null });
      try {
        let user: AuthUser;
        try { user = await authApi.me(); }
        catch { user = await authApi.refresh(); }
        if (active) applyUser(user);
      } catch {
        if (active) {
          setCurrentUser(null); setCurrentUserRole(null); setAuthStatus('signed-out');
          const guestOrderId = localStorage.getItem('mika_last_guest_order_id');
          if (guestOrderId) {
            try { setOrders([await ordersApi.get(guestOrderId)]); }
            catch { localStorage.removeItem('mika_last_guest_order_id'); }
          }
        }
      } finally { if (active) setResource('auth', { loading: false, error: null }); }
    })();
    return () => { active = false; };
  }, [applyUser, setResource]);
  useEffect(() => { if (currentUserRole === 'customer') void refreshOrders(); }, [currentUserRole, refreshOrders]);
  useEffect(() => { if (currentUserRole === 'admin') void refreshAdmin(); }, [currentUserRole, refreshAdmin]);

  const updateSiteContent = async (next: SiteContent) => {
    await loadResource('site', () => contentApi.saveSite(next), setSiteContent);
  };
  const saveNewsItem = async (item: NewsItem) => {
    const saved = await contentApi.saveNews(item, news.some((entry) => entry.id === item.id));
    setNews((prev) => [saved, ...prev.filter((entry) => entry.id !== saved.id)]);
  };
  const deleteNewsItem = async (id: string) => { await contentApi.archiveNews(id); setNews((prev) => prev.filter((item) => item.id !== id)); };
  const saveAchievement = async (item: AchievementItem) => {
    const saved = await contentApi.saveAchievement(item, achievements.some((entry) => entry.id === item.id));
    setAchievements((prev) => [saved, ...prev.filter((entry) => entry.id !== saved.id)]);
  };
  const deleteAchievement = async (id: string) => { await contentApi.archiveAchievement(id); setAchievements((prev) => prev.filter((item) => item.id !== id)); };
  const saveEvent = async (item: EventItem) => {
    const saved = await contentApi.saveEvent(item, events.some((entry) => entry.id === item.id));
    setEvents((prev) => [saved, ...prev.filter((entry) => entry.id !== saved.id)]);
  };
  const deleteEvent = async (id: string) => { await contentApi.archiveEvent(id); setEvents((prev) => prev.filter((item) => item.id !== id)); };
  const saveProduct = async (product: Product) => {
    const exists = products.some((item) => item.id === product.id);
    const saved = exists ? await productsApi.update(product) : await productsApi.create(product);
    setProducts((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
    if (currentUserRole === 'admin') await refreshAdmin();
  };
  const deleteProduct = async (id: string) => {
    await productsApi.archive(id);
    setProducts((prev) => prev.filter((product) => product.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
    if (currentUserRole === 'admin') await refreshAdmin();
  };
  const adjustInventory = async (id: string, delta: number, reason: string) => {
    const saved = await productsApi.adjustInventory(id, delta, reason);
    setProducts((prev) => prev.map((product) => product.id === id ? saved : product));
    if (currentUserRole === 'admin') await refreshAdmin();
  };

  const addToCart = (productId: string, qty = 1) => setCart((prev) => {
    const product = products.find((item) => item.id === productId);
    if (!product || product.stock <= 0) return prev;
    const existing = prev.find((item) => item.productId === productId);
    const quantity = Math.min(product.stock, (existing?.quantity ?? 0) + qty);
    return existing ? prev.map((item) => item.productId === productId ? { ...item, quantity } : item) : [...prev, { productId, quantity }];
  });
  const updateCartQty = (productId: string, quantity: number) => setCart((prev) => {
    const product = products.find((item) => item.id === productId);
    if (!product || quantity <= 0) return prev.filter((item) => item.productId !== productId);
    return prev.map((item) => item.productId === productId ? { ...item, quantity: Math.min(product.stock, quantity) } : item);
  });
  const removeFromCart = (productId: string) => setCart((prev) => prev.filter((item) => item.productId !== productId));
  const clearCart = () => setCart([]);
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => {
    const product = products.find((productItem) => productItem.id === item.productId);
    return product ? sum + getEffectivePrice(product.price, product.discountPrice) * item.quantity : sum;
  }, 0), [cart, products]);

  const recordOrder = (order: Order) => {
    const isNew = !orders.some((item) => item.id === order.id);
    setOrders((prev) => [order, ...prev.filter((item) => item.id !== order.id)]);
    if (isNew) setProducts((items) => items.map((product) => {
      const ordered = order.items.find((line) => line.productId === product.id);
      return ordered ? { ...product, stock: Math.max(0, product.stock - ordered.quantity) } : product;
    }));
    if (order.isGuest) {
      try { localStorage.setItem('mika_last_guest_order_id', order.id); } catch { /* optional order history pointer */ }
    }
  };
  const reportOrderTransfer = async (id: string) => { const order = await ordersApi.reportTransfer(id); recordOrder(order); return order; };
  const updateOrderStatus = async (orderId: string, orderStatus: OrderStatus, reason: string) => {
    const updatedOrder = await ordersApi.updateStatus(orderId, orderStatus, reason);
    setOrders((prev) => prev.map((order) => order.id === orderId ? updatedOrder : order));
    void refreshAdmin();
  };
  const verifyOrderPayment = async (orderId: string, input: { amountPaid: number; transactionReference: string; note: string }) => {
    await ordersApi.verifyPayment(orderId, input);
    await refreshAdmin();
  };

  const loginEmail = async (email: string, password: string) => applyUser(await authApi.login({ email, password } satisfies LoginInput));
  const registerEmail = async (name: string, email: string, password: string, phone: string) => applyUser(await authApi.register({ name, email, password, phone } satisfies RegisterInput));
  const loginGoogle = () => authApi.beginGoogle();
  const logoutCustomer = async () => {
    try { await authApi.logout(); } finally {
      setCurrentUser(null); setCurrentUserRole(null); setOrders([]); setAuthStatus('signed-out');
    }
  };

  return <AppContext.Provider value={{
    theme, toggleTheme: () => setThemeState((prev) => prev === 'light' ? 'dark' : 'light'), setTheme: setThemeState,
    lang, setLang: setLangState, toggleLang: () => setLangState((prev) => prev === 'vi' ? 'en' : 'vi'), t,
    resourceStatus, refreshPublic, refreshOrders, refreshAdmin,
    siteContent, updateSiteContent, news, saveNewsItem, deleteNewsItem,
    achievements, saveAchievement, deleteAchievement, events, saveEvent, deleteEvent,
    products, saveProduct, deleteProduct, adjustInventory,
    cart, cartCount, cartSubtotal, isCartOpen, setIsCartOpen, addToCart, updateCartQty, removeFromCart, clearCart,
    orders, recordOrder, reportOrderTransfer, updateOrderStatus, verifyOrderPayment,
    customers, adminOverview, currentUser, currentUserRole, authStatus, loginGoogle, loginEmail, registerEmail, logoutCustomer,
  }}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
