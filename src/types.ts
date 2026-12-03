export type Language = 'fr' | 'ar';

export type Condition = 'Neuf' | 'Très bon état' | 'Bon état' | 'Pour pièces';

export type SellerType = 'particulier' | 'professionnel';

export interface Listing {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  currency: string;
  isNegotiable?: boolean;
  category: string;
  subcategory?: string;
  city: string;
  cityAr: string;
  neighborhood: string;
  neighborhoodAr: string;
  images: string[];
  phone: string;
  whatsapp: string;
  condition: Condition;
  sellerName: string;
  sellerType: SellerType;
  date: string;
  views: number;
  isFeatured?: boolean;
  status: 'active' | 'sold';
  userId?: string;
  createdAt: number;
}

export interface Category {
  id: string;
  slug: string;
  nameFr: string;
  nameAr: string;
  icon: string;
  count: number;
  color: string;
}

export interface CityZone {
  id: string;
  nameFr: string;
  nameAr: string;
  neighborhoodsFr: string[];
  neighborhoodsAr: string[];
}

export interface FilterState {
  query: string;
  category: string;
  city: string;
  neighborhood: string;
  minPrice: number | '';
  maxPrice: number | '';
  condition: string;
  sellerType: string;
  sortBy: 'recent' | 'price-asc' | 'price-desc' | 'popular';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  sellerType: SellerType;
  role?: 'user' | 'admin';
  avatarUrl?: string;
  memberSince: string;
}

export interface TopBannerConfig {
  enabled: boolean;
  imageUrl: string;
  badgeTextFr?: string;
  badgeTextAr?: string;
  titleFr: string;
  titleAr: string;
  descriptionFr: string;
  descriptionAr: string;
  buttonTextFr: string;
  buttonTextAr: string;
  linkUrl: string;
  openInNewTab: boolean;
  styleVariant?: 'gradient' | 'card' | 'glow';
}

export interface SponsoredBannerConfig {
  enabled: boolean;
  title: string;
  imageUrl: string;
  targetUrl: string;
}

export interface AdSenseSettingsConfig {
  publisherId: string;
  enableAutoAds: boolean;
  showAdSlots: boolean;
  leaderboardSlot: string;
  sidebarSlot: string;
  infeedSlot: string;
}

export interface PopupBannerConfig {
  enabled: boolean;
  imageUrl: string;
  title: string;
  description: string;
  targetUrl: string;
  durationSeconds: number;
}


