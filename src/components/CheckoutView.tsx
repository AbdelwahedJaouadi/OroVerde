import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck, Smartphone } from 'lucide-react';
import type { Currency, OrderItem, ShippingMethod, ShippingZone } from '../../shared/types.ts';
import { useApp } from '../context/AppContext.tsx';
import { COUNTRIES } from '../i18n/translations.ts';
import { formatPrice } from '../utils/currency.ts';

interface QuoteResponse {
  valid: boolean;
  error?: string;
  currency: Currency;
  payableCurrency: Currency;
  currencyNotice?: string;
  zone: ShippingZone | null;
  availableMethods: ShippingMethod[];
  selectedMethod: ShippingMethod | null;
  items: OrderItem[];
  subtotalMinor: number;
  discountMinor: number;
  shippingMinor: number;
  taxMinor: number;
  totalMinor: number;
  payableTotalMinor: number;
  freeShippingRemainingMinor: number | null;
  couponCode: string | null;
}

export const CheckoutView: React.FC = () => {
  const {
    language,
    currency,
    destinationCountry,
    setDestinationCountry,
    cart,
    clearCart,
    authToken,
    authUser,
    navigate,
    t,
  } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState(authUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [countryCode, setCountryCode] = useState(destinationCountry || 'FR');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [billingDifferent, setBillingDifferent] = useState(false);
  const [billingAddress, setBillingAddress] = useState('');
  const [createAccount, setCreateAccount] = useState(false);
  const [accountPassword, setAccountPassword] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'google_pay'>('card');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumberPreview, setCardNumberPreview] = useState('');
  const [cardExpiryPreview, setCardExpiryPreview] = useState('');
  const [cardCvcPreview, setCardCvcPreview] = useState('');

  const [shippingMethodId, setShippingMethodId] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [previewConfirmed, setPreviewConfirmed] = useState<{
    reference: string;
    methodLabel: string;
    totalMinor: number;
    currency: Currency;
    items: OrderItem[];
  } | null>(null);

  // Pre-fill signed-in user profile & default saved address
  useEffect(() => {
    if (!authToken) return;
    fetch('/api/account/me', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.profile?.fullName && !customerName) setCustomerName(data.profile.fullName);
        if (data.profile?.phone && !customerPhone) setCustomerPhone(data.profile.phone);
        if (data.user?.email && !customerEmail) setCustomerEmail(data.user.email);
        const defAddr = data.addresses?.[0];
        if (defAddr && !addressLine) {
          setCountryCode(defAddr.countryCode);
          setCity(defAddr.city);
          setPostalCode(defAddr.postalCode);
          setAddressLine(defAddr.addressLine);
        }
      })
      .catch(() => {});
  }, [authToken]);

  useEffect(() => {
    setDestinationCountry(countryCode);
  }, [countryCode, setDestinationCountry]);

  useEffect(() => {
    if (cart.length === 0) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    setQuoteLoading(true);
    fetch('/api/checkout/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart,
        countryCode,
        currency,
        language,
        shippingMethodId,
        couponCode: appliedCoupon,
      }),
    })
      .then((r) => r.json())
      .then((data: QuoteResponse) => {
        if (cancelled) return;
        setQuote(data);
        if (data.selectedMethod && data.selectedMethod.id !== shippingMethodId) {
          setShippingMethodId(data.selectedMethod.id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setQuoteLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cart, countryCode, currency, language, shippingMethodId, appliedCoupon]);

  if (previewConfirmed) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#283D2B] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h1 className="font-display text-3xl font-semibold text-[#182018]">
                {t.checkout.visualConfirmedTitle}
              </h1>
              <p className="text-sm text-[#5B6358] leading-relaxed">
                {t.checkout.visualConfirmedBody}
              </p>
            </div>
          </div>

          <div className="bg-[#F4F1EA] border border-[#E6E1D6] rounded-md p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-[#5B6358] block">{t.checkout.demoRefLabel}</span>
              <span className="font-mono font-semibold text-[#182018] tabular-nums">
                {previewConfirmed.reference}
              </span>
            </div>
            <div>
              <span className="text-[#5B6358] block">{t.checkout.paymentMethodTitle}</span>
              <span className="font-semibold text-[#182018]">{previewConfirmed.methodLabel}</span>
            </div>
            <div>
              <span className="text-[#5B6358] block">{t.checkout.total}</span>
              <span className="font-mono font-semibold text-[#182018] tabular-nums">
                {formatPrice(previewConfirmed.totalMinor, previewConfirmed.currency, language)}
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#EFECE4] text-sm">
            {previewConfirmed.items.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-[#182018]">{item.productName}</div>
                  <div className="text-xs text-[#5B6358]">
                    {item.variantLabel} × {item.quantity}
                  </div>
                </div>
                <div className="font-mono tabular-nums text-[#182018]">
                  {formatPrice(item.lineTotalMinor, previewConfirmed.currency, language)}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-medium rounded-md cursor-pointer"
            >
              {t.checkout.backToHome}
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-5 py-2.5 border border-[#D5CEBF] hover:border-[#283D2B] text-[#182018] text-sm font-medium rounded-md cursor-pointer"
            >
              {t.cart.browseShop}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-base text-[#5B6358]">{t.cart.empty}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-5 py-2.5 bg-[#283D2B] text-white text-sm font-medium rounded-md cursor-pointer"
        >
          {t.cart.browseShop}
        </button>
      </div>
    );
  }

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (createAccount && accountPassword.length < 8) {
      setSubmitError(t.checkout.password);
      return;
    }

    const methodLabel =
      paymentMethod === 'card'
        ? t.checkout.cardMethod
        : paymentMethod === 'apple_pay'
        ? t.checkout.applePayMethod
        : t.checkout.googlePayMethod;

    setPreviewConfirmed({
      reference: `OV-DEMO-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`,
      methodLabel,
      totalMinor: quote?.totalMinor || 0,
      currency: quote?.currency || currency,
      items: quote?.items || [],
    });
    clearCart();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-4xl font-semibold text-[#182018]">{t.checkout.title}</h1>
        <div className="text-xs sm:text-sm text-[#475145] bg-[#F4F1EA] border border-[#E6E1D6] rounded-md px-4 py-3 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#283D2B] shrink-0 mt-0.5" />
          <span>{t.checkout.visualPreviewBanner}</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Contact Info */}
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.checkout.contactSection}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-[#475145]">{t.checkout.fullName} *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.checkout.email} *</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.checkout.phone} *</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
            </div>

            {!authUser && (
              <div className="pt-2 space-y-3 border-t border-[#EFECE4]">
                <label className="flex items-center gap-2.5 text-sm text-[#182018] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createAccount}
                    onChange={(e) => setCreateAccount(e.target.checked)}
                    className="rounded border-[#D5CEBF]"
                  />
                  <span>{t.checkout.createAccount}</span>
                </label>
                {createAccount && (
                  <input
                    type="password"
                    minLength={8}
                    required
                    placeholder={t.checkout.password}
                    value={accountPassword}
                    onChange={(e) => setAccountPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                )}
              </div>
            )}
          </div>

          {/* Delivery Address */}
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.checkout.shippingSection}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-[#475145]">{t.checkout.country} *</label>
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name[language]} ({c.code})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.checkout.city} *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.checkout.postalCode} *</label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-[#475145]">{t.checkout.address} *</label>
                <input
                  type="text"
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
            </div>

            <div className="pt-2 space-y-3 border-t border-[#EFECE4]">
              <label className="flex items-center gap-2.5 text-sm text-[#182018] cursor-pointer">
                <input
                  type="checkbox"
                  checked={billingDifferent}
                  onChange={(e) => setBillingDifferent(e.target.checked)}
                />
                <span>{t.checkout.billingDifferent}</span>
              </label>
              {billingDifferent && (
                <input
                  type="text"
                  required
                  placeholder={t.checkout.billingAddress}
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              )}
            </div>

            {/* Shipping Methods */}
            {quote?.availableMethods && quote.availableMethods.length > 0 && (
              <div className="pt-4 border-t border-[#EFECE4] space-y-2.5">
                <div className="text-xs font-semibold text-[#182018]">{t.checkout.shippingMethod}</div>
                {quote.availableMethods.map((m) => (
                  <label
                    key={m.id}
                    className={`flex items-start justify-between gap-3 p-3.5 border rounded-md cursor-pointer ${
                      shippingMethodId === m.id ? 'border-[#283D2B] bg-[#FAF9F6]' : 'border-[#E6E1D6]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={shippingMethodId === m.id}
                        onChange={() => setShippingMethodId(m.id)}
                        className="mt-1"
                      />
                      <div>
                        <div className="text-sm font-semibold text-[#182018]">{m.name[language]}</div>
                        <div className="text-xs text-[#5B6358]">
                          {m.carrierName} · {m.estimatedDaysLabel[language]}
                        </div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {quote?.zone && (
              <div className="p-3.5 bg-[#FAF9F6] border border-[#E6E1D6] rounded-md text-xs text-[#475145] leading-relaxed">
                {quote.zone.customsNotice[language]}
              </div>
            )}
          </div>

          {/* Visual Payment Method Section (Phase 1 Mockup Only) */}
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.checkout.paymentMethodTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex items-center gap-2.5 p-3.5 border rounded-md text-start text-xs font-medium cursor-pointer transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-[#283D2B] bg-[#FAF9F6] text-[#182018]'
                    : 'border-[#E6E1D6] text-[#5B6358] hover:border-[#283D2B]'
                }`}
              >
                <CreditCard className="w-4 h-4 shrink-0 text-[#283D2B]" />
                <span>{t.checkout.cardMethod}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('apple_pay')}
                className={`flex items-center gap-2.5 p-3.5 border rounded-md text-start text-xs font-medium cursor-pointer transition-colors ${
                  paymentMethod === 'apple_pay'
                    ? 'border-[#283D2B] bg-[#FAF9F6] text-[#182018]'
                    : 'border-[#E6E1D6] text-[#5B6358] hover:border-[#283D2B]'
                }`}
              >
                <Smartphone className="w-4 h-4 shrink-0 text-[#283D2B]" />
                <span>{t.checkout.applePayMethod}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('google_pay')}
                className={`flex items-center gap-2.5 p-3.5 border rounded-md text-start text-xs font-medium cursor-pointer transition-colors ${
                  paymentMethod === 'google_pay'
                    ? 'border-[#283D2B] bg-[#FAF9F6] text-[#182018]'
                    : 'border-[#E6E1D6] text-[#5B6358] hover:border-[#283D2B]'
                }`}
              >
                <Smartphone className="w-4 h-4 shrink-0 text-[#283D2B]" />
                <span>{t.checkout.googlePayMethod}</span>
              </button>
            </div>

            {paymentMethod === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFECE4]">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-medium text-[#475145]">
                    {t.checkout.cardHolderLabel}
                  </label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder={customerName || 'Amira Ben Salem'}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-medium text-[#475145]">
                    {t.checkout.cardNumberLabel}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumberPreview}
                    onChange={(e) => setCardNumberPreview(e.target.value)}
                    placeholder="•••• •••• •••• 4242"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm font-mono tabular-nums bg-[#FAF9F6]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">
                    {t.checkout.cardExpiryLabel}
                  </label>
                  <input
                    type="text"
                    value={cardExpiryPreview}
                    onChange={(e) => setCardExpiryPreview(e.target.value)}
                    placeholder="MM / YY"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm font-mono tabular-nums bg-[#FAF9F6]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">
                    {t.checkout.cardCvcLabel}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardCvcPreview}
                    onChange={(e) => setCardCvcPreview(e.target.value)}
                    placeholder="•••"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm font-mono tabular-nums bg-[#FAF9F6]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Verified Summary */}
        <div className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-5 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.checkout.summary}</h2>

          {quote && !quote.valid && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-md text-xs text-red-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{quote.error}</span>
            </div>
          )}

          {quote?.items && (
            <div className="divide-y divide-[#EFECE4]">
              {quote.items.map((item) => (
                <div key={item.id} className="py-3 flex items-start justify-between gap-3 text-sm">
                  <div>
                    <div className="font-medium text-[#182018]">{item.productName}</div>
                    <div className="text-xs text-[#5B6358]">
                      {item.variantLabel} × {item.quantity}
                    </div>
                  </div>
                  <div className="font-mono tabular-nums font-medium text-[#182018]">
                    {formatPrice(item.lineTotalMinor, quote.currency, language)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Coupon Input */}
          <div className="flex gap-2 pt-2 border-t border-[#EFECE4]">
            <input
              type="text"
              placeholder={`${t.checkout.couponCode} (HARVEST10)`}
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              className="flex-1 px-3 py-2 border border-[#D5CEBF] rounded-md text-xs bg-[#FAF9F6] uppercase"
            />
            <button
              type="button"
              onClick={() => setAppliedCoupon(couponInput.trim().toUpperCase())}
              className="px-4 py-2 bg-[#EFECE4] hover:bg-[#E6E1D6] text-xs font-semibold text-[#182018] rounded-md cursor-pointer"
            >
              {t.checkout.applyCoupon}
            </button>
          </div>

          {quote && quote.valid && (
            <div className="space-y-2.5 pt-2 border-t border-[#E6E1D6] text-sm">
              <div className="flex justify-between">
                <span className="text-[#5B6358]">{t.checkout.subtotal}</span>
                <span className="font-mono tabular-nums">
                  {formatPrice(quote.subtotalMinor, quote.currency, language)}
                </span>
              </div>
              {quote.discountMinor > 0 && (
                <div className="flex justify-between text-[#283D2B]">
                  <span>
                    {t.checkout.discount} ({quote.couponCode})
                  </span>
                  <span className="font-mono tabular-nums">
                    -{formatPrice(quote.discountMinor, quote.currency, language)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5B6358]">{t.checkout.shipping}</span>
                <span className="font-mono tabular-nums">
                  {quote.shippingMinor === 0
                    ? t.checkout.freeShipping
                    : formatPrice(quote.shippingMinor, quote.currency, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6358]">
                  {t.checkout.tax} ({quote.zone?.taxLabel})
                </span>
                <span className="font-mono tabular-nums">
                  {formatPrice(quote.taxMinor, quote.currency, language)}
                </span>
              </div>

              {quote.freeShippingRemainingMinor !== null && quote.freeShippingRemainingMinor > 0 && (
                <p className="text-xs text-[#9A7B3E]">
                  {t.checkout.freeThresholdMsg.replace(
                    '{amount}',
                    formatPrice(quote.freeShippingRemainingMinor, quote.currency, language)
                  )}
                </p>
              )}

              <div className="pt-3 border-t border-[#E6E1D6] flex justify-between items-baseline">
                <span className="text-base font-semibold text-[#182018]">{t.checkout.total}</span>
                <span className="text-xl font-semibold text-[#182018] font-mono tabular-nums">
                  {formatPrice(quote.totalMinor, quote.currency, language)}
                </span>
              </div>

              {quote.payableCurrency !== quote.currency && (
                <div className="p-3 bg-[#FAF9F6] border border-[#9A7B3E]/40 rounded-md space-y-1 text-xs">
                  <div className="flex justify-between font-semibold text-[#182018]">
                    <span>{t.checkout.payableNow}</span>
                    <span className="font-mono tabular-nums">
                      {formatPrice(quote.payableTotalMinor, quote.payableCurrency, language)}
                    </span>
                  </div>
                  <p className="text-[#5B6358] leading-relaxed">{quote.currencyNotice}</p>
                </div>
              )}
            </div>
          )}

          {submitError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-900">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={quoteLoading || !quote?.valid}
            className="w-full py-3.5 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md transition-colors disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.checkout.previewOrderBtn}</span>
          </button>

          <div className="text-[11px] text-[#788074] text-center">
            {t.shop.demoPrice} · Visa · Mastercard · Amex · Apple Pay · Google Pay
          </div>
        </div>
      </form>
    </div>
  );
};
