import React from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { convertMinor, formatPrice } from '../utils/currency.ts';
import { ResilientImage } from './ResilientImage.tsx';

export const CartDrawer: React.FC = () => {
  const {
    language,
    currency,
    bootstrap,
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    navigate,
    t,
  } = useApp();

  if (!cartOpen) return null;

  const products = bootstrap?.products || [];
  const rates = bootstrap?.exchangeRates || [];

  let subtotalMinor = 0;
  const resolvedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      if (!product || !variant) return null;
      const unitMinor = convertMinor(variant.basePriceMinor, variant.baseCurrency, currency, rates);
      subtotalMinor += unitMinor * item.quantity;
      return {
        ...item,
        product,
        variant,
        name: product.translations[language]?.name || product.translations.fr.name,
        unitMinor,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print" role="dialog" aria-modal="true" aria-label={t.cart.title}>
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      <div className="relative w-full max-w-md bg-[#FAF9F6] h-full shadow-2xl border-s border-[#E6E1D6] flex flex-col z-10">
        <div className="px-6 py-4 border-b border-[#E6E1D6] bg-white flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.cart.title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setCartOpen(false)}
            className="p-2 text-[#475145] hover:bg-[#EFECE4] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {resolvedItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-[#5B6358]">{t.cart.empty}</p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="px-5 py-2.5 bg-[#283D2B] text-white text-sm font-medium rounded-md cursor-pointer"
              >
                {t.cart.browseShop}
              </button>
            </div>
          ) : (
            resolvedItems.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="bg-white border border-[#E6E1D6] rounded-lg p-3.5 flex gap-3.5 items-start"
              >
                <div className="w-20 h-20 rounded-md overflow-hidden bg-[#F4F1EA] shrink-0">
                  <ResilientImage
                    src={item.product.images[0]}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#182018] leading-snug line-clamp-2">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      aria-label={t.cart.remove}
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      className="text-[#788074] hover:text-[#B91C1C] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs text-[#5B6358]">{item.variant.volumeLabel}</div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="inline-flex items-center border border-[#D5CEBF] rounded">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                        className="p-1.5 text-[#182018] hover:bg-[#EFECE4] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-mono tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(
                            item.productId,
                            item.variantId,
                            Math.min(item.variant.stockQuantity, item.quantity + 1)
                          )
                        }
                        className="p-1.5 text-[#182018] hover:bg-[#EFECE4] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#182018] font-mono tabular-nums">
                      {formatPrice(item.unitMinor * item.quantity, currency, language)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E6E1D6] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-[#475145]">{t.cart.subtotal}</span>
                <span className="block text-[11px] text-[#788074]">{t.shop.demoPrice}</span>
              </div>
              <span className="text-lg font-semibold text-[#182018] font-mono tabular-nums">
                {formatPrice(subtotalMinor, currency, language)}
              </span>
            </div>
            <p className="text-xs text-[#5B6358]">{t.cart.shippingCalc}</p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
              className="w-full py-3.5 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer min-h-[44px]"
            >
              {t.cart.checkoutBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
