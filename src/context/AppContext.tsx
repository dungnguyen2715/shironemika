import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  initialAchievements,
  initialEvents,
  initialNews,
  initialSiteContent,
} from '../data/mockContent';
import { initialCustomers, initialOrders, initialProducts } from '../data/mockShop';
import { translations } from '../i18n/translations';
import type {
  AchievementItem,
  CartItem,
  CustomerAccount,
  EventItem,
  Language,
  NewsItem,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  SiteContent,
  ThemeMode,
} from '../types';
import { getEffectivePrice, getNowTimestamp } from '../utils/format';

const STORAGE_KEY = 'shironemika_prototype_v1';

interface PersistedState {
  siteContent: SiteContent;
  news: NewsItem[];
  achievements: AchievementItem[];
  events: EventItem[];
  products: Product[];
  orders: Order[];
  customers: CustomerAccount[];
  cart: CartItem[];
  currentUserId: string | null;
}

function loadInitialPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedState;
    }
  } catch {
    // fallback to defaults
  }
  return {
    siteContent: initialSiteContent,
    news: initialNews,
    achievements: initialAchievements,
    events: initialEvents,
    products: initialProducts,
    orders: initialOrders,
    customers: initialCustomers,
    cart: [],
    currentUserId: null,
  };
}

export interface PlaceOrderInput {
  customerName: string;
  phone: string;
  email: string;
  province: string;
  ward: string;
  addressDetail: string;
  transferMemo: string;
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;

  siteContent: SiteContent;
  updateSiteContent: (next: SiteContent) => void;

  news: NewsItem[];
  saveNewsItem: (item: NewsItem) => void;
  deleteNewsItem: (id: string) => void;

  achievements: AchievementItem[];
  saveAchievement: (item: AchievementItem) => void;
  deleteAchievement: (id: string) => void;

  events: EventItem[];
  saveEvent: (item: EventItem) => void;
  deleteEvent: (id: string) => void;

  products: Product[];
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  orders: Order[];
  placeOrder: (input: PlaceOrderInput) => Order;
  updateOrderStatus: (orderId: string, orderStatus: OrderStatus, paymentStatus?: PaymentStatus) => void;

  customers: CustomerAccount[];
  currentUser: CustomerAccount | null;
  loginMockGoogle: () => void;
  loginMockEmail: (email: string) => { ok: boolean; error?: string };
  registerMockEmail: (name: string, email: string, phone: string) => { ok: boolean; error?: string };
  logoutCustomer: () => void;

  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('mika_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [lang, setLangState] = useState<Language>(() => {
    try {
      return localStorage.getItem('mika_lang') === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const [state, setState] = useState<PersistedState>(loadInitialPersisted);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('mika_theme', theme);
    } catch {
      // ignore
    }
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('mika_lang', lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const setTheme = (mode: ThemeMode) => setThemeState(mode);
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'vi' ? 'en' : 'vi'));

  const t = (key: string, vars?: Record<string, string | number>) => {
    let value = translations[lang][key] ?? translations.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        value = value.replace(`{${k}}`, String(v));
      }
    }
    return value;
  };

  const updateSiteContent = (next: SiteContent) => {
    setState((prev) => ({ ...prev, siteContent: next }));
  };

  const saveNewsItem = (item: NewsItem) => {
    setState((prev) => {
      const exists = prev.news.some((n) => n.id === item.id);
      const news = exists
        ? prev.news.map((n) => (n.id === item.id ? item : n))
        : [item, ...prev.news];
      return { ...prev, news };
    });
  };

  const deleteNewsItem = (id: string) => {
    setState((prev) => ({ ...prev, news: prev.news.filter((n) => n.id !== id) }));
  };

  const saveAchievement = (item: AchievementItem) => {
    setState((prev) => {
      const exists = prev.achievements.some((a) => a.id === item.id);
      const achievements = exists
        ? prev.achievements.map((a) => (a.id === item.id ? item : a))
        : [item, ...prev.achievements];
      return { ...prev, achievements };
    });
  };

  const deleteAchievement = (id: string) => {
    setState((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((a) => a.id !== id),
    }));
  };

  const saveEvent = (item: EventItem) => {
    setState((prev) => {
      const exists = prev.events.some((e) => e.id === item.id);
      const events = exists
        ? prev.events.map((e) => (e.id === item.id ? item : e))
        : [item, ...prev.events];
      return { ...prev, events };
    });
  };

  const deleteEvent = (id: string) => {
    setState((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
  };

  const saveProduct = (product: Product) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const products = exists
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev.products];
      return { ...prev, products };
    });
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      cart: prev.cart.filter((c) => c.productId !== id),
    }));
  };

  const addToCart = (productId: string, qty = 1) => {
    setState((prev) => {
      const product = prev.products.find((p) => p.id === productId);
      if (!product || product.stock <= 0) return prev;
      const existing = prev.cart.find((c) => c.productId === productId);
      const nextQty = Math.min(product.stock, (existing?.quantity ?? 0) + qty);
      const cart = existing
        ? prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: nextQty } : c))
        : [...prev.cart, { productId, quantity: nextQty }];
      return { ...prev, cart };
    });
  };

  const updateCartQty = (productId: string, qty: number) => {
    setState((prev) => {
      const product = prev.products.find((p) => p.id === productId);
      if (!product) return prev;
      if (qty <= 0) {
        return { ...prev, cart: prev.cart.filter((c) => c.productId !== productId) };
      }
      const clamped = Math.min(product.stock, qty);
      return {
        ...prev,
        cart: prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: clamped } : c)),
      };
    });
  };

  const removeFromCart = (productId: string) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((c) => c.productId !== productId) }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotal = useMemo(() => {
    return state.cart.reduce((sum, item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + getEffectivePrice(product.price, product.discountPrice) * item.quantity;
    }, 0);
  }, [state.cart, state.products]);

  const currentUser = useMemo(
    () => state.customers.find((c) => c.id === state.currentUserId) ?? null,
    [state.customers, state.currentUserId]
  );

  const placeOrder = (input: PlaceOrderInput): Order => {
    const orderNum = `MK-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const timestamp = getNowTimestamp();
    const orderItems = state.cart
      .map((ci) => {
        const prod = state.products.find((p) => p.id === ci.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          unitPrice: getEffectivePrice(prod.price, prod.discountPrice),
          quantity: ci.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = orderItems.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      createdAt: timestamp,
      customerId: currentUser?.id,
      isGuest: !currentUser,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      province: input.province,
      ward: input.ward,
      addressDetail: input.addressDetail.trim(),
      deliveryMethod: 'standard',
      items: orderItems,
      subtotal,
      paymentStatus: 'pending_verification',
      orderStatus: 'pending',
      transferMemo: input.transferMemo,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          timestamp,
          note: {
            vi: 'Khách xác nhận đã chuyển khoản QR · Chờ Mika kiểm tra',
            en: 'Customer confirmed QR bank transfer · Awaiting Mika verification',
          },
          amount: subtotal,
          status: 'pending_verification',
        },
      ],
    };

    setState((prev) => {
      const updatedProducts = prev.products.map((p) => {
        const ordered = orderItems.find((oi) => oi.productId === p.id);
        if (!ordered) return p;
        return { ...p, stock: Math.max(0, p.stock - ordered.quantity) };
      });

      const existingCustomer = prev.customers.find(
        (c) => c.email.toLowerCase() === input.email.trim().toLowerCase()
      );
      const updatedCustomers = existingCustomer
        ? prev.customers
        : [
            ...prev.customers,
            {
              id: `cust-guest-${Date.now()}`,
              name: input.customerName.trim(),
              email: input.email.trim(),
              phone: input.phone.trim(),
              provider: 'guest' as const,
              joinedAt: timestamp.slice(0, 10),
            },
          ];

      return {
        ...prev,
        products: updatedProducts,
        orders: [newOrder, ...prev.orders],
        customers: updatedCustomers,
        cart: [],
      };
    });

    return newOrder;
  };

  const updateOrderStatus = (
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus?: PaymentStatus
  ) => {
    const timestamp = getNowTimestamp();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) => {
        if (ord.id !== orderId) return ord;
        const nextPayment = paymentStatus ?? ord.paymentStatus;
        const logEntry = {
          id: `tx-${Date.now()}`,
          timestamp,
          note: {
            vi: `Cập nhật bởi Mika: Đơn hàng [${orderStatus}] · Thanh toán [${nextPayment}]`,
            en: `Updated by Mika: Order [${orderStatus}] · Payment [${nextPayment}]`,
          },
          status: orderStatus,
        };
        return {
          ...ord,
          orderStatus,
          paymentStatus: nextPayment,
          transactions: [...ord.transactions, logEntry],
        };
      }),
    }));
  };

  const loginMockGoogle = () => {
    setState((prev) => ({ ...prev, currentUserId: 'cust-demo-1' }));
  };

  const loginMockEmail = (email: string) => {
    const found = state.customers.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase() && c.provider !== 'guest'
    );
    if (!found) {
      return {
        ok: false,
        error:
          lang === 'vi'
            ? 'Không tìm thấy tài khoản demo với email này (thử linh.tran@example.com hoặc đăng ký mới).'
            : 'No demo account found with this email (try linh.tran@example.com or register).',
      };
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    return { ok: true };
  };

  const registerMockEmail = (name: string, email: string, phone: string) => {
    const normalized = email.trim().toLowerCase();
    const existing = state.customers.find((c) => c.email.toLowerCase() === normalized);
    if (existing && existing.provider !== 'guest') {
      return {
        ok: false,
        error: lang === 'vi' ? 'Email này đã được đăng ký.' : 'This email is already registered.',
      };
    }
    const newId = existing ? existing.id : `cust-${Date.now()}`;
    const newAccount: CustomerAccount = {
      id: newId,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      provider: 'email',
      joinedAt: getNowTimestamp().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      customers: existing
        ? prev.customers.map((c) => (c.id === existing.id ? newAccount : c))
        : [...prev.customers, newAccount],
      currentUserId: newId,
    }));
    return { ok: true };
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      siteContent: initialSiteContent,
      news: initialNews,
      achievements: initialAchievements,
      events: initialEvents,
      products: initialProducts,
      orders: initialOrders,
      customers: initialCustomers,
      cart: [],
      currentUserId: null,
    };
    setState(fresh);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        lang,
        setLang,
        toggleLang,
        t,
        siteContent: state.siteContent,
        updateSiteContent,
        news: state.news,
        saveNewsItem,
        deleteNewsItem,
        achievements: state.achievements,
        saveAchievement,
        deleteAchievement,
        events: state.events,
        saveEvent,
        deleteEvent,
        products: state.products,
        saveProduct,
        deleteProduct,
        cart: state.cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        orders: state.orders,
        placeOrder,
        updateOrderStatus,
        customers: state.customers,
        currentUser,
        loginMockGoogle,
        loginMockEmail,
        registerMockEmail,
        logoutCustomer,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
