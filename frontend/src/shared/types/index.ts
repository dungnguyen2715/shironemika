export type Language = 'vi' | 'en';
export type ThemeMode = 'light' | 'dark';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface SiteContent {
  heroEyebrow: LocalizedText;
  heroTitle: string;
  heroJapaneseName: string;
  heroTagline: LocalizedText;
  heroStatusBadge: LocalizedText;
  aboutIntro: LocalizedText;
  aboutLoreTitle: LocalizedText;
  aboutLore: LocalizedText;
  aboutGoalsTitle: LocalizedText;
  aboutGoals: LocalizedText;
  aboutDirection: LocalizedText;
  characterMeta: {
    debutDate: string;
    birthday: string;
    height: string;
    oshiMark: string;
    fanName: LocalizedText;
    languages: LocalizedText;
    affiliation: LocalizedText;
  };
  contactEmail: string;
  contactNote: LocalizedText;
  socials: {
    youtube: string;
    x: string;
    facebook: string;
    tiktok: string;
  };
}

export interface NewsItem {
  id: string;
  date: string;
  publishState?: 'draft' | 'published';
  tag: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
}

export interface AchievementItem {
  id: string;
  date: string;
  publishState?: 'draft' | 'published';
  title: LocalizedText;
  description: LocalizedText;
  imageLabel?: string;
  imageUrl?: string;
}

export interface EventItem {
  id: string;
  publishState?: 'draft' | 'published';
  name: LocalizedText;
  date: string;
  location: LocalizedText;
  category: 'online' | 'offline' | 'festival';
  status: 'upcoming' | 'completed';
  description: LocalizedText;
  imageLabel?: string;
  imageUrl?: string;
}

export type StreamTab = 'home' | 'videos' | 'shorts' | 'live' | 'playlists';
export type VideoCategory = 'all' | 'singing' | 'gaming' | 'chatting' | 'cover' | 'collab' | 'other';

export interface VideoItem {
  id: string;
  type: 'video' | 'short' | 'live' | 'upcoming' | 'past-live' | 'playlist';
  category: Exclude<VideoCategory, 'all'>;
  title: LocalizedText;
  views: string;
  publishedAt: string;
  durationOrCount: string;
  url: string;
  thumbnailTone: 'starlight' | 'nebula' | 'gold' | 'ink';
  thumbnailUrl?: string;
}

export type ProductCategory = 'albums' | 'standee' | 'prints' | 'keychains';

export interface Product {
  id: string;
  sku?: string;
  category: ProductCategory;
  name: LocalizedText;
  description: LocalizedText;
  price: number;
  discountPrice?: number;
  stock: number;
  images: string[];
  accentTag?: LocalizedText;
  dimensions?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid';
export type OrderStatus = 'pending' | 'confirmed' | 'packing' | 'shipped' | 'completed' | 'cancelled';

export interface OrderItemSnapshot {
  productId: string;
  name: LocalizedText;
  unitPrice: number;
  quantity: number;
}

export interface TransactionLog {
  id: string;
  timestamp: string;
  note: LocalizedText;
  amount?: number;
  status: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  expiresAt?: string;
  customerId?: string;
  isGuest: boolean;
  customerName: string;
  phone: string;
  email: string;
  province: string;
  ward: string;
  addressDetail: string;
  deliveryMethod: 'standard';
  items: OrderItemSnapshot[];
  subtotal: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  transferMemo: string;
  transactions: TransactionLog[];
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  provider: 'google' | 'email' | 'guest';
  joinedAt: string;
}
