import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, XCircle } from 'lucide-react';
import type { Currency, PaymentStatus } from '../../shared/types.ts';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../utils/currency.ts';

interface SessionResponse {
  payment: {
    id: string;
    sessionId: string;
    transactionReference: string;
    currency: Currency;
    amountMinor: number;
    status: string;
    mode: 'TEST_MODE' | 'LIVE';
    provider: string;
  };
  order: {
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    currency: Currency;
    totalMinor: number;
    paymentStatus: PaymentStatus;
    shippingCountry: string;
    shippingCity: string;
  };
  capabilities: {
    supportedMethods: string[];
    setupRequirements: string[];
  };
}

export const TestPaymentGatewayView: React.FC<{ sessionId: string }> = ({ sessionId }) => {
  const { language, clearCart, navigate, t } = useApp();
  const [data, setData] = useState<SessionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/payment-session/${sessionId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Session not found'))))
      .then((res: SessionResponse) => setData(res))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [sessionId]);

  const triggerOutcome = async (outcome: 'succeeded' | 'failed' | 'cancelled' | 'pending') => {
    setProcessing(true);
    setError('');
    try {
      const res = await fetch(`/api/payment-session/${sessionId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outcome }),
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error || 'Gateway error');
        setProcessing(false);
        return;
      }
      if (outcome === 'succeeded') {
        clearCart();
      }
      navigate(`/order/${result.orderNumber}?email=${encodeURIComponent(data?.order.customerEmail || '')}`);
    } catch {
      setError('Network error');
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="max-w-xl mx-auto px-4 py-20 text-center text-sm text-[#5B6358]">Loading...</div>;
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-sm text-red-700">{error || 'Session not found'}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-4 py-2 bg-[#283D2B] text-white text-sm rounded-md cursor-pointer"
        >
          {t.nav.shop}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      {/* Honest TEST MODE Notice */}
      <div className="bg-amber-50 border border-amber-300 rounded-lg p-5 space-y-2 text-amber-950">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>{t.paymentGateway.testBannerTitle}</span>
        </div>
        <p className="text-xs leading-relaxed text-amber-900">{t.paymentGateway.testBannerBody}</p>
      </div>

      {/* Payment Summary Card */}
      <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#EFECE4] pb-4">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-[#283D2B]" />
            <span className="font-display text-2xl font-semibold text-[#182018]">Oro Verde Pay</span>
          </div>
          <span className="text-xs font-mono bg-[#F4F1EA] px-2.5 py-1 rounded border border-[#E6E1D6]">
            {data.payment.mode}
          </span>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#5B6358]">{t.paymentGateway.orderRef}</dt>
            <dd className="font-mono tabular-nums font-semibold">{data.order.orderNumber}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#5B6358]">{t.paymentGateway.txRef}</dt>
            <dd className="font-mono tabular-nums text-xs">{data.payment.transactionReference}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#5B6358]">{t.paymentGateway.methodsLabel}</dt>
            <dd className="text-xs text-[#475145]">{data.capabilities.supportedMethods.join(', ')}</dd>
          </div>
          <div className="flex justify-between items-baseline pt-3 border-t border-[#EFECE4]">
            <dt className="font-semibold text-[#182018]">{t.paymentGateway.amountDue}</dt>
            <dd className="text-2xl font-semibold font-mono tabular-nums text-[#283D2B]">
              {formatPrice(data.payment.amountMinor, data.payment.currency, language)}
            </dd>
          </div>
        </dl>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            disabled={processing}
            onClick={() => triggerOutcome('succeeded')}
            className="w-full py-3.5 px-4 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.paymentGateway.simulateSuccess}</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={processing}
              onClick={() => triggerOutcome('failed')}
              className="py-2.5 px-3 bg-red-50 hover:bg-red-100 text-red-900 border border-red-200 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>{t.paymentGateway.simulateFail}</span>
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => triggerOutcome('cancelled')}
              className="py-2.5 px-3 bg-[#FAF9F6] hover:bg-[#EFECE4] text-[#475145] border border-[#D5CEBF] text-xs font-medium rounded-md cursor-pointer"
            >
              {t.paymentGateway.simulateCancel}
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => triggerOutcome('pending')}
              className="py-2.5 px-3 bg-[#FAF9F6] hover:bg-[#EFECE4] text-[#475145] border border-[#D5CEBF] text-xs font-medium rounded-md cursor-pointer"
            >
              {t.paymentGateway.simulatePending}
            </button>
          </div>
        </div>
      </div>

      {data.capabilities.setupRequirements.length > 0 && (
        <div className="bg-white border border-[#E6E1D6] rounded-lg p-5 space-y-2">
          <h3 className="text-xs font-semibold text-[#182018]">{t.paymentGateway.liveSetupTitle}</h3>
          <ul className="list-disc ps-5 space-y-1 text-xs text-[#5B6358]">
            {data.capabilities.setupRequirements.map((req, idx) => (
              <li key={idx}>{req}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
