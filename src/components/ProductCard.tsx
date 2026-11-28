import React from 'react';
import type { Product } from '../../shared/types.ts';
import { useApp } from '../context/AppContext.tsx';
import { convertMinor, formatPrice } from '../utils/currency.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { language, currency, destinationCountry, bootstrap, addToCart, navigate, t } = useApp();

  const translation = product.translations[language] || product.translations.fr;
  const category = bootstrap?.categories.find((c) => c.id === product.categoryId);
  const rates = bootstrap?.exchangeRates || [];

  const activeVariants = product.variants.filter((v) => v.isActive);
  const defaultVariant = activeVariants.find((v) => v.stockQuantity > 0) || activeVariants[0];

  const totalStock = activeVariants.reduce((sum, v) => sum + v.stockQuantity, 0);
  const isLowStock = totalStock > 0 && activeVariants.every((v) => v.stockQuantity <= v.lowStockThreshold);
  const shippableToDest = product.allowedCountries.includes(destinationCountry);

  const displayPriceMinor = defaultVariant
    ? convertMinor(defaultVariant.basePriceMinor, defaultVariant.baseCurrency, currency, rates)
    : 0;

  return (
    <article className="group bg-white border border-[#E6E1D6] rounded-lg overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => navigate(`/product/${product.slug}`)}
        className="block aspect-[4/3] w-full overflow-hidden bg-[#F4F1EA] cursor-pointer text-start"
      >
        <ResilientImage
          src={product.images[0]}
          alt={translation.name}
          title={translation.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Unboxed clean metadata (Zero-Pill Rule) */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6358]">
            <span>{category?.name[language]}</span>
            <span aria-hidden="true">·</span>
            <span>{defaultVariant?.volumeLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={totalStock === 0 ? 'text-[#B91C1C]' : isLowStock ? 'text-[#9A7B3E]' : 'text-[#283D2B]'}>
              {totalStock === 0 ? t.shop.outOfStock : isLowStock ? t.shop.lowStock : t.shop.inStock}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/product/${product.slug}`)}
            className="text-start block w-full cursor-pointer"
          >
            <h3 className="text-lg font-semibold text-[#182018] group-hover:text-[#283D2B] transition-colors leading-snug">
              {translation.name}
            </h3>
          </button>

          <p className="text-sm text-[#5B6358] line-clamp-2 leading-relaxed">
            {translation.shortDescription}
          </p>
        </div>

        <div className="pt-3 border-t border-[#EFECE4] flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] text-[#788074]">
              {activeVariants.length > 1 ? `${t.shop.fromPrice} · ${t.shop.demoPrice}` : t.shop.demoPrice}
            </span>
            <span className="text-base font-semibold text-[#182018] font-mono tabular-nums">
              {formatPrice(displayPriceMinor, currency, language)}
            </span>
          </div>

          {!shippableToDest ? (
            <span className="text-xs text-[#9A7B3E] text-end max-w-[16ch] leading-tight">
              {t.shop.notShippable}
            </span>
          ) : (
            <button
              type="button"
              disabled={!defaultVariant || totalStock === 0}
              onClick={() => defaultVariant && addToCart(product.id, defaultVariant.id, 1)}
              className="px-4 py-2 text-xs font-medium bg-[#283D2B] text-[#FAF9F6] rounded-md hover:bg-[#1E2F21] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              {t.shop.addToCart}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
