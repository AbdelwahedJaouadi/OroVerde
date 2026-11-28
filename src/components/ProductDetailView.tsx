import React, { useEffect, useState } from 'react';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { COUNTRIES } from '../i18n/translations.ts';
import { convertMinor, formatPrice } from '../utils/currency.ts';
import { ProductCard } from './ProductCard.tsx';
import { ResilientImage } from './ResilientImage.tsx';

interface ProductDetailViewProps {
  slug: string;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ slug }) => {
  const { language, currency, destinationCountry, setDestinationCountry, bootstrap, addToCart, navigate, t } =
    useApp();

  const products = bootstrap?.products || [];
  const product = products.find((p) => p.slug === slug);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    if (product) {
      const active = product.variants.filter((v) => v.isActive);
      const firstAvail = active.find((v) => v.stockQuantity > 0) || active[0];
      setSelectedVariantId(firstAvail?.id || '');
    }
  }, [slug, product]);

  // Inject Product JSON-LD structured data
  useEffect(() => {
    if (!product || !bootstrap) return;
    const translation = product.translations[language] || product.translations.fr;
    const variant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
    const priceMinor = variant
      ? convertMinor(variant.basePriceMinor, variant.baseCurrency, currency, bootstrap.exchangeRates)
      : 0;
    const factor = currency === 'TND' ? 1000 : 100;

    const ld = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: translation.name,
      description: translation.fullDescription,
      sku: variant?.sku,
      brand: { '@type': 'Brand', name: 'Oro Verde' },
      offers: {
        '@type': 'Offer',
        priceCurrency: currency,
        price: (priceMinor / factor).toFixed(currency === 'TND' ? 3 : 2),
        availability:
          variant && variant.stockQuantity > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'oroverde-product-ld';
    script.text = JSON.stringify(ld);
    document.head.appendChild(script);
    return () => {
      document.getElementById('oroverde-product-ld')?.remove();
    };
  }, [product, selectedVariantId, currency, language, bootstrap]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-base text-[#5B6358]">{t.shop.noProducts}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-5 py-2.5 bg-[#283D2B] text-white text-sm font-medium rounded-md cursor-pointer"
        >
          {t.product.backToShop}
        </button>
      </div>
    );
  }

  const translation = product.translations[language] || product.translations.fr;
  const category = bootstrap?.categories.find((c) => c.id === product.categoryId);
  const rates = bootstrap?.exchangeRates || [];
  const activeVariants = product.variants.filter((v) => v.isActive);
  const currentVariant = activeVariants.find((v) => v.id === selectedVariantId) || activeVariants[0];

  const unitPriceMinor = currentVariant
    ? convertMinor(currentVariant.basePriceMinor, currentVariant.baseCurrency, currency, rates)
    : 0;

  const shippable = product.allowedCountries.includes(destinationCountry);
  const inStock = currentVariant ? currentVariant.stockQuantity > 0 : false;
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-16">
      <button
        type="button"
        onClick={() => navigate('/shop')}
        className="inline-flex items-center gap-2 text-sm text-[#475145] hover:text-[#182018] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        <span>{t.product.backToShop}</span>
      </button>

      {/* Main Split: Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
          <div className="aspect-[4/3] bg-white border border-[#E6E1D6] rounded-lg overflow-hidden">
            <ResilientImage
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={translation.name}
              title={translation.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-[4/3] rounded-md overflow-hidden border cursor-pointer ${
                    selectedImageIdx === idx ? 'border-[#283D2B] ring-1 ring-[#283D2B]' : 'border-[#E6E1D6]'
                  }`}
                >
                  <ResilientImage src={img} alt={`${translation.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="text-xs text-[#5B6358] flex flex-wrap items-center gap-2">
              <span>{category?.name[language]}</span>
              <span aria-hidden="true">·</span>
              <span>{product.cultivar}</span>
              <span aria-hidden="true">·</span>
              <span>{product.harvestSeason}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#182018]">
              {translation.name}
            </h1>
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-semibold text-[#182018] font-mono tabular-nums">
                {formatPrice(unitPriceMinor, currency, language)}
              </span>
              <span className="text-xs text-[#788074]">{t.shop.demoPrice}</span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#475145] leading-relaxed">
            {translation.fullDescription}
          </p>

          {/* Bottle Sizes */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#182018]">{t.product.selectSize}</div>
            <div className="flex flex-wrap gap-2.5">
              {activeVariants.map((variant) => {
                const vPrice = convertMinor(variant.basePriceMinor, variant.baseCurrency, currency, rates);
                const selected = currentVariant?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(variant.id);
                      setQuantity(1);
                    }}
                    className={`px-4 py-2.5 rounded-md border text-start transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#283D2B] bg-[#283D2B] text-white'
                        : 'border-[#D5CEBF] bg-[#FAF9F6] text-[#182018] hover:border-[#283D2B]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{variant.volumeLabel}</div>
                    <div className="text-xs font-mono tabular-nums opacity-90">
                      {formatPrice(vPrice, currency, language)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Availability */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#EFECE4]">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#182018]">{t.product.quantity}:</span>
              <div className="inline-flex items-center border border-[#D5CEBF] rounded-md">
                <button
                  type="button"
                  aria-label="Decrease"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#182018] hover:bg-[#EFECE4] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-mono tabular-nums">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase"
                  onClick={() =>
                    setQuantity((q) => Math.min(currentVariant?.stockQuantity || 1, q + 1))
                  }
                  className="p-2.5 text-[#182018] hover:bg-[#EFECE4] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-xs font-medium">
              <span className="text-[#5B6358]">{t.product.availability}: </span>
              <span className={inStock ? 'text-[#283D2B]' : 'text-[#B91C1C]'}>
                {inStock
                  ? `${t.shop.inStock} (${currentVariant?.stockQuantity})`
                  : t.shop.outOfStock}
              </span>
            </div>
          </div>

          {/* Destination Shipping Verification */}
          <div className="bg-[#FAF9F6] border border-[#E6E1D6] rounded-md p-4 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#182018]">{t.product.shippingNotice}</span>
              <select
                value={destinationCountry}
                onChange={(e) => setDestinationCountry(e.target.value)}
                className="text-xs bg-white border border-[#D5CEBF] rounded px-2 py-1"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name[language]} ({c.code})
                  </option>
                ))}
              </select>
            </div>
            <p className={`text-xs ${shippable ? 'text-[#283D2B]' : 'text-[#9A7B3E]'}`}>
              {shippable ? `✓ ${t.shop.inStock}` : t.shop.notShippable}
            </p>
          </div>

          <button
            type="button"
            disabled={!inStock || !shippable || !currentVariant}
            onClick={() => currentVariant && addToCart(product.id, currentVariant.id, quantity)}
            className="w-full py-3.5 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[44px]"
          >
            {t.shop.addToCart}
          </button>

          {/* Technical & Provenance Details */}
          <dl className="pt-4 border-t border-[#E6E1D6] space-y-3 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-[#5B6358]">{t.product.origin}</dt>
              <dd className="col-span-2 text-[#182018] font-medium">{product.originRegion[language]}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-[#5B6358]">{t.product.extraction}</dt>
              <dd className="col-span-2 text-[#182018]">{product.extractionMethod[language]}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-[#5B6358]">{t.product.harvest}</dt>
              <dd className="col-span-2 text-[#182018] font-mono tabular-nums">{product.harvestSeason}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-[#5B6358]">{t.product.tastingNotes}</dt>
              <dd className="col-span-2 text-[#182018]">{translation.tastingNotes}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-[#5B6358]">{t.product.technicalInfo}</dt>
              <dd className="col-span-2 text-[#475145]">{translation.technicalNotes}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-[#5B6358]">{t.product.organicNotice}</dt>
              <dd className="col-span-2 text-[#475145]">
                {product.isCertifiedOrganic
                  ? product.organicCertReference
                  : product.acidityNote}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pt-8 border-t border-[#E6E1D6] space-y-6">
          <h2 className="font-display text-3xl font-semibold text-[#182018]">
            {t.product.relatedTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
