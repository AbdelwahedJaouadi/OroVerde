export type Language = 'fr' | 'ar' | 'en';
export type Currency = 'CAD' | 'TND' | 'EUR' | 'USD';
export type UserRole = 'customer' | 'admin';

export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type FulfillmentStatus =
  | 'AWAITING_PAYMENT'
  | 'PREPARING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface LocalizedText {
  fr: string;
  ar: string;
  en: string;
}

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  resetTokenHash?: string | null;
  resetTokenExpiresAt?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  userId: string;
  fullName: string;
  phone: string;
  preferredLanguage: Language;
  preferredCurrency: Currency;
  updatedAt: string;
}

export interface SavedAddress {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  countryCode: string;
  city: string;
  postalCode: string;
  addressLine: string;
  isDefault: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  requiresCertification: boolean;
  sortOrder: number;
}

export interface ProductTranslation {
  name: string;
  shortDescription: string;
  fullDescription: string;
  tastingNotes: string;
  technicalNotes: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  volumeLabel: string;
  volumeMl: number;
  weightGrams: number;
  baseCurrency: Currency;
  basePriceMinor: number; // 100 minor units per 1.00 for CAD/EUR/USD; 1000 minor units per 1.000 for TND
  stockQuantity: number;
  lowStockThreshold: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  slug: string;
  categoryId: string;
  originRegion: LocalizedText;
  extractionMethod: LocalizedText;
  harvestSeason: string;
  cultivar: string;
  acidityNote: string;
  isCertifiedOrganic: boolean;
  organicCertReference: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  allowedCountries: string[];
  images: string[];
  translations: Record<Language, ProductTranslation>;
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ExchangeRate {
  currencyCode: Currency;
  rateFromEur: number;
  decimalPlaces: 2 | 3;
  source: 'manual' | 'live_api';
  updatedAt: string;
}

export interface ShippingMethod {
  id: string;
  carrierName: string;
  name: LocalizedText;
  baseRateEurMinor: number;
  perKgRateEurMinor: number;
  perItemRateEurMinor: number;
  estimatedDaysLabel: LocalizedText;
  isActive: boolean;
}

export interface ShippingZone {
  id: string;
  code: string;
  name: LocalizedText;
  countries: string[];
  defaultCurrency: Currency;
  taxRateBps: number; // e.g. 1900 = 19%
  taxLabel: string;
  freeShippingThresholdEurMinor: number | null;
  customsNotice: LocalizedText;
  isEnabled: boolean;
  methods: ShippingMethod[];
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed_eur_minor';
  discountValue: number;
  minSubtotalEurMinor: number;
  isActive: boolean;
  expiresAt: string | null;
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId: string;
  sku: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  language: Language;
  currency: Currency;
  shippingCountry: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingAddress: string;
  billingAddress: string;
  shippingMethodId: string;
  shippingMethodName: string;
  subtotalMinor: number;
  discountMinor: number;
  shippingMinor: number;
  taxMinor: number;
  totalMinor: number;
  couponCode: string | null;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  shippingCarrier: string;
  trackingNumber: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  provider: 'stripe' | 'oroverde_test_gateway' | 'manual_reconciliation';
  providerSessionId: string;
  transactionReference: string;
  currency: Currency;
  amountMinor: number;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  mode: 'TEST_MODE' | 'LIVE';
  processedEventIds: string[];
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RefundRecord {
  id: string;
  paymentId: string;
  orderId: string;
  amountMinor: number;
  currency: Currency;
  reason: string;
  providerRefundId: string;
  createdByEmail: string;
  createdAt: string;
}

export interface LegalPage {
  slug: 'terms' | 'privacy' | 'shipping' | 'returns' | 'cookies' | 'legal';
  title: LocalizedText;
  content: LocalizedText;
  updatedAt: string;
}

export interface SiteSettings {
  brandName: string;
  companyLegalName: string;
  email: string;
  phone: string;
  whatsapp: string;
  millAddress: LocalizedText;
  millCoordinates: { lat: number; lng: number };
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
  };
  sellerRegisteredCountry: string;
  stripeSupportedCurrencies: Currency[];
  taxComplianceNote: LocalizedText;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  language: Language;
  status: 'new' | 'replied';
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  language: Language;
  createdAt: string;
}

export interface SupportRequest {
  id: string;
  userId: string;
  orderNumber: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface EmailNotificationLog {
  id: string;
  toEmail: string;
  language: Language;
  subject: string;
  bodySummary: string;
  orderNumber?: string;
  createdAt: string;
}
