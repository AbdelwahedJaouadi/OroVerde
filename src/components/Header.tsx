import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { Currency, Language } from '../../shared/types.ts';
import { useApp, type MarketCode } from '../context/AppContext.tsx';

export const Header: React.FC = () => {
  const {
    language,
    setLanguage,
    currency,
    setCurrency,
    market,
    setMarket,
    route,
    navigate,
    cart,
    setCartOpen,
    t,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems = [
    { label: t.nav.home, path: '/' },
    { label: t.nav.shop, path: '/shop' },
    { label: t.nav.story, path: '/story' },
    { label: t.nav.production, path: '/production' },
    { label: t.nav.contact, path: '/contact' },
  ];

  return (
    <div className="sticky top-0 z-40 no-print bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E6E1D6]">
      {/* Slim Utility Bar: Market, Language & Currency (always visible on every page) */}
      <div className="bg-[#1F2F21] text-[#FAF9F6] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-x-auto">
            <span className="hidden sm:inline text-[#D5CEBF] whitespace-nowrap shrink-0">
              {t.nav.market}:
            </span>
            <select
              aria-label={t.nav.market}
              value={market}
              onChange={(e) => setMarket(e.target.value as MarketCode)}
              className="bg-transparent text-[#FAF9F6] text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="TN" className="text-[#182018] bg-white">
                {t.nav.markets.TN}
              </option>
              <option value="CA" className="text-[#182018] bg-white">
                {t.nav.markets.CA}
              </option>
              <option value="INTL" className="text-[#182018] bg-white">
                {t.nav.markets.INTL}
              </option>
            </select>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {/* Currency Selector */}
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className="bg-transparent text-[#FAF9F6] text-xs font-mono tabular-nums focus:outline-none cursor-pointer"
            >
              <option value="CAD" className="text-[#182018] bg-white">CAD $</option>
              <option value="TND" className="text-[#182018] bg-white">TND د.ت</option>
              <option value="EUR" className="text-[#182018] bg-white">EUR €</option>
              <option value="USD" className="text-[#182018] bg-white">USD $</option>
            </select>

            <span className="text-[#5B6D5D]" aria-hidden="true">|</span>

            {/* Language Selector */}
            <div className="flex items-center gap-2" role="group" aria-label="Language">
              {(['fr', 'ar', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-1 py-0.5 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === lang
                      ? 'text-[#E3C987] font-semibold underline underline-offset-4'
                      : 'text-[#D5CEBF] hover:text-white'
                  }`}
                >
                  {lang === 'fr' ? 'FR' : lang === 'ar' ? 'العربية' : 'EN'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main 3-Zone Top Bar Contract */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#182018] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#283D2B]"
        >
          <img src="/images/logo2.PNG" alt="" className="h-11 sm:h-12 w-auto max-w-[88px] object-contain" />
          <span>Oro Verde</span>
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475145]">
          {navItems.map((item) => {
            const active = route === item.path || (item.path === '/shop' && route.startsWith('/product/'));
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#182018] ${
                  active ? 'text-[#182018] underline underline-offset-8 decoration-[#9A7B3E]' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Bag) + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium bg-[#283D2B] text-[#FAF9F6] rounded-md hover:bg-[#1E2F21] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{t.nav.bag}</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            aria-label="Menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-[#182018] hover:bg-[#EFECE4] rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6E1D6] bg-[#FAF9F6] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => {
                navigate(item.path);
                setMobileMenuOpen(false);
              }}
              className="block w-full text-start px-3 py-2.5 text-sm font-medium text-[#182018] hover:bg-[#EFECE4] rounded-md"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
