import React, { useState } from 'react';
import { ArrowRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { HOME_HERO_IMAGE, OLIVE_OIL_GALLERY } from '../data/sectionGalleries.ts';
import { ProductCard } from './ProductCard.tsx';
import { ResilientImage } from './ResilientImage.tsx';
import { SectionGallery } from './SectionGallery.tsx';

export const HomeView: React.FC = () => {
  const { language, bootstrap, navigate, t } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [newsletterError, setNewsletterError] = useState('');

  const products = bootstrap?.products || [];
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 3);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 3);
  const zones = bootstrap?.shippingZones || [];
  const settings = bootstrap?.siteSettings;

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus('submitting');
    setNewsletterError('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, language }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setNewsletterError(data.error || 'Error');
        setNewsletterStatus('error');
        return;
      }
      setNewsletterStatus('done');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
      setNewsletterError('Network error');
    }
  };

  return (
    <div>
      {/* Full-screen Accueil hero: show the complete original image without cropping. */}
      <section className="relative isolate flex min-h-[100svh] w-full items-center overflow-hidden bg-[#182018] text-[#FAF9F6]">
        <div className="absolute inset-0">
          <ResilientImage
            src={HOME_HERO_IMAGE.src}
            alt={HOME_HERO_IMAGE.alt[language]}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111912]/75 via-[#111912]/25 to-[#111912]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111912]/55 via-transparent to-[#111912]/15" />
        </div>

        <div className="pointer-events-none absolute right-5 top-1/2 z-[5] hidden w-[clamp(260px,38vw,580px)] -translate-y-1/2 flex-col items-center gap-3 md:flex">
          <img
            src="/images/logo2.PNG"
            alt="Oro Verde"
            className="h-auto max-h-[62vh] w-full object-contain drop-shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          />
          <p className="w-full text-center font-display text-3xl font-semibold leading-tight tracking-wide text-[#E3C987] drop-shadow-[0_3px_8px_rgba(0,0,0,0.8)] lg:text-4xl xl:text-5xl" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            {language === 'ar' ? 'كنوز أصيلة من تونس' : language === 'fr' ? 'Trésors authentiques de Tunisie' : 'Authentic Treasures from Tunisia'}
          </p>
        </div>

        <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center px-5 py-24 sm:px-10 lg:px-16">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#E3C987] sm:text-sm">
              {t.hero.kicker}
            </p>
            <h1
              className="font-display font-semibold leading-[1.08] tracking-tight text-white"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)', textWrap: 'balance' }}
            >
              {t.hero.headline}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#EAE5DA] sm:text-lg">
              {t.hero.subheadline}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#9A7B3E] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#856832]"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/production')}
                className="min-h-[44px] cursor-pointer rounded-md border border-white/30 px-5 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:border-white/70"
              >
                {t.hero.ctaSecondary}
              </button>
            </div>
          </div>
        </div>

      </section>

      {/* 3-Column Mill Provenance Strip */}
      <section className="bg-white border-b border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x md:rtl:divide-x-reverse divide-[#E6E1D6]">
          <div className="md:pe-6">
            <h2 className="text-sm font-semibold text-[#182018]">{t.hero.pillar1Title}</h2>
            <p className="mt-1 text-sm text-[#5B6358] leading-relaxed">{t.hero.pillar1Body}</p>
          </div>
          <div className="md:px-6">
            <h2 className="text-sm font-semibold text-[#182018]">{t.hero.pillar2Title}</h2>
            <p className="mt-1 text-sm text-[#5B6358] leading-relaxed">{t.hero.pillar2Body}</p>
          </div>
          <div className="md:ps-6">
            <h2 className="text-sm font-semibold text-[#182018]">{t.hero.pillar3Title}</h2>
            <p className="mt-1 text-sm text-[#5B6358] leading-relaxed">{t.hero.pillar3Body}</p>
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#182018]">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5B6358] max-w-2xl">
              {t.home.featuredSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="text-sm font-medium text-[#283D2B] hover:text-[#182018] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            {t.home.viewAll}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Huile d’olive Presentation & Craftsmanship (Split Editorial Section) */}
      <section className="bg-[#F4F1EA] border-y border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5">
            <SectionGallery items={OLIVE_OIL_GALLERY} variant="fill" />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#182018]">
                {t.home.whyTitle}
              </h2>
              <p className="text-base text-[#5B6358]">{t.home.whySubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {t.home.whyPoints.map((pt, idx) => (
                <div key={idx} className="bg-white border border-[#E6E1D6] rounded-lg p-5 space-y-2">
                  <h3 className="text-sm font-semibold text-[#182018]">{pt.title}</h3>
                  <p className="text-xs sm:text-sm text-[#5B6358] leading-relaxed">{pt.body}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-2 border-t border-[#E6E1D6]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-[#182018]">{t.home.processTitle}</h3>
                <button
                  type="button"
                  onClick={() => navigate('/production')}
                  className="text-xs sm:text-sm font-medium text-[#283D2B] hover:text-[#182018] underline underline-offset-4 cursor-pointer"
                >
                  {t.home.viewProduction}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {t.home.processSteps.map((step) => (
                  <div key={step.step} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#9A7B3E] pt-0.5 tabular-nums">
                      {step.step}.
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#182018]">{step.title}</div>
                      <div className="text-xs text-[#5B6358] leading-relaxed">{step.body}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#182018]">
              {t.home.bestSellersTitle}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-sm font-medium text-[#283D2B] underline underline-offset-4 cursor-pointer"
            >
              {t.home.viewAll}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {bestSellers.map((product) => (
              <ProductCard key={`bs-${product.id}`} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Testimonials & International Delivery */}
      <section className="bg-white border-t border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-14">
          <div className="space-y-6">
            <h2 className="font-display text-3xl font-semibold text-[#182018]">
              {t.home.testimonialsTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {t.home.testimonials.map((item, idx) => (
                <blockquote
                  key={idx}
                  className="bg-[#FAF9F6] border border-[#E6E1D6] rounded-lg p-6 flex flex-col justify-between gap-4"
                >
                  <p className="text-sm text-[#182018] leading-relaxed">{item.quote}</p>
                  <footer className="text-xs text-[#5B6358]">
                    <div className="font-semibold text-[#182018]">{item.author}</div>
                    <div>{item.role}</div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E6E1D6] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-3xl font-semibold text-[#182018]">
                {t.home.deliveryTitle}
              </h2>
              <p className="text-sm text-[#5B6358] leading-relaxed">{t.home.deliverySubtitle}</p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {zones.map((z) => (
                <div key={z.id} className="border border-[#E6E1D6] rounded-lg p-4 space-y-2 bg-[#FAF9F6]">
                  <div className="text-sm font-semibold text-[#182018]">{z.name[language]}</div>
                  <div className="text-xs text-[#5B6358]">
                    {z.methods[0]?.estimatedDaysLabel[language]}
                  </div>
                  <p className="text-[11px] text-[#788074] leading-relaxed">
                    {z.customsNotice[language]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div className="bg-[#283D2B] text-[#FAF9F6] rounded-lg p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                {t.home.newsletterTitle}
              </h2>
              <p className="text-sm text-[#D5CEBF]">{t.home.newsletterSubtitle}</p>
            </div>
            <div className="lg:col-span-5">
              {newsletterStatus === 'done' ? (
                <div className="flex items-center gap-2 text-sm text-[#E3C987]">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{t.home.newsletterSuccess}</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder={t.home.newsletterPlaceholder}
                    className="flex-1 px-4 py-2.5 rounded-md bg-white text-[#182018] text-sm focus:outline-none min-h-[44px]"
                  />
                  <button
                    type="submit"
                    disabled={newsletterStatus === 'submitting'}
                    className="px-5 py-2.5 bg-[#9A7B3E] hover:bg-[#856832] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                  >
                    {t.home.newsletterBtn}
                  </button>
                </form>
              )}
              {newsletterStatus === 'error' && (
                <p className="mt-2 text-xs text-red-200">{newsletterError}</p>
              )}
            </div>
          </div>

          {/* Direct Mill Contact Strip */}
          <div className="border-t border-[#E6E1D6] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2">
              <h2 className="font-display text-3xl font-semibold text-[#182018]">
                {t.home.contactTitle}
              </h2>
              <p className="text-sm text-[#5B6358] leading-relaxed">{t.home.contactSubtitle}</p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
              <div className="bg-[#FAF9F6] border border-[#E6E1D6] rounded-lg p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#283D2B]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.contact.mapTitle}</span>
                </div>
                <p className="text-xs text-[#475145] leading-relaxed">
                  {settings?.millAddress[language] || settings?.millAddress.fr}
                </p>
              </div>
              <div className="bg-[#FAF9F6] border border-[#E6E1D6] rounded-lg p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#283D2B]">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.contact.directTitle}</span>
                </div>
                <p className="text-xs text-[#475145] font-mono tabular-nums" dir="ltr">
                  {settings?.phone}
                </p>
                <p className="text-[11px] text-[#788074]">{t.home.millHours}</p>
              </div>
              <div className="bg-[#FAF9F6] border border-[#E6E1D6] rounded-lg p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#283D2B]">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{settings?.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="w-full px-3 py-2 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                >
                  {t.home.contactCta}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
