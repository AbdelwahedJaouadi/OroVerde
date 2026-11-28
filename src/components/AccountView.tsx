import React, { useEffect, useState } from 'react';
import { LogOut, Plus, Trash2 } from 'lucide-react';
import type {
  Currency,
  CustomerProfile,
  Language,
  Order,
  SavedAddress,
  SupportRequest,
} from '../../shared/types.ts';
import { useApp } from '../context/AppContext.tsx';
import { COUNTRIES } from '../i18n/translations.ts';
import { formatPrice } from '../utils/currency.ts';

interface AccountData {
  user: { id: string; email: string; role: string };
  profile: CustomerProfile | null;
  addresses: SavedAddress[];
  orders: Order[];
  supportRequests: SupportRequest[];
}

export const AccountView: React.FC = () => {
  const { language, currency, authToken, authUser, setAuthSession, navigate, t } = useApp();

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetStep2, setResetStep2] = useState(false);
  const [testResetPreview, setTestResetPreview] = useState('');
  const [authError, setAuthError] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  const [accountTab, setAccountTab] = useState<'orders' | 'profile' | 'addresses' | 'support'>('orders');
  const [accountData, setAccountData] = useState<AccountData | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  // New Address state
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrCountry, setAddrCountry] = useState('CA');
  const [addrCity, setAddrCity] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrLine, setAddrLine] = useState('');

  // Support state
  const [supportOrder, setSupportOrder] = useState('');
  const [supportMessage, setSupportMessage] = useState('');

  const loadAccount = async (token: string) => {
    const res = await fetch('/api/account/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = (await res.json()) as AccountData;
      setAccountData(data);
      setProfileName(data.profile?.fullName || '');
      setProfilePhone(data.profile?.phone || '');
    }
  };

  useEffect(() => {
    if (authToken) {
      loadAccount(authToken);
    } else {
      setAccountData(null);
    }
  }, [authToken]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Sign in failed');
      return;
    }
    setAuthSession(data.token, data.user);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, fullName, phone, language, currency }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Registration failed');
      return;
    }
    setAuthSession(data.token, data.user);
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMsg('');
    if (!resetStep2) {
      const res = await fetch('/api/auth/password-reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setResetStep2(true);
      if (data.testModeResetCode) {
        setTestResetPreview(data.testModeResetCode);
      }
      setAuthMsg('Verification code generated.');
    } else {
      const res = await fetch('/api/auth/password-reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: resetCode, newPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Reset failed');
        return;
      }
      setAuthMsg('Password updated. You can now sign in.');
      setResetStep2(false);
      setAuthTab('login');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    const res = await fetch('/api/account/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        fullName: profileName,
        phone: profilePhone,
        preferredLanguage: language as Language,
        preferredCurrency: currency as Currency,
      }),
    });
    if (res.ok) {
      setProfileMsg('Saved.');
      loadAccount(authToken);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        label: addrLabel,
        recipientName: addrRecipient,
        phone: addrPhone,
        countryCode: addrCountry,
        city: addrCity,
        postalCode: addrPostal,
        addressLine: addrLine,
      }),
    });
    if (res.ok) {
      setAddrRecipient('');
      setAddrCity('');
      setAddrPostal('');
      setAddrLine('');
      loadAccount(authToken);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!authToken) return;
    await fetch(`/api/account/addresses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    loadAccount(authToken);
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    const res = await fetch('/api/account/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ orderNumber: supportOrder, message: supportMessage }),
    });
    if (res.ok) {
      setSupportMessage('');
      loadAccount(authToken);
    }
  };

  if (!authToken || !authUser) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-display text-4xl font-semibold text-[#182018]">{t.account.title}</h1>
        </div>

        <div className="flex bg-[#EFECE4] p-1 rounded-lg text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setAuthTab('login');
              setAuthError('');
            }}
            className={`flex-1 py-2 rounded-md cursor-pointer ${
              authTab === 'login' ? 'bg-white text-[#182018] shadow-sm' : 'text-[#5B6358]'
            }`}
          >
            {t.account.signIn}
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('register');
              setAuthError('');
            }}
            className={`flex-1 py-2 rounded-md cursor-pointer ${
              authTab === 'register' ? 'bg-white text-[#182018] shadow-sm' : 'text-[#5B6358]'
            }`}
          >
            {t.account.register}
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('reset');
              setAuthError('');
            }}
            className={`flex-1 py-2 rounded-md cursor-pointer ${
              authTab === 'reset' ? 'bg-white text-[#182018] shadow-sm' : 'text-[#5B6358]'
            }`}
          >
            {t.account.resetPassword}
          </button>
        </div>

        <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-900">
              {authError}
            </div>
          )}
          {authMsg && (
            <div className="p-3 bg-[#EEF3EE] border border-[#283D2B]/30 rounded text-xs text-[#1F2F21]">
              {authMsg}
              {testResetPreview && (
                <div className="mt-1 font-mono font-semibold">Test Code: {testResetPreview}</div>
              )}
            </div>
          )}

          {authTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.account.email}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.account.password}</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md cursor-pointer min-h-[44px]"
              >
                {t.account.signIn}
              </button>
            </form>
          )}

          {authTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.account.fullName}</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.account.email}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.account.phone}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.account.password}</label>
                <input
                  type="password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md cursor-pointer min-h-[44px]"
              >
                {t.account.register}
              </button>
            </form>
          )}

          {authTab === 'reset' && (
            <form onSubmit={handleResetRequest} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.account.email}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>
              {resetStep2 && (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#475145]">{t.account.resetCodeLabel}</label>
                    <input
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm font-mono bg-[#FAF9F6]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#475145]">{t.account.newPasswordLabel}</label>
                    <input
                      type="password"
                      minLength={8}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                    />
                  </div>
                </>
              )}
              <button
                type="submit"
                className="w-full py-3 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md cursor-pointer min-h-[44px]"
              >
                {resetStep2 ? t.account.resetPassword : t.account.resetStep1}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E1D6] pb-6">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#182018]">{t.account.title}</h1>
          <p className="text-sm text-[#5B6358]">{authUser.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {authUser.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-4 py-2 bg-[#9A7B3E] text-white text-xs font-semibold rounded-md cursor-pointer"
            >
              {t.nav.admin}
            </button>
          )}
          <button
            type="button"
            onClick={() => setAuthSession(null, null)}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#D5CEBF] text-xs font-semibold rounded-md hover:bg-[#EFECE4] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.account.logout}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['orders', t.account.ordersTab],
            ['profile', t.account.profileTab],
            ['addresses', t.account.addressesTab],
            ['support', t.account.supportTab],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setAccountTab(key)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md cursor-pointer ${
              accountTab === key ? 'bg-[#283D2B] text-white' : 'bg-[#EFECE4] text-[#475145]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {accountTab === 'orders' && (
        <div className="bg-white border border-[#E6E1D6] rounded-lg overflow-hidden">
          {!accountData?.orders?.length ? (
            <div className="p-10 text-center text-sm text-[#5B6358]">No orders found yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#FAF9F6] border-b border-[#E6E1D6] text-xs text-[#5B6358]">
                  <tr>
                    <th className="py-3 px-4 text-start font-medium">{t.order.orderNumberLabel}</th>
                    <th className="py-3 px-4 text-start font-medium">Date</th>
                    <th className="py-3 px-4 text-start font-medium">{t.order.paymentStatus}</th>
                    <th className="py-3 px-4 text-start font-medium">{t.order.fulfillmentStatus}</th>
                    <th className="py-3 px-4 text-end font-medium">{t.checkout.total}</th>
                    <th className="py-3 px-4 text-end font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {accountData.orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 px-4 font-mono font-medium">{ord.orderNumber}</td>
                      <td className="py-3 px-4 text-xs font-mono tabular-nums text-[#5B6358]">
                        {ord.createdAt.slice(0, 10)}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {t.order.statuses[ord.paymentStatus] || ord.paymentStatus}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {t.order.statuses[ord.fulfillmentStatus] || ord.fulfillmentStatus}
                      </td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums font-medium">
                        {formatPrice(ord.totalMinor, ord.currency, language)}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          type="button"
                          onClick={() => navigate(`/order/${ord.orderNumber}`)}
                          className="text-xs font-semibold text-[#283D2B] underline cursor-pointer"
                        >
                          {t.order.printInvoice}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {accountTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-[#E6E1D6] rounded-lg p-6 max-w-lg space-y-4"
        >
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#475145]">{t.account.fullName}</label>
            <input
              type="text"
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#475145]">{t.account.phone}</label>
            <input
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
            />
          </div>
          {profileMsg && <p className="text-xs text-[#283D2B]">{profileMsg}</p>}
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#283D2B] text-white text-sm font-semibold rounded-md cursor-pointer"
          >
            {t.account.saveProfile}
          </button>
        </form>
      )}

      {accountTab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-3">
            {accountData?.addresses.map((adr) => (
              <div
                key={adr.id}
                className="bg-white border border-[#E6E1D6] rounded-lg p-4 flex justify-between items-start gap-3"
              >
                <div className="text-sm space-y-1">
                  <div className="font-semibold text-[#182018]">
                    {adr.label} · {adr.recipientName}
                  </div>
                  <div className="text-xs text-[#475145]">{adr.addressLine}</div>
                  <div className="text-xs text-[#5B6358]">
                    {adr.city}, {adr.postalCode} ({adr.countryCode})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(adr.id)}
                  className="text-[#788074] hover:text-[#B91C1C] p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="lg:col-span-6 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-3"
          >
            <h3 className="text-base font-semibold text-[#182018]">{t.account.addAddress}</h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Label (Home)"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                className="px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
              />
              <select
                value={addrCountry}
                onChange={(e) => setAddrCountry(e.target.value)}
                className="px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name[language]}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              placeholder={t.checkout.fullName}
              value={addrRecipient}
              onChange={(e) => setAddrRecipient(e.target.value)}
              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
            />
            <input
              type="tel"
              placeholder={t.checkout.phone}
              value={addrPhone}
              onChange={(e) => setAddrPhone(e.target.value)}
              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder={t.checkout.city}
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                className="px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
              />
              <input
                type="text"
                required
                placeholder={t.checkout.postalCode}
                value={addrPostal}
                onChange={(e) => setAddrPostal(e.target.value)}
                className="px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
              />
            </div>
            <input
              type="text"
              required
              placeholder={t.checkout.address}
              value={addrLine}
              onChange={(e) => setAddrLine(e.target.value)}
              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#283D2B] text-white text-xs font-semibold rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.account.addAddress}</span>
            </button>
          </form>
        </div>
      )}

      {accountTab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSupportSubmit}
            className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4"
          >
            <h3 className="text-base font-semibold text-[#182018]">{t.account.supportTab}</h3>
            <input
              type="text"
              placeholder="Order Number (optional)"
              value={supportOrder}
              onChange={(e) => setSupportOrder(e.target.value)}
              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
            />
            <textarea
              required
              rows={4}
              placeholder={t.contact.message}
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              className="w-full px-3 py-2 border border-[#D5CEBF] rounded text-sm bg-[#FAF9F6]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#283D2B] text-white text-sm font-semibold rounded-md cursor-pointer"
            >
              {t.account.sendSupport}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {accountData?.supportRequests.map((sr) => (
              <div key={sr.id} className="bg-white border border-[#E6E1D6] rounded-lg p-4 space-y-1">
                <div className="flex justify-between text-xs text-[#5B6358]">
                  <span className="font-mono">{sr.orderNumber}</span>
                  <span>{sr.createdAt.slice(0, 10)}</span>
                </div>
                <p className="text-sm text-[#182018]">{sr.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
