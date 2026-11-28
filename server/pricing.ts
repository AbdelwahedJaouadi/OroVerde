import type { Currency, Language, OrderItem, ShippingMethod, ShippingZone } from '../shared/types.ts';
import { convertMinorAmount } from './currency.ts';
import type { DatabaseSchema } from './db.ts';

export interface CartInputItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface ServerQuoteResult {
  valid: boolean;
  error?: string;
  unavailableItems?: { productId: string; productName: string; reason: string }[];
  currency: Currency;
  payableCurrency: Currency;
  currencyNotice?: string;
  zone: ShippingZone | null;
  availableMethods: ShippingMethod[];
  selectedMethod: ShippingMethod | null;
  items: OrderItem[];
  totalWeightGrams: number;
  subtotalMinor: number;
  discountMinor: number;
  shippingMinor: number;
  taxMinor: number;
  totalMinor: number;
  payableTotalMinor: number;
  freeShippingRemainingMinor: number | null;
  couponCode: string | null;
}

export function calculateServerQuote(
  db: DatabaseSchema,
  params: {
    items: CartInputItem[];
    countryCode: string;
    currency: Currency;
    language: Language;
    shippingMethodId?: string;
    couponCode?: string;
  }
): ServerQuoteResult {
  const { items, countryCode, currency, language, shippingMethodId, couponCode } = params;
  const upperCountry = (countryCode || '').toUpperCase();

  const zone =
    db.shippingZones.find((z) => z.isEnabled && z.countries.includes(upperCountry)) || null;

  if (!zone) {
    return {
      valid: false,
      error: `Shipping is currently not available or disabled for destination "${upperCountry}".`,
      currency,
      payableCurrency: currency,
      zone: null,
      availableMethods: [],
      selectedMethod: null,
      items: [],
      totalWeightGrams: 0,
      subtotalMinor: 0,
      discountMinor: 0,
      shippingMinor: 0,
      taxMinor: 0,
      totalMinor: 0,
      payableTotalMinor: 0,
      freeShippingRemainingMinor: null,
      couponCode: null,
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return {
      valid: false,
      error: 'Your cart is empty.',
      currency,
      payableCurrency: currency,
      zone,
      availableMethods: zone.methods.filter((m) => m.isActive),
      selectedMethod: null,
      items: [],
      totalWeightGrams: 0,
      subtotalMinor: 0,
      discountMinor: 0,
      shippingMinor: 0,
      taxMinor: 0,
      totalMinor: 0,
      payableTotalMinor: 0,
      freeShippingRemainingMinor: null,
      couponCode: null,
    };
  }

  const orderItems: OrderItem[] = [];
  const unavailableItems: { productId: string; productName: string; reason: string }[] = [];
  let totalWeightGrams = 0;
  let totalQuantity = 0;
  let subtotalMinor = 0;
  let subtotalEurMinor = 0;

  for (const input of items) {
    const qty = Math.floor(Number(input.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 100) {
      return {
        valid: false,
        error: 'Invalid item quantity.',
        currency,
        payableCurrency: currency,
        zone,
        availableMethods: zone.methods.filter((m) => m.isActive),
        selectedMethod: null,
        items: [],
        totalWeightGrams: 0,
        subtotalMinor: 0,
        discountMinor: 0,
        shippingMinor: 0,
        taxMinor: 0,
        totalMinor: 0,
        payableTotalMinor: 0,
        freeShippingRemainingMinor: null,
        couponCode: null,
      };
    }

    const product = db.products.find((p) => p.id === input.productId && p.isActive);
    if (!product) {
      unavailableItems.push({
        productId: input.productId,
        productName: input.productId,
        reason: 'Product unavailable',
      });
      continue;
    }

    const localizedName = product.translations[language]?.name || product.translations.fr.name;

    if (!product.allowedCountries.includes(upperCountry)) {
      unavailableItems.push({
        productId: product.id,
        productName: localizedName,
        reason: `Not shippable to ${upperCountry}`,
      });
      continue;
    }

    const variant = product.variants.find((v) => v.id === input.variantId && v.isActive);
    if (!variant) {
      unavailableItems.push({
        productId: product.id,
        productName: localizedName,
        reason: 'Selected bottle size unavailable',
      });
      continue;
    }

    if (variant.stockQuantity < qty) {
      unavailableItems.push({
        productId: product.id,
        productName: `${localizedName} (${variant.volumeLabel})`,
        reason: `Insufficient stock (${variant.stockQuantity} left)`,
      });
      continue;
    }

    const unitPriceMinor = convertMinorAmount(
      variant.basePriceMinor,
      variant.baseCurrency,
      currency,
      db.exchangeRates
    );
    const unitEurMinor = convertMinorAmount(
      variant.basePriceMinor,
      variant.baseCurrency,
      'EUR',
      db.exchangeRates
    );

    const lineTotalMinor = unitPriceMinor * qty;
    subtotalMinor += lineTotalMinor;
    subtotalEurMinor += unitEurMinor * qty;
    totalWeightGrams += variant.weightGrams * qty;
    totalQuantity += qty;

    orderItems.push({
      id: `oi-${product.id}-${variant.id}`,
      productId: product.id,
      variantId: variant.id,
      sku: variant.sku,
      productName: localizedName,
      variantLabel: variant.volumeLabel,
      quantity: qty,
      unitPriceMinor,
      lineTotalMinor,
    });
  }

  if (unavailableItems.length > 0) {
    return {
      valid: false,
      error: unavailableItems.map((u) => `${u.productName}: ${u.reason}`).join('; '),
      unavailableItems,
      currency,
      payableCurrency: currency,
      zone,
      availableMethods: zone.methods.filter((m) => m.isActive),
      selectedMethod: null,
      items: orderItems,
      totalWeightGrams,
      subtotalMinor,
      discountMinor: 0,
      shippingMinor: 0,
      taxMinor: 0,
      totalMinor: 0,
      payableTotalMinor: 0,
      freeShippingRemainingMinor: null,
      couponCode: null,
    };
  }

  // Coupon discount
  let appliedCoupon: string | null = null;
  let discountMinor = 0;
  if (couponCode && couponCode.trim()) {
    const normalized = couponCode.trim().toUpperCase();
    const coupon = db.coupons.find((c) => c.code === normalized && c.isActive);
    if (coupon && (!coupon.expiresAt || new Date(coupon.expiresAt).getTime() > Date.now())) {
      if (subtotalEurMinor >= coupon.minSubtotalEurMinor) {
        appliedCoupon = coupon.code;
        if (coupon.discountType === 'percentage') {
          discountMinor = Math.round((subtotalMinor * coupon.discountValue) / 100);
        } else {
          discountMinor = convertMinorAmount(
            coupon.discountValue,
            'EUR',
            currency,
            db.exchangeRates
          );
        }
        discountMinor = Math.min(discountMinor, subtotalMinor);
      }
    }
  }

  const activeMethods = zone.methods.filter((m) => m.isActive);
  const selectedMethod =
    activeMethods.find((m) => m.id === shippingMethodId) || activeMethods[0] || null;

  if (!selectedMethod) {
    return {
      valid: false,
      error: 'No active shipping method configured for this destination.',
      currency,
      payableCurrency: currency,
      zone,
      availableMethods: [],
      selectedMethod: null,
      items: orderItems,
      totalWeightGrams,
      subtotalMinor,
      discountMinor,
      shippingMinor: 0,
      taxMinor: 0,
      totalMinor: 0,
      payableTotalMinor: 0,
      freeShippingRemainingMinor: null,
      couponCode: appliedCoupon,
    };
  }

  const totalKg = totalWeightGrams / 1000;
  const shippingEurMinor =
    selectedMethod.baseRateEurMinor +
    Math.round(selectedMethod.perKgRateEurMinor * totalKg) +
    selectedMethod.perItemRateEurMinor * totalQuantity;

  let shippingMinor = convertMinorAmount(shippingEurMinor, 'EUR', currency, db.exchangeRates);
  let freeShippingRemainingMinor: number | null = null;

  if (zone.freeShippingThresholdEurMinor !== null) {
    const thresholdMinor = convertMinorAmount(
      zone.freeShippingThresholdEurMinor,
      'EUR',
      currency,
      db.exchangeRates
    );
    const discountedSubtotal = subtotalMinor - discountMinor;
    if (discountedSubtotal >= thresholdMinor) {
      shippingMinor = 0;
      freeShippingRemainingMinor = 0;
    } else {
      freeShippingRemainingMinor = thresholdMinor - discountedSubtotal;
    }
  }

  const taxableBase = Math.max(0, subtotalMinor - discountMinor);
  const taxMinor = Math.round((taxableBase * zone.taxRateBps) / 10000);
  const totalMinor = taxableBase + shippingMinor + taxMinor;

  // Payment gateway currency eligibility check
  const stripeSupported = db.siteSettings.stripeSupportedCurrencies.includes(currency);
  let payableCurrency: Currency = currency;
  let payableTotalMinor = totalMinor;
  let currencyNotice: string | undefined;

  if (!stripeSupported) {
    // TND is not supported by international Stripe accounts; show explicit settlement currency
    payableCurrency = 'EUR';
    payableTotalMinor = convertMinorAmount(totalMinor, currency, 'EUR', db.exchangeRates);
    currencyNotice =
      language === 'ar'
        ? `الدينار التونسي (${currency}) غير مدعوم عبر بوابة الدفع الدولية. سيتم احتساب السداد بعملة اليورو (${payableCurrency}) أو عبر بوابة اختبار محلية.`
        : language === 'en'
          ? `${currency} is not supported for international card settlement on Stripe. Final settlement is shown in ${payableCurrency} prior to payment.`
          : `La devise ${currency} n’est pas prise en charge pour le règlement international par carte Stripe. Le montant payable équivalent est affiché en ${payableCurrency} avant paiement.`;
  }

  return {
    valid: true,
    currency,
    payableCurrency,
    currencyNotice,
    zone,
    availableMethods: activeMethods,
    selectedMethod,
    items: orderItems,
    totalWeightGrams,
    subtotalMinor,
    discountMinor,
    shippingMinor,
    taxMinor,
    totalMinor,
    payableTotalMinor,
    freeShippingRemainingMinor,
    couponCode: appliedCoupon,
  };
}
