import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  Category,
  Currency,
  ExchangeRate,
  Language,
  LegalPage,
  Product,
  ShippingZone,
  SiteSettings,
  UserRole,
} from '../../shared/types.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';

export type MarketCode = 'TN' | 'CA' | 'INTL';

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface PaymentCapabilitiesClient {
  mode: 'TEST_MODE' | 'LIVE';
  stripeConfigured: boolean;
  webhookConfigured: boolean;
  sellerCountry: string;
  stripeSupportedCurrencies: Currency[];
  supportedMethods: string[];
  setupRequirements: string[];
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

interface BootstrapData {
  categories: Category[];
  products: Product[];
  exchangeRates: ExchangeRate[];
  shippingZones: ShippingZone[];
  siteSettings: SiteSettings;
  legalPages: LegalPage[];
  paymentCapabilities: PaymentCapabilitiesClient;
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  market: MarketCode;
  setMarket: (market: MarketCode) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  destinationCountry: string;
  setDestinationCountry: (country: string) => void;
  route: string;
  navigate: (path: string, replace?: boolean) => void;
  bootstrap: BootstrapData | null;
  loading: boolean;
  refreshBootstrap: () => Promise<void>;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (productId: string, variantId: string, quantity?: number) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  authToken: string | null;
  authUser: AuthUser | null;
  setAuthSession: (token: string | null, user: AuthUser | null) => void;
  t: (typeof TRANSLATIONS)['fr'];
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_STORAGE_KEY = 'oroverde_lang';
const CURRENCY_STORAGE_KEY = 'oroverde_currency';
const MARKET_STORAGE_KEY = 'oroverde_market';
const CART_STORAGE_KEY = 'oroverde_cart';

function parseRouteFromLocation(): { langFromUrl: Language | null; cleanRoute: string } {
  const pathname = window.location.pathname || '/';
  const match = /^\/(fr|ar|en)(\/.*)?$/.exec(pathname);
  if (match) {
    return {
      langFromUrl: match[1] as Language,
      cleanRoute: match[2] || '/',
    };
  }
  return { langFromUrl: null, cleanRoute: pathname };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParsed = parseRouteFromLocation();

  const [language, setLanguageState] = useState<Language>(() => {
    if (initialParsed.langFromUrl) return initialParsed.langFromUrl;
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'fr' || saved === 'ar' || saved === 'en') return saved;
    } catch {}
    return 'fr';
  });

  const [market, setMarketState] = useState<MarketCode>(() => {
    try {
      const saved = localStorage.getItem(MARKET_STORAGE_KEY);
      if (saved === 'TN' || saved === 'CA' || saved === 'INTL') return saved;
    } catch {}
    return 'INTL';
  });

  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (saved === 'CAD' || saved === 'TND' || saved === 'EUR' || saved === 'USD') return saved;
    } catch {}
    return 'EUR';
  });

  const [destinationCountry, setDestinationCountry] = useState<string>(() => {
    try {
      const m = localStorage.getItem(MARKET_STORAGE_KEY);
      if (m === 'TN') return 'TN';
      if (m === 'CA') return 'CA';
    } catch {}
    return 'FR';
  });

  const [route, setRoute] = useState<string>(initialParsed.cleanRoute);
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  // Security: auth token kept strictly in React memory (never persisted to localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  const setAuthSession = useCallback((token: string | null, user: AuthUser | null) => {
    setAuthToken(token);
    setAuthUser(user);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const data = (await res.json()) as BootstrapData;
        setBootstrap(data);
      }
    } catch (err) {
      console.error('Failed to load storefront data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Sync HTML lang, dir, and SEO metadata
  useEffect(() => {
    const html = document.documentElement;
    html.lang = language;
    html.dir = language === 'ar' ? 'rtl' : 'ltr';
    const seo = TRANSLATIONS[language].seo;
    document.title = seo.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', seo.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', seo.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', seo.description);
  }, [language]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromLocation();
      if (parsed.langFromUrl && parsed.langFromUrl !== language) {
        setLanguageState(parsed.langFromUrl);
      }
      setRoute(parsed.cleanRoute);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [language]);

  const navigate = useCallback(
    (path: string, replace = false) => {
      const normalized = path.startsWith('/') ? path : `/${path}`;
      const isSpecialRoute =
        normalized.startsWith('/payment-gateway') || normalized.startsWith('/admin');
      const targetUrl = isSpecialRoute
        ? normalized
        : `/${language}${normalized === '/' ? '' : normalized}`;

      if (replace) {
        window.history.replaceState({}, '', targetUrl);
      } else {
        window.history.pushState({}, '', targetUrl);
      }
      setRoute(normalized);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [language]
  );

  const setLanguage = useCallback(
    (lang: Language) => {
      setLanguageState(lang);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {}
      const isSpecialRoute =
        route.startsWith('/payment-gateway') || route.startsWith('/admin');
      if (!isSpecialRoute) {
        const nextUrl = `/${lang}${route === '/' ? '' : route}`;
        window.history.replaceState({}, '', nextUrl);
      }
    },
    [route]
  );

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    } catch {}
  }, []);

  const setMarket = useCallback(
    (next: MarketCode) => {
      setMarketState(next);
      try {
        localStorage.setItem(MARKET_STORAGE_KEY, next);
      } catch {}
      if (next === 'TN') {
        setCurrency('TND');
        setDestinationCountry('TN');
      } else if (next === 'CA') {
        setCurrency('CAD');
        setDestinationCountry('CA');
      } else {
        setCurrency('EUR');
        setDestinationCountry('FR');
      }
    },
    [setCurrency]
  );

  const addToCart = useCallback((productId: string, variantId: string, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.variantId === variantId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId && i.variantId === variantId
            ? { ...i, quantity: Math.min(99, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { productId, variantId, quantity: Math.max(1, quantity) }];
    });
    setCartOpen(true);
  }, []);

  const updateCartQty = useCallback((productId: string, variantId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => !(i.productId === productId && i.variantId === variantId));
      }
      return prev.map((i) =>
        i.productId === productId && i.variantId === variantId ? { ...i, quantity } : i
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const t = TRANSLATIONS[language];

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        market,
        setMarket,
        currency,
        setCurrency,
        destinationCountry,
        setDestinationCountry,
        route,
        navigate,
        bootstrap,
        loading,
        refreshBootstrap,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        authToken,
        authUser,
        setAuthSession,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
