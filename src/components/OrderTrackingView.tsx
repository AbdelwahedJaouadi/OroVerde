import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Printer, XCircle } from 'lucide-react';
import type { Order, PaymentRecord, RefundRecord } from '../../shared/types.ts';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../utils/currency.ts';

interface OrderLookupResponse {
  order: Order;
  payments: PaymentRecord[];
  refunds: RefundRecord[];
}

export const OrderTrackingView: React.FC<{ initialOrderNumber?: string }> = ({
  initialOrderNumber,
}) => {
  const { language, authToken, authUser, bootstrap, navigate, t } = useApp();

  const urlParams = new URLSearchParams(window.location.search);
  const initialEmail = urlParams.get('email') || authUser?.email || '';

  const [orderNumber, setOrderNumber] = useState(initialOrderNumber || '');
  const [email, setEmail] = useState(initialEmail);
  const [result, setResult] = useState<OrderLookupResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookupOrder = async (num: string, em: string) => {
    if (!num) return;
    setLoading(true);
    setError('');
    try {
      const headers: Record<string, string> = {};
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const qs = em ? `?email=${encodeURIComponent(em)}` : '';
      const res = await fetch(`/api/orders/track/${encodeURIComponent(num)}${qs}`, { headers });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found');
        setResult(null);
      } else {
        setResult(data as OrderLookupResponse);
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber) {
      lookupOrder(initialOrderNumber, initialEmail);
    }
  }, [initialOrderNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupOrder(orderNumber.trim(), email.trim());
  };

  const order = result?.order;
  const settings = bootstrap?.siteSettings;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {!initialOrderNumber && (
        <div className="space-y-4 no-print">
          <h1 className="font-display text-4xl font-semibold text-[#182018]">{t.order.trackTitle}</h1>
          <p className="text-sm sm:text-base text-[#5B6358]">{t.order.trackSubtitle}</p>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E6E1D6] rounded-lg p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
          >
            <div className="sm:col-span-5 space-y-1">
              <label className="text-xs font-medium text-[#475145]">{t.order.orderNumberLabel}</label>
              <input
                type="text"
                required
                placeholder="OV-2026-1001"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm font-mono bg-[#FAF9F6]"
              />
            </div>
            <div className="sm:col-span-5 space-y-1">
              <label className="text-xs font-medium text-[#475145]">{t.order.emailLabel}</label>
              <input
                type="email"
                required={!authToken}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md cursor-pointer min-h-[42px]"
              >
                {t.order.lookupBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-900 no-print">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-10 space-y-8">
          {/* Status Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E1D6] pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {order.paymentStatus === 'PAID' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#283D2B]" />
                ) : order.paymentStatus === 'FAILED' || order.paymentStatus === 'CANCELLED' ? (
                  <XCircle className="w-5 h-5 text-[#B91C1C]" />
                ) : (
                  <Clock className="w-5 h-5 text-[#9A7B3E]" />
                )}
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#182018]">
                  {order.paymentStatus === 'PAID'
                    ? t.order.confirmedTitle
                    : order.paymentStatus === 'FAILED'
                      ? t.order.failedTitle
                      : order.paymentStatus === 'CANCELLED'
                        ? t.order.cancelledTitle
                        : t.order.pendingTitle}
                </h2>
              </div>
              <div className="text-xs text-[#5B6358] font-mono tabular-nums">
                {order.orderNumber} · {new Date(order.createdAt).toLocaleString()}
              </div>
            </div>

            <div className="flex items-center gap-3 no-print">
              {order.paymentStatus !== 'PAID' && result?.payments[0]?.providerSessionId && (
                <button
                  type="button"
                  onClick={() => navigate(`/payment-gateway/${result.payments[0].providerSessionId}`)}
                  className="px-4 py-2 bg-[#9A7B3E] text-white text-xs font-semibold rounded-md cursor-pointer"
                >
                  {t.order.retryPayment}
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#D5CEBF] hover:border-[#283D2B] text-xs font-semibold text-[#182018] rounded-md cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{t.order.printInvoice}</span>
              </button>
            </div>
          </div>

          {/* Invoice Header & Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#5B6358]">{t.order.invoiceTitle}</div>
              <div className="font-semibold text-[#182018]">{settings?.companyLegalName}</div>
              <div className="text-xs text-[#5B6358]">{settings?.millAddress[language]}</div>
              <div className="text-xs text-[#5B6358]">{settings?.email}</div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#5B6358]">{t.checkout.shippingSection}</div>
              <div className="font-semibold text-[#182018]">{order.customerName}</div>
              <div className="text-xs text-[#475145]">{order.shippingAddress}</div>
              <div className="text-xs text-[#475145]">
                {order.shippingCity}, {order.shippingPostalCode} ({order.shippingCountry})
              </div>
              <div className="text-xs text-[#5B6358]">{order.customerEmail}</div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#5B6358]">{t.order.paymentStatus}:</span>
                <span className="font-semibold text-[#182018]">
                  {t.order.statuses[order.paymentStatus] || order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#5B6358]">{t.order.fulfillmentStatus}:</span>
                <span className="font-semibold text-[#182018]">
                  {t.order.statuses[order.fulfillmentStatus] || order.fulfillmentStatus}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#5B6358]">{t.order.carrier}:</span>
                <span className="text-[#182018]">{order.shippingCarrier || '-'}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#5B6358]">{t.order.trackingNumber}:</span>
                <span className="font-mono text-[#182018]">{order.trackingNumber || '-'}</span>
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E6E1D6] text-xs text-[#5B6358]">
                  <th className="py-2.5 text-start font-medium">Product</th>
                  <th className="py-2.5 text-end font-medium">Qty</th>
                  <th className="py-2.5 text-end font-medium">Unit</th>
                  <th className="py-2.5 text-end font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3">
                      <div className="font-medium text-[#182018]">{item.productName}</div>
                      <div className="text-xs text-[#5B6358]">
                        {item.variantLabel} · {item.sku}
                      </div>
                    </td>
                    <td className="py-3 text-end font-mono tabular-nums">{item.quantity}</td>
                    <td className="py-3 text-end font-mono tabular-nums">
                      {formatPrice(item.unitPriceMinor, order.currency, language)}
                    </td>
                    <td className="py-3 text-end font-mono tabular-nums font-medium">
                      {formatPrice(item.lineTotalMinor, order.currency, language)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Payment Reference */}
          <div className="border-t border-[#E6E1D6] pt-4 flex flex-col sm:flex-row justify-between gap-6">
            <div className="text-xs text-[#5B6358] space-y-1">
              {result?.payments.map((p) => (
                <div key={p.id}>
                  Payment: <span className="font-mono">{p.transactionReference}</span> ({p.provider} · {p.mode} ·{' '}
                  {formatPrice(p.amountMinor, p.currency, language)})
                </div>
              ))}
              {result?.refunds.map((r) => (
                <div key={r.id} className="text-[#9A7B3E]">
                  Refund: <span className="font-mono">{r.providerRefundId}</span> (
                  {formatPrice(r.amountMinor, r.currency, language)}) — {r.reason}
                </div>
              ))}
            </div>

            <div className="w-full sm:w-64 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5B6358]">{t.checkout.subtotal}</span>
                <span className="font-mono tabular-nums">
                  {formatPrice(order.subtotalMinor, order.currency, language)}
                </span>
              </div>
              {order.discountMinor > 0 && (
                <div className="flex justify-between text-[#283D2B]">
                  <span>{t.checkout.discount}</span>
                  <span className="font-mono tabular-nums">
                    -{formatPrice(order.discountMinor, order.currency, language)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5B6358]">{t.checkout.shipping}</span>
                <span className="font-mono tabular-nums">
                  {formatPrice(order.shippingMinor, order.currency, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6358]">{t.checkout.tax}</span>
                <span className="font-mono tabular-nums">
                  {formatPrice(order.taxMinor, order.currency, language)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-[#E6E1D6]">
                <span>{t.checkout.total}</span>
                <span className="font-mono tabular-nums">
                  {formatPrice(order.totalMinor, order.currency, language)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
