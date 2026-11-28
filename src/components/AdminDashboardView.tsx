import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  CreditCard,
  Download,
  Globe,
  Package,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  ShoppingBag,
  Users,
} from 'lucide-react';
import type {
  AuditLogEntry,
  Category,
  ContactMessage,
  Coupon,
  Currency,
  EmailNotificationLog,
  ExchangeRate,
  LegalPage,
  NewsletterSubscriber,
  Order,
  PaymentRecord,
  Product,
  RefundRecord,
  ShippingZone,
  SiteSettings,
} from '../../shared/types.ts';
import { useApp, type PaymentCapabilitiesClient } from '../context/AppContext.tsx';
import { formatPrice } from '../utils/currency.ts';

interface AdminCustomerSummary {
  id: string;
  email: string;
  role: 'customer' | 'admin';
  isActive: boolean;
  fullName: string;
  phone: string;
  orderCount: number;
  createdAt: string;
}

interface DashboardPayload {
  stats: {
    totalSalesEurMinor: number;
    totalOrders: number;
    paidOrders: number;
    pendingPayments: number;
    cancelledOrders: number;
    totalCustomers: number;
    productsInStock: number;
    lowStockVariants: number;
    salesByCurrency: Record<Currency, number>;
    salesByCountry: Record<string, { count: number; totalEurMinor: number }>;
    monthlySales: Record<string, number>;
  };
  categories: Category[];
  products: Product[];
  orders: Order[];
  payments: PaymentRecord[];
  refunds: RefundRecord[];
  customers: AdminCustomerSummary[];
  shippingZones: ShippingZone[];
  exchangeRates: ExchangeRate[];
  coupons: Coupon[];
  legalPages: LegalPage[];
  siteSettings: SiteSettings;
  contactMessages: ContactMessage[];
  newsletterSubscribers: NewsletterSubscriber[];
  emailLogs: EmailNotificationLog[];
  auditLogs: AuditLogEntry[];
  paymentCapabilities: PaymentCapabilitiesClient;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'payments'
  | 'customers'
  | 'shipping'
  | 'settings';

export const AdminDashboardView: React.FC = () => {
  const { language, authToken, authUser, setAuthSession, refreshBootstrap, navigate } = useApp();

  const [authStatus, setAuthStatus] = useState<{
    requiresFirstRunClaim: boolean;
    envPasscodeConfigured: boolean;
  } | null>(null);
  const [adminEmail, setAdminEmail] = useState('admin@oroverde-mill.example');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  // Order fulfillment modal state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [fulfillStatus, setFulfillStatus] = useState<Order['fulfillmentStatus']>('PREPARING');
  const [carrierInput, setCarrierInput] = useState('');
  const [trackingInput, setTrackingInput] = useState('');
  const [reconcileRef, setReconcileRef] = useState('');
  const [reconcileReason, setReconcileReason] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Coupon & Rate state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState(10);
  const [rateInputs, setRateInputs] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then(setAuthStatus)
      .catch(() => {});
  }, []);

  const loadDashboard = async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const payload = (await res.json()) as DashboardPayload;
        setData(payload);
        const rMap: Record<string, number> = {};
        for (const r of payload.exchangeRates) {
          rMap[r.currencyCode] = r.rateFromEur;
        }
        setRateInputs(rMap);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authToken && authUser?.role === 'admin') {
      loadDashboard(authToken);
    }
  }, [authToken, authUser]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = authStatus?.requiresFirstRunClaim ? '/api/admin/claim' : '/api/admin/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: adminPassword }),
    });
    const payload = await res.json();
    if (!res.ok) {
      setAuthError(payload.error || 'Authentication failed');
      return;
    }
    setAuthSession(payload.token, payload.user);
    setAdminPassword('');
  };

  const notify = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 4000);
  };

  // Product handlers
  const startNewProduct = () => {
    const now = new Date().toISOString();
    setEditingProduct({
      id: '',
      slug: `cuvee-${Date.now().toString().slice(-4)}`,
      categoryId: data?.categories[0]?.id || 'cat-ev',
      originRegion: { fr: 'Domaine Oro Verde', ar: 'ضيعة أوروفردي', en: 'Oro Verde Estate' },
      extractionMethod: { fr: 'Extraction à froid < 24°C', ar: 'عصر على البارد < 24°م', en: 'Cold extraction < 24°C' },
      harvestSeason: '2025 / 2026',
      cultivar: 'Chetoui',
      acidityNote: 'Données producteur sur demande',
      isCertifiedOrganic: false,
      organicCertReference: '',
      isFeatured: false,
      isBestSeller: false,
      isActive: true,
      allowedCountries: ['TN', 'CA', 'FR', 'US', 'GB'],
      images: ['/src/assets/images/product_extra_virgin_1795829072143.jpg'],
      translations: {
        fr: { name: '', shortDescription: '', fullDescription: '', tastingNotes: '', technicalNotes: '' },
        ar: { name: '', shortDescription: '', fullDescription: '', tastingNotes: '', technicalNotes: '' },
        en: { name: '', shortDescription: '', fullDescription: '', tastingNotes: '', technicalNotes: '' },
      },
      variants: [
        {
          id: `var-${Date.now()}`,
          sku: `OV-${Date.now().toString().slice(-4)}`,
          volumeLabel: '500 ml',
          volumeMl: 500,
          weightGrams: 920,
          baseCurrency: 'EUR',
          basePriceMinor: 1900,
          stockQuantity: 40,
          lowStockThreshold: 10,
          isActive: true,
        },
      ],
      createdAt: now,
      updatedAt: now,
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authToken || !editingProduct) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const json = await res.json();
      if (res.ok && json.url) {
        setEditingProduct({
          ...editingProduct,
          images: [json.url, ...editingProduct.images],
        });
        notify('Image uploaded.');
      } else {
        notify(json.error || 'Upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !authToken) return;
    const isNew = !editingProduct.id;
    const url = isNew ? '/api/admin/products' : `/api/admin/products/${editingProduct.id}`;
    const res = await fetch(url, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(editingProduct),
    });
    if (res.ok) {
      setEditingProduct(null);
      notify('Product saved.');
      await loadDashboard(authToken);
      await refreshBootstrap();
    } else {
      const err = await res.json();
      notify(err.error || 'Failed to save product');
    }
  };

  const deactivateProduct = async (id: string) => {
    if (!authToken) return;
    await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    notify('Product deactivated.');
    await loadDashboard(authToken);
    await refreshBootstrap();
  };

  // Order fulfillment handlers
  const updateFulfillment = async () => {
    if (!selectedOrder || !authToken) return;
    const res = await fetch(`/api/admin/orders/${selectedOrder.id}/fulfillment`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        fulfillmentStatus: fulfillStatus,
        shippingCarrier: carrierInput,
        trackingNumber: trackingInput,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || 'Update blocked');
      return;
    }
    setSelectedOrder(json.order);
    notify('Order fulfillment updated.');
    loadDashboard(authToken);
  };

  const reconcileOrder = async () => {
    if (!selectedOrder || !authToken) return;
    const res = await fetch(`/api/admin/orders/${selectedOrder.id}/reconcile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ reference: reconcileRef, reason: reconcileReason }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || 'Reconciliation error');
      return;
    }
    setSelectedOrder(json.order);
    setReconcileRef('');
    setReconcileReason('');
    notify('Manual reconciliation recorded & audited.');
    loadDashboard(authToken);
  };

  const exportCsv = async () => {
    if (!authToken) return;
    const res = await fetch('/api/admin/orders/export-csv', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'oroverde-orders.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRefund = async (payment: PaymentRecord) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/payments/${payment.id}/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ amountMinor: payment.amountMinor, reason: 'Admin refund' }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || 'Refund failed');
      return;
    }
    notify('Refund issued.');
    loadDashboard(authToken);
  };

  const handleSyncRates = async () => {
    if (!authToken) return;
    const res = await fetch('/api/admin/exchange-rates/sync', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || 'Sync failed');
      return;
    }
    notify('Live exchange rates synced.');
    await loadDashboard(authToken);
    await refreshBootstrap();
  };

  const handleSaveManualRates = async () => {
    if (!authToken) return;
    const rates = (['CAD', 'TND', 'USD'] as Currency[]).map((c) => ({
      currencyCode: c,
      rateFromEur: Number(rateInputs[c] || 1),
    }));
    const res = await fetch('/api/admin/exchange-rates', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ rates }),
    });
    if (res.ok) {
      notify('Exchange rates saved.');
      await loadDashboard(authToken);
      await refreshBootstrap();
    }
  };

  if (!authToken || authUser?.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 space-y-6">
        <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[#283D2B]" />
            <h1 className="font-display text-3xl font-semibold text-[#182018]">
              {authStatus?.requiresFirstRunClaim
                ? 'First-Run Admin Setup'
                : 'Oro Verde Administration'}
            </h1>
          </div>

          <p className="text-xs text-[#5B6358] leading-relaxed">
            {authStatus?.requiresFirstRunClaim
              ? 'No administrator account has been claimed yet. Choose your administrator email and password to lock and secure the dashboard.'
              : authStatus?.envPasscodeConfigured
                ? 'Enter the configured server ADMIN_PASSCODE to access the dashboard.'
                : 'Sign in with your claimed administrator credentials.'}
          </p>

          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-900">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminAuth} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#475145]">Admin Email</label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#475145]">
                {authStatus?.requiresFirstRunClaim ? 'Choose Password (min 8 chars)' : 'Password / Passcode'}
              </label>
              <input
                type="password"
                required
                minLength={authStatus?.requiresFirstRunClaim ? 8 : 1}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md cursor-pointer min-h-[44px]"
            >
              {authStatus?.requiresFirstRunClaim ? 'Claim Admin Access' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const sidebarItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'products', label: 'Products & Stock', icon: <Package className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments & Refunds', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'shipping', label: 'Shipping & FX', icon: <Globe className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & Logs', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-[#E6E1D6] rounded-lg p-4 space-y-2 lg:sticky lg:top-28">
          <div className="px-2 pb-3 border-b border-[#EFECE4]">
            <div className="font-display text-2xl font-semibold text-[#182018]">Oro Verde Admin</div>
            <div className="text-xs text-[#5B6358] truncate">{authUser.email}</div>
          </div>
          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#283D2B] text-white'
                    : 'text-[#475145] hover:bg-[#FAF9F6]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="pt-3 border-t border-[#EFECE4] space-y-1.5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full text-start px-3 py-2 text-xs text-[#5B6358] hover:text-[#182018] cursor-pointer"
            >
              Return to Storefront
            </button>
            <button
              type="button"
              onClick={() => setAuthSession(null, null)}
              className="w-full text-start px-3 py-2 text-xs text-[#B91C1C] hover:underline cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Viewport */}
        <div className="lg:col-span-9 space-y-6">
          {actionMsg && (
            <div className="p-3 bg-[#EEF3EE] border border-[#283D2B]/30 rounded-md text-xs font-medium text-[#1F2F21] flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{actionMsg}</span>
            </div>
          )}

          {loading && !data ? (
            <div className="bg-white border border-[#E6E1D6] rounded-lg p-12 text-center text-sm text-[#5B6358]">
              Loading dashboard...
            </div>
          ) : (
            data && (
              <>
                {/* 1. OVERVIEW */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        ['Total Sales (EUR eq.)', formatPrice(data.stats.totalSalesEurMinor, 'EUR', language)],
                        ['Total Orders', String(data.stats.totalOrders)],
                        ['Paid Orders', String(data.stats.paidOrders)],
                        ['Pending Payments', String(data.stats.pendingPayments)],
                        ['Cancelled Orders', String(data.stats.cancelledOrders)],
                        ['Customers', String(data.stats.totalCustomers)],
                        ['Products in Stock', String(data.stats.productsInStock)],
                        ['Low-Stock Variants', String(data.stats.lowStockVariants)],
                      ].map(([label, val]) => (
                        <div key={label} className="bg-white border border-[#E6E1D6] rounded-lg p-4 space-y-1">
                          <div className="text-xs text-[#5B6358]">{label}</div>
                          <div className="text-xl font-semibold text-[#182018] font-mono tabular-nums">
                            {val}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white border border-[#E6E1D6] rounded-lg p-5 space-y-3">
                        <h3 className="text-sm font-semibold text-[#182018]">Sales by Currency</h3>
                        <div className="space-y-2 text-sm">
                          {(['EUR', 'CAD', 'TND', 'USD'] as Currency[]).map((cur) => (
                            <div key={cur} className="flex justify-between">
                              <span className="text-[#5B6358]">{cur}</span>
                              <span className="font-mono tabular-nums font-medium">
                                {formatPrice(data.stats.salesByCurrency[cur] || 0, cur, language)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white border border-[#E6E1D6] rounded-lg p-5 space-y-3">
                        <h3 className="text-sm font-semibold text-[#182018]">Sales by Country & Month</h3>
                        {Object.keys(data.stats.salesByCountry).length === 0 ? (
                          <p className="text-xs text-[#5B6358]">No paid orders recorded yet.</p>
                        ) : (
                          <div className="space-y-2 text-sm">
                            {Object.entries(data.stats.salesByCountry).map(([country, info]) => (
                              <div key={country} className="flex justify-between">
                                <span className="text-[#5B6358]">
                                  {country} ({info.count})
                                </span>
                                <span className="font-mono tabular-nums">
                                  {formatPrice(info.totalEurMinor, 'EUR', language)}
                                </span>
                              </div>
                            ))}
                            {Object.entries(data.stats.monthlySales).map(([month, val]) => (
                              <div key={month} className="flex justify-between pt-2 border-t border-[#EFECE4] text-xs">
                                <span className="font-mono">{month}</span>
                                <span className="font-mono tabular-nums">{formatPrice(val, 'EUR', language)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-[#FAF9F6] border border-[#E6E1D6] rounded-lg p-5 space-y-2">
                      <div className="text-xs font-semibold text-[#182018]">
                        Payment Gateway Status: {data.paymentCapabilities.mode}
                      </div>
                      <ul className="list-disc ps-5 text-xs text-[#5B6358] space-y-1">
                        {data.paymentCapabilities.setupRequirements.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* 2. PRODUCTS & INVENTORY */}
                {activeTab === 'products' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-2xl font-semibold text-[#182018]">
                        Products & Inventory
                      </h2>
                      <button
                        type="button"
                        onClick={startNewProduct}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#283D2B] text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Product</span>
                      </button>
                    </div>

                    {editingProduct && (
                      <form
                        onSubmit={saveProduct}
                        className="bg-white border border-[#283D2B] rounded-lg p-6 space-y-5"
                      >
                        <div className="flex justify-between items-center border-b border-[#EFECE4] pb-3">
                          <h3 className="text-base font-semibold text-[#182018]">
                            {editingProduct.id ? 'Edit Product' : 'New Product'}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setEditingProduct(null)}
                            className="text-xs text-[#5B6358] underline cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="text-xs font-medium text-[#475145]">Slug</label>
                            <input
                              type="text"
                              required
                              value={editingProduct.slug}
                              onChange={(e) =>
                                setEditingProduct({ ...editingProduct, slug: e.target.value })
                              }
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-[#475145]">Category</label>
                            <select
                              value={editingProduct.categoryId}
                              onChange={(e) =>
                                setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                              }
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm"
                            >
                              {data.categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name.en}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-[#475145]">Harvest Season</label>
                            <input
                              type="text"
                              value={editingProduct.harvestSeason}
                              onChange={(e) =>
                                setEditingProduct({ ...editingProduct, harvestSeason: e.target.value })
                              }
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm"
                            />
                          </div>
                        </div>

                        {/* Multilingual Names & Descriptions */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {(['fr', 'ar', 'en'] as const).map((lng) => (
                            <div key={lng} className="space-y-2 border border-[#EFECE4] p-3 rounded">
                              <div className="text-xs font-semibold uppercase text-[#283D2B]">{lng}</div>
                              <input
                                type="text"
                                required={lng === 'fr'}
                                placeholder={`Name (${lng})`}
                                value={editingProduct.translations[lng].name}
                                onChange={(e) =>
                                  setEditingProduct({
                                    ...editingProduct,
                                    translations: {
                                      ...editingProduct.translations,
                                      [lng]: { ...editingProduct.translations[lng], name: e.target.value },
                                    },
                                  })
                                }
                                className="w-full px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs"
                              />
                              <textarea
                                rows={2}
                                placeholder={`Short description (${lng})`}
                                value={editingProduct.translations[lng].shortDescription}
                                onChange={(e) =>
                                  setEditingProduct({
                                    ...editingProduct,
                                    translations: {
                                      ...editingProduct.translations,
                                      [lng]: {
                                        ...editingProduct.translations[lng],
                                        shortDescription: e.target.value,
                                      },
                                    },
                                  })
                                }
                                className="w-full px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs"
                              />
                              <textarea
                                rows={3}
                                placeholder={`Full description (${lng})`}
                                value={editingProduct.translations[lng].fullDescription}
                                onChange={(e) =>
                                  setEditingProduct({
                                    ...editingProduct,
                                    translations: {
                                      ...editingProduct.translations,
                                      [lng]: {
                                        ...editingProduct.translations[lng],
                                        fullDescription: e.target.value,
                                      },
                                    },
                                  })
                                }
                                className="w-full px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs"
                              />
                            </div>
                          ))}
                        </div>

                        {/* Variants & Stock */}
                        <div className="space-y-2">
                          <div className="text-xs font-semibold text-[#182018]">Bottle Variants & Stock</div>
                          {editingProduct.variants.map((v, idx) => (
                            <div key={v.id} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                              <input
                                type="text"
                                placeholder="500 ml"
                                value={v.volumeLabel}
                                onChange={(e) => {
                                  const next = [...editingProduct.variants];
                                  next[idx] = { ...v, volumeLabel: e.target.value };
                                  setEditingProduct({ ...editingProduct, variants: next });
                                }}
                                className="px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs"
                              />
                              <select
                                value={v.baseCurrency}
                                onChange={(e) => {
                                  const next = [...editingProduct.variants];
                                  next[idx] = { ...v, baseCurrency: e.target.value as Currency };
                                  setEditingProduct({ ...editingProduct, variants: next });
                                }}
                                className="px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs"
                              >
                                <option value="EUR">EUR</option>
                                <option value="CAD">CAD</option>
                                <option value="TND">TND</option>
                                <option value="USD">USD</option>
                              </select>
                              <input
                                type="number"
                                placeholder="Minor price (1850 = 18.50)"
                                value={v.basePriceMinor}
                                onChange={(e) => {
                                  const next = [...editingProduct.variants];
                                  next[idx] = { ...v, basePriceMinor: Number(e.target.value) };
                                  setEditingProduct({ ...editingProduct, variants: next });
                                }}
                                className="px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs font-mono"
                              />
                              <input
                                type="number"
                                placeholder="Stock"
                                value={v.stockQuantity}
                                onChange={(e) => {
                                  const next = [...editingProduct.variants];
                                  next[idx] = { ...v, stockQuantity: Number(e.target.value) };
                                  setEditingProduct({ ...editingProduct, variants: next });
                                }}
                                className="px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs font-mono"
                              />
                              <input
                                type="number"
                                placeholder="Weight (g)"
                                value={v.weightGrams}
                                onChange={(e) => {
                                  const next = [...editingProduct.variants];
                                  next[idx] = { ...v, weightGrams: Number(e.target.value) };
                                  setEditingProduct({ ...editingProduct, variants: next });
                                }}
                                className="px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs font-mono"
                              />
                            </div>
                          ))}
                        </div>

                        {/* Image Upload & Flags */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#EFECE4]">
                          <div className="flex items-center gap-3">
                            <label className="text-xs font-medium text-[#475145]">
                              Upload Photo:
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImageUpload}
                                className="ms-2 text-xs"
                              />
                            </label>
                          </div>

                          <label className="flex items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              checked={editingProduct.isCertifiedOrganic}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  isCertifiedOrganic: e.target.checked,
                                })
                              }
                            />
                            <span>Verified Certified Organic</span>
                          </label>
                        </div>

                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-[#283D2B] text-white text-xs font-semibold rounded-md cursor-pointer"
                        >
                          Save Product
                        </button>
                      </form>
                    )}

                    <div className="bg-white border border-[#E6E1D6] rounded-lg overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-[#FAF9F6] border-b border-[#E6E1D6] text-xs text-[#5B6358]">
                          <tr>
                            <th className="py-3 px-4 text-start font-medium">Product</th>
                            <th className="py-3 px-4 text-start font-medium">Variants & Base Price</th>
                            <th className="py-3 px-4 text-end font-medium">Total Stock</th>
                            <th className="py-3 px-4 text-start font-medium">Status</th>
                            <th className="py-3 px-4 text-end font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFECE4]">
                          {data.products.map((p) => {
                            const stock = p.variants.reduce((s, v) => s + v.stockQuantity, 0);
                            return (
                              <tr key={p.id}>
                                <td className="py-3 px-4">
                                  <div className="font-medium text-[#182018]">{p.translations.fr.name}</div>
                                  <div className="text-xs text-[#5B6358]">{p.cultivar}</div>
                                </td>
                                <td className="py-3 px-4 text-xs font-mono">
                                  {p.variants
                                    .map(
                                      (v) =>
                                        `${v.volumeLabel}: ${formatPrice(
                                          v.basePriceMinor,
                                          v.baseCurrency,
                                          'fr'
                                        )}`
                                    )
                                    .join(' | ')}
                                </td>
                                <td className="py-3 px-4 text-end font-mono tabular-nums">{stock}</td>
                                <td className="py-3 px-4 text-xs">
                                  {p.isActive ? 'Active' : 'Inactive'}
                                </td>
                                <td className="py-3 px-4 text-end space-x-3">
                                  <button
                                    type="button"
                                    onClick={() => setEditingProduct(p)}
                                    className="text-xs font-semibold text-[#283D2B] underline cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                  {p.isActive && (
                                    <button
                                      type="button"
                                      onClick={() => deactivateProduct(p.id)}
                                      className="text-xs text-[#B91C1C] underline cursor-pointer"
                                    >
                                      Deactivate
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 3. ORDERS & FULFILLMENT */}
                {activeTab === 'orders' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-2xl font-semibold text-[#182018]">Orders</h2>
                      <button
                        type="button"
                        onClick={exportCsv}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D5CEBF] bg-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Export CSV</span>
                      </button>
                    </div>

                    {selectedOrder && (
                      <div className="bg-white border border-[#283D2B] rounded-lg p-6 space-y-5">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-mono text-base font-semibold">
                              {selectedOrder.orderNumber} — {selectedOrder.customerName}
                            </h3>
                            <p className="text-xs text-[#5B6358]">
                              {selectedOrder.customerEmail} · {selectedOrder.shippingCity},{' '}
                              {selectedOrder.shippingCountry}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(null)}
                            className="text-xs underline cursor-pointer"
                          >
                            Close
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-3 border border-[#EFECE4] p-4 rounded">
                            <div className="text-xs font-semibold text-[#182018]">
                              Fulfillment & Shipment Tracking
                            </div>
                            <select
                              value={fulfillStatus}
                              onChange={(e) =>
                                setFulfillStatus(e.target.value as Order['fulfillmentStatus'])
                              }
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-xs"
                            >
                              <option value="AWAITING_PAYMENT">AWAITING_PAYMENT</option>
                              <option value="PREPARING">PREPARING</option>
                              <option value="SHIPPED">SHIPPED</option>
                              <option value="DELIVERED">DELIVERED</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                            <input
                              type="text"
                              placeholder="Shipping Carrier"
                              value={carrierInput}
                              onChange={(e) => setCarrierInput(e.target.value)}
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-xs"
                            />
                            <input
                              type="text"
                              placeholder="Tracking Number"
                              value={trackingInput}
                              onChange={(e) => setTrackingInput(e.target.value)}
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-xs font-mono"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={updateFulfillment}
                                className="px-4 py-2 bg-[#283D2B] text-white text-xs font-semibold rounded cursor-pointer"
                              >
                                Save Fulfillment
                              </button>
                              <button
                                type="button"
                                onClick={() => navigate(`/order/${selectedOrder.orderNumber}`)}
                                className="px-4 py-2 border border-[#D5CEBF] text-xs font-semibold rounded cursor-pointer"
                              >
                                Print Invoice
                              </button>
                            </div>
                          </div>

                          <div className="space-y-3 border border-[#EFECE4] p-4 rounded">
                            <div className="text-xs font-semibold text-[#182018]">
                              Audited Payment Reconciliation (Unpaid Orders Only)
                            </div>
                            <p className="text-[11px] text-[#5B6358]">
                              Unpaid orders cannot be silently marked as paid. Enter a verified external gateway or bank reference to reconcile.
                            </p>
                            <input
                              type="text"
                              placeholder="External Transaction Reference"
                              value={reconcileRef}
                              onChange={(e) => setReconcileRef(e.target.value)}
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-xs font-mono"
                            />
                            <input
                              type="text"
                              placeholder="Audit Reason"
                              value={reconcileReason}
                              onChange={(e) => setReconcileReason(e.target.value)}
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-xs"
                            />
                            <button
                              type="button"
                              disabled={selectedOrder.paymentStatus === 'PAID'}
                              onClick={reconcileOrder}
                              className="px-4 py-2 bg-[#9A7B3E] disabled:opacity-40 text-white text-xs font-semibold rounded cursor-pointer"
                            >
                              Reconcile & Record Audit
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="bg-white border border-[#E6E1D6] rounded-lg overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-[#FAF9F6] border-b border-[#E6E1D6] text-xs text-[#5B6358]">
                          <tr>
                            <th className="py-3 px-4 text-start font-medium">Order #</th>
                            <th className="py-3 px-4 text-start font-medium">Customer</th>
                            <th className="py-3 px-4 text-start font-medium">Destination</th>
                            <th className="py-3 px-4 text-start font-medium">Payment</th>
                            <th className="py-3 px-4 text-start font-medium">Fulfillment</th>
                            <th className="py-3 px-4 text-end font-medium">Total</th>
                            <th className="py-3 px-4 text-end font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFECE4]">
                          {data.orders.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-xs text-[#5B6358]">
                                No orders placed yet.
                              </td>
                            </tr>
                          ) : (
                            data.orders.map((ord) => (
                              <tr key={ord.id}>
                                <td className="py-3 px-4 font-mono text-xs font-semibold">
                                  {ord.orderNumber}
                                </td>
                                <td className="py-3 px-4 text-xs">{ord.customerName}</td>
                                <td className="py-3 px-4 text-xs">{ord.shippingCountry}</td>
                                <td className="py-3 px-4 text-xs font-medium">{ord.paymentStatus}</td>
                                <td className="py-3 px-4 text-xs">{ord.fulfillmentStatus}</td>
                                <td className="py-3 px-4 text-end font-mono tabular-nums text-xs">
                                  {formatPrice(ord.totalMinor, ord.currency, language)}
                                </td>
                                <td className="py-3 px-4 text-end">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedOrder(ord);
                                      setFulfillStatus(ord.fulfillmentStatus);
                                      setCarrierInput(ord.shippingCarrier);
                                      setTrackingInput(ord.trackingNumber);
                                    }}
                                    className="text-xs font-semibold text-[#283D2B] underline cursor-pointer"
                                  >
                                    Manage
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. PAYMENTS & REFUNDS */}
                {activeTab === 'payments' && (
                  <div className="space-y-6">
                    <h2 className="font-display text-2xl font-semibold text-[#182018]">
                      Payments & Refunds
                    </h2>
                    <div className="bg-white border border-[#E6E1D6] rounded-lg overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-[#FAF9F6] border-b border-[#E6E1D6] text-xs text-[#5B6358]">
                          <tr>
                            <th className="py-3 px-4 text-start font-medium">Reference</th>
                            <th className="py-3 px-4 text-start font-medium">Order</th>
                            <th className="py-3 px-4 text-start font-medium">Provider / Mode</th>
                            <th className="py-3 px-4 text-start font-medium">Status</th>
                            <th className="py-3 px-4 text-end font-medium">Amount</th>
                            <th className="py-3 px-4 text-end font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFECE4]">
                          {data.payments.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-xs text-[#5B6358]">
                                No payment records yet.
                              </td>
                            </tr>
                          ) : (
                            data.payments.map((p) => (
                              <tr key={p.id}>
                                <td className="py-3 px-4 font-mono text-xs">{p.transactionReference}</td>
                                <td className="py-3 px-4 font-mono text-xs">{p.orderNumber}</td>
                                <td className="py-3 px-4 text-xs">
                                  {p.provider} ({p.mode})
                                </td>
                                <td className="py-3 px-4 text-xs font-medium">{p.status}</td>
                                <td className="py-3 px-4 text-end font-mono tabular-nums text-xs">
                                  {formatPrice(p.amountMinor, p.currency, language)}
                                </td>
                                <td className="py-3 px-4 text-end">
                                  {p.status === 'SUCCEEDED' && (
                                    <button
                                      type="button"
                                      onClick={() => handleRefund(p)}
                                      className="text-xs font-semibold text-[#B91C1C] underline cursor-pointer"
                                    >
                                      Issue Full Refund
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. CUSTOMERS */}
                {activeTab === 'customers' && (
                  <div className="space-y-5">
                    <h2 className="font-display text-2xl font-semibold text-[#182018]">Customers</h2>
                    <div className="bg-white border border-[#E6E1D6] rounded-lg overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-[#FAF9F6] border-b border-[#E6E1D6] text-xs text-[#5B6358]">
                          <tr>
                            <th className="py-3 px-4 text-start font-medium">Name</th>
                            <th className="py-3 px-4 text-start font-medium">Email</th>
                            <th className="py-3 px-4 text-end font-medium">Orders</th>
                            <th className="py-3 px-4 text-start font-medium">Status</th>
                            <th className="py-3 px-4 text-end font-medium">Toggle</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFECE4]">
                          {data.customers.map((c) => (
                            <tr key={c.id}>
                              <td className="py-3 px-4 text-xs font-medium">{c.fullName}</td>
                              <td className="py-3 px-4 text-xs">{c.email}</td>
                              <td className="py-3 px-4 text-end font-mono tabular-nums text-xs">
                                {c.orderCount}
                              </td>
                              <td className="py-3 px-4 text-xs">{c.isActive ? 'Active' : 'Suspended'}</td>
                              <td className="py-3 px-4 text-end">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await fetch(`/api/admin/customers/${c.id}`, {
                                      method: 'PUT',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        Authorization: `Bearer ${authToken}`,
                                      },
                                      body: JSON.stringify({ isActive: !c.isActive }),
                                    });
                                    loadDashboard(authToken!);
                                  }}
                                  className="text-xs underline cursor-pointer"
                                >
                                  {c.isActive ? 'Suspend' : 'Activate'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 6. SHIPPING, CURRENCIES & COUPONS */}
                {activeTab === 'shipping' && (
                  <div className="space-y-6">
                    <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-2xl font-semibold text-[#182018]">
                          Exchange Rates (Base: 1 EUR)
                        </h2>
                        <button
                          type="button"
                          onClick={handleSyncRates}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#EFECE4] hover:bg-[#E6E1D6] text-xs font-semibold rounded cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Sync Live Rates</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {data.exchangeRates.map((r) => (
                          <div key={r.currencyCode} className="space-y-1">
                            <label className="text-xs font-semibold text-[#475145]">
                              {r.currencyCode} ({r.source})
                            </label>
                            <input
                              type="number"
                              step="0.0001"
                              disabled={r.currencyCode === 'EUR'}
                              value={rateInputs[r.currencyCode] ?? r.rateFromEur}
                              onChange={(e) =>
                                setRateInputs({ ...rateInputs, [r.currencyCode]: Number(e.target.value) })
                              }
                              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm font-mono tabular-nums"
                            />
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveManualRates}
                        className="px-4 py-2 bg-[#283D2B] text-white text-xs font-semibold rounded cursor-pointer"
                      >
                        Save Manual Rates
                      </button>
                    </div>

                    <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
                      <h3 className="font-display text-2xl font-semibold text-[#182018]">
                        Shipping Zones & Taxes
                      </h3>
                      <div className="space-y-4">
                        {data.shippingZones.map((zone) => (
                          <div key={zone.id} className="border border-[#EFECE4] rounded-md p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="font-semibold text-sm">
                                {zone.name.en} ({zone.countries.join(', ')})
                              </div>
                              <label className="flex items-center gap-2 text-xs cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={zone.isEnabled}
                                  onChange={async (e) => {
                                    await fetch(`/api/admin/shipping-zones/${zone.id}`, {
                                      method: 'PUT',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        Authorization: `Bearer ${authToken}`,
                                      },
                                      body: JSON.stringify({ isEnabled: e.target.checked }),
                                    });
                                    loadDashboard(authToken!);
                                    refreshBootstrap();
                                  }}
                                />
                                <span>Enabled</span>
                              </label>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                              <div>
                                <span className="text-[#5B6358]">Tax BPS (1900 = 19%):</span>
                                <input
                                  type="number"
                                  defaultValue={zone.taxRateBps}
                                  onBlur={async (e) => {
                                    await fetch(`/api/admin/shipping-zones/${zone.id}`, {
                                      method: 'PUT',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        Authorization: `Bearer ${authToken}`,
                                      },
                                      body: JSON.stringify({ taxRateBps: Number(e.target.value) }),
                                    });
                                    notify('Zone tax updated.');
                                  }}
                                  className="mt-1 w-full px-2.5 py-1.5 border border-[#D5CEBF] rounded font-mono"
                                />
                              </div>
                              <div>
                                <span className="text-[#5B6358]">Free Threshold (EUR minor):</span>
                                <input
                                  type="number"
                                  defaultValue={zone.freeShippingThresholdEurMinor || 0}
                                  onBlur={async (e) => {
                                    await fetch(`/api/admin/shipping-zones/${zone.id}`, {
                                      method: 'PUT',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        Authorization: `Bearer ${authToken}`,
                                      },
                                      body: JSON.stringify({
                                        freeShippingThresholdEurMinor: Number(e.target.value) || null,
                                      }),
                                    });
                                    notify('Free threshold updated.');
                                  }}
                                  className="mt-1 w-full px-2.5 py-1.5 border border-[#D5CEBF] rounded font-mono"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
                      <h3 className="text-base font-semibold text-[#182018]">Coupons</h3>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          placeholder="NEWCODE"
                          value={newCouponCode}
                          onChange={(e) => setNewCouponCode(e.target.value)}
                          className="px-3 py-2 border border-[#D5CEBF] rounded text-xs uppercase font-mono"
                        />
                        <input
                          type="number"
                          value={newCouponValue}
                          onChange={(e) => setNewCouponValue(Number(e.target.value))}
                          className="w-24 px-3 py-2 border border-[#D5CEBF] rounded text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch('/api/admin/coupons', {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${authToken}`,
                              },
                              body: JSON.stringify({
                                code: newCouponCode,
                                discountType: 'percentage',
                                discountValue: newCouponValue,
                              }),
                            });
                            setNewCouponCode('');
                            loadDashboard(authToken!);
                          }}
                          className="px-4 py-2 bg-[#283D2B] text-white text-xs font-semibold rounded cursor-pointer"
                        >
                          Add % Coupon
                        </button>
                      </div>
                      <div className="space-y-1 text-xs font-mono">
                        {data.coupons.map((c) => (
                          <div key={c.id} className="flex justify-between py-1.5 border-b border-[#EFECE4]">
                            <span>
                              {c.code} — {c.discountValue}%
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/admin/coupons/${c.id}`, {
                                  method: 'DELETE',
                                  headers: { Authorization: `Bearer ${authToken}` },
                                });
                                loadDashboard(authToken!);
                              }}
                              className="text-[#B91C1C] underline cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. SETTINGS, LEGAL, EMAILS & AUDIT LOGS */}
                {activeTab === 'settings' && (
                  <div className="space-y-6">
                    <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
                      <h2 className="font-display text-2xl font-semibold text-[#182018]">
                        Company & Seller Settings
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="font-medium text-[#475145]">Company Legal Name</label>
                          <input
                            type="text"
                            defaultValue={data.siteSettings.companyLegalName}
                            onBlur={async (e) => {
                              await fetch('/api/admin/settings', {
                                method: 'PUT',
                                headers: {
                                  'Content-Type': 'application/json',
                                  Authorization: `Bearer ${authToken}`,
                                },
                                body: JSON.stringify({ companyLegalName: e.target.value }),
                              });
                              notify('Company name updated.');
                            }}
                            className="mt-1 w-full px-3 py-2 border border-[#D5CEBF] rounded"
                          />
                        </div>
                        <div>
                          <label className="font-medium text-[#475145]">Seller Registered Country</label>
                          <input
                            type="text"
                            defaultValue={data.siteSettings.sellerRegisteredCountry}
                            onBlur={async (e) => {
                              await fetch('/api/admin/settings', {
                                method: 'PUT',
                                headers: {
                                  'Content-Type': 'application/json',
                                  Authorization: `Bearer ${authToken}`,
                                },
                                body: JSON.stringify({
                                  sellerRegisteredCountry: e.target.value.toUpperCase(),
                                }),
                              });
                              notify('Seller country updated.');
                            }}
                            className="mt-1 w-full px-3 py-2 border border-[#D5CEBF] rounded font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
                      <h3 className="text-base font-semibold text-[#182018]">
                        Editable Legal Pages (FR / AR / EN)
                      </h3>
                      <div className="space-y-4">
                        {data.legalPages.map((lp) => (
                          <div key={lp.slug} className="border border-[#EFECE4] p-3 rounded space-y-2">
                            <div className="text-xs font-semibold text-[#182018]">
                              {lp.slug.toUpperCase()} — {lp.title.en}
                            </div>
                            <textarea
                              rows={2}
                              defaultValue={lp.content.fr}
                              onBlur={async (e) => {
                                await fetch(`/api/admin/legal/${lp.slug}`, {
                                  method: 'PUT',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    Authorization: `Bearer ${authToken}`,
                                  },
                                  body: JSON.stringify({
                                    content: { ...lp.content, fr: e.target.value },
                                  }),
                                });
                                notify(`Legal page ${lp.slug} updated.`);
                              }}
                              className="w-full px-2.5 py-1.5 border border-[#D5CEBF] rounded text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-3">
                      <h3 className="text-base font-semibold text-[#182018]">
                        Email Logs ({data.emailLogs.length}) & Contact Inbox ({data.contactMessages.length})
                      </h3>
                      <div className="max-h-48 overflow-y-auto space-y-2 text-xs">
                        {data.emailLogs.map((em) => (
                          <div key={em.id} className="p-2.5 bg-[#FAF9F6] rounded border border-[#EFECE4]">
                            <span className="font-mono">{em.toEmail}</span> — {em.subject}: {em.bodySummary}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-3">
                      <h3 className="text-base font-semibold text-[#182018]">
                        Administrative Audit Logs
                      </h3>
                      <div className="max-h-56 overflow-y-auto space-y-1.5 text-xs font-mono">
                        {data.auditLogs.map((log) => (
                          <div key={log.id} className="py-1 border-b border-[#EFECE4]">
                            [{log.createdAt.slice(0, 19)}] {log.actorEmail} · {log.action} ({log.entityType}:{' '}
                            {log.entityId}) — {log.details}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
};
