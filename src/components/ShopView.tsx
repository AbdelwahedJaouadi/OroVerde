import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { COUNTRIES } from '../i18n/translations.ts';
import { ProductCard } from './ProductCard.tsx';

export const ShopView: React.FC = () => {
  const { language, destinationCountry, setDestinationCountry, bootstrap, t } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = bootstrap?.categories || [];
  const products = bootstrap?.products || [];

  // Only show the Certified Organic category filter if there is at least one genuinely certified product
  const hasCertifiedOrganic = products.some((p) => p.isCertifiedOrganic);
  const visibleCategories = categories.filter(
    (c) => !c.requiresCertification || hasCertifiedOrganic
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      return true;
    });
  }, [products, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E6E1D6]">
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-semibold text-[#182018]">{t.shop.title}</h1>
          <p className="text-sm sm:text-base text-[#5B6358] max-w-2xl">{t.shop.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <label htmlFor="dest-country" className="text-xs font-medium text-[#5B6358]">
            {t.shop.destinationFilter}:
          </label>
          <select
            id="dest-country"
            value={destinationCountry}
            onChange={(e) => setDestinationCountry(e.target.value)}
            className="px-3 py-2 bg-white border border-[#D5CEBF] rounded-md text-sm text-[#182018] min-h-[40px]"
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name[language]} ({c.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-[#F4F1EA] border border-[#E6E1D6] rounded-md px-4 py-3 text-xs sm:text-sm text-[#475145]">
        {t.shop.demoCatalogBanner}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Product Categories">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
            selectedCategory === 'all'
              ? 'bg-[#283D2B] text-white'
              : 'bg-[#EFECE4] text-[#475145] hover:bg-[#E6E1D6]'
          }`}
        >
          {t.shop.allCategories}
        </button>
        {visibleCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              selectedCategory === cat.id
                ? 'bg-[#283D2B] text-white'
                : 'bg-[#EFECE4] text-[#475145] hover:bg-[#E6E1D6]'
            }`}
          >
            {cat.name[language]}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E6E1D6] rounded-lg p-12 text-center text-sm text-[#5B6358]">
          {t.shop.noProducts}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
