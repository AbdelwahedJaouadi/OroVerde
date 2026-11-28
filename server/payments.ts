import crypto from 'node:crypto';
import Stripe from 'stripe';
import type { Currency, Language, Order, PaymentRecord } from '../shared/types.ts';
import { formatMinorCurrency } from './currency.ts';
import { appendAuditLog, getDb, saveDb } from './db.ts';
import { signTestWebhookPayload } from './security.ts';

export interface PaymentCapabilities {
  mode: 'TEST_MODE' | 'LIVE';
  stripeConfigured: boolean;
  webhookConfigured: boolean;
  sellerCountry: string;
  stripeSupportedCurrencies: Currency[];
  supportedMethods: string[];
  setupRequirements: string[];
}

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key || !key.startsWith('sk_')) {
    return null;
  }
  return new Stripe(key);
}

export function getPaymentCapabilities(): PaymentCapabilities {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
  const stripeConfigured = stripeKey.startsWith('sk_');
  const isLiveKey = stripeKey.startsWith('sk_live_');
  const webhookConfigured = webhookSecret.startsWith('whsec_');
  const db = getDb();

  const requirements: string[] = [];
  if (!stripeConfigured) {
    requirements.push('STRIPE_SECRET_KEY (sk_test_... or sk_live_...) is not configured in server secrets.');
  }
  if (!webhookConfigured) {
    requirements.push('STRIPE_WEBHOOK_SECRET (whsec_...) is required for verified payment webhooks.');
  }
  if (db.siteSettings.sellerRegisteredCountry === 'TN') {
    requirements.push(
      'Seller country is set to Tunisia (TN): Stripe does not natively onboard Tunisian-registered entities without an eligible foreign entity (e.g., Canada/France/US) or a local Tunisian PSP (Konnect / ClickToPay).'
    );
  }

  return {
    mode: stripeConfigured && isLiveKey && webhookConfigured ? 'LIVE' : 'TEST_MODE',
    stripeConfigured,
    webhookConfigured,
    sellerCountry: db.siteSettings.sellerRegisteredCountry,
    stripeSupportedCurrencies: db.siteSettings.stripeSupportedCurrencies,
    supportedMethods: stripeConfigured
      ? ['Visa', 'Mastercard', 'American Express', 'Apple Pay', 'Google Pay']
      : ['Visa (Test)', 'Mastercard (Test)', 'Amex (Test)', 'Apple Pay (Test)', 'Google Pay (Test)'],
    setupRequirements: requirements,
  };
}

export async function createPaymentSessionForOrder(params: {
  order: Order;
  payableCurrency: Currency;
  payableAmountMinor: number;
  baseUrl: string;
}): Promise<{
  provider: 'stripe' | 'oroverde_test_gateway';
  mode: 'TEST_MODE' | 'LIVE';
  sessionId: string;
  checkoutUrl: string;
  transactionReference: string;
  payment: PaymentRecord;
}> {
  const { order, payableCurrency, payableAmountMinor, baseUrl } = params;
  const db = getDb();
  const stripe = getStripeClient();
  const txRef = `OV-TX-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  if (stripe && db.siteSettings.stripeSupportedCurrencies.includes(payableCurrency)) {
    const unitAmount = Math.round(payableAmountMinor);

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: order.customerEmail,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        transactionReference: txRef,
      },
      line_items: [
        {
          price_data: {
            currency: payableCurrency.toLowerCase(),
            product_data: {
              name: `Oro Verde Order ${order.orderNumber}`,
              description: `${order.items.length} item(s) · ${order.shippingCountry}`,
            },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
      success_url: `${baseUrl}/order/${order.orderNumber}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/order/${order.orderNumber}?cancelled=1`,
    });

    const payment: PaymentRecord = {
      id: `pay-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      orderId: order.id,
      orderNumber: order.orderNumber,
      provider: 'stripe',
      providerSessionId: session.id,
      transactionReference: txRef,
      currency: payableCurrency,
      amountMinor: payableAmountMinor,
      status: 'PENDING',
      mode: process.env.STRIPE_SECRET_KEY?.startsWith('sk_live_') ? 'LIVE' : 'TEST_MODE',
      processedEventIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.payments.unshift(payment);
    saveDb(db);

    return {
      provider: 'stripe',
      mode: payment.mode,
      sessionId: session.id,
      checkoutUrl: session.url || `${baseUrl}/order/${order.orderNumber}`,
      transactionReference: txRef,
      payment,
    };
  }

  // Honest Test Mode hosted payment session
  const sessionId = `test_sess_${crypto.randomBytes(8).toString('hex')}`;
  const payment: PaymentRecord = {
    id: `pay-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    orderId: order.id,
    orderNumber: order.orderNumber,
    provider: 'oroverde_test_gateway',
    providerSessionId: sessionId,
    transactionReference: txRef,
    currency: payableCurrency,
    amountMinor: payableAmountMinor,
    status: 'PENDING',
    mode: 'TEST_MODE',
    processedEventIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.payments.unshift(payment);
  saveDb(db);

  return {
    provider: 'oroverde_test_gateway',
    mode: 'TEST_MODE',
    sessionId,
    checkoutUrl: `/payment-gateway/${sessionId}`,
    transactionReference: txRef,
    payment,
  };
}

export function buildSignedTestWebhook(event: {
  eventId: string;
  eventType: 'payment.succeeded' | 'payment.failed' | 'payment.cancelled' | 'payment.pending';
  sessionId: string;
  orderId: string;
  failureReason?: string;
}): { bodyString: string; signature: string } {
  const bodyString = JSON.stringify(event);
  const signature = signTestWebhookPayload(bodyString);
  return { bodyString, signature };
}

export function recordConfirmationEmail(order: Order): void {
  const db = getDb();
  const formattedTotal = formatMinorCurrency(order.totalMinor, order.currency);
  const subjectByLang: Record<Language, string> = {
    fr: `Confirmation de votre commande Oro Verde ${order.orderNumber}`,
    ar: `تأكيد طلبك من أوروفردي رقم ${order.orderNumber}`,
    en: `Oro Verde Order Confirmation ${order.orderNumber}`,
  };
  const summaryByLang: Record<Language, string> = {
    fr: `Merci ${order.customerName}. Votre paiement de ${formattedTotal} a été vérifié. Préparation en cours pour ${order.shippingCity}, ${order.shippingCountry}.`,
    ar: `شكراً ${order.customerName}. تم تأكيد دفع مبلغ ${formattedTotal}. جاري تجهيز طلبك للشحن إلى ${order.shippingCity}، ${order.shippingCountry}.`,
    en: `Thank you ${order.customerName}. Your verified payment of ${formattedTotal} is confirmed. Preparing shipment to ${order.shippingCity}, ${order.shippingCountry}.`,
  };

  db.emailLogs.unshift({
    id: `eml-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    toEmail: order.customerEmail,
    language: order.language,
    subject: subjectByLang[order.language],
    bodySummary: summaryByLang[order.language],
    orderNumber: order.orderNumber,
    createdAt: new Date().toISOString(),
  });
}

export function applyVerifiedPaymentOutcome(params: {
  eventId: string;
  eventType: 'payment.succeeded' | 'payment.failed' | 'payment.cancelled' | 'payment.pending';
  sessionId: string;
  failureReason?: string;
}): { duplicate: boolean; order: Order | null; payment: PaymentRecord | null } {
  const db = getDb();
  const payment = db.payments.find((p) => p.providerSessionId === params.sessionId) || null;
  if (!payment) {
    return { duplicate: false, order: null, payment: null };
  }

  // Idempotency check
  if (payment.processedEventIds.includes(params.eventId)) {
    const existingOrder = db.orders.find((o) => o.id === payment.orderId) || null;
    return { duplicate: true, order: existingOrder, payment };
  }

  const order = db.orders.find((o) => o.id === payment.orderId) || null;
  if (!order) {
    return { duplicate: false, order: null, payment };
  }

  payment.processedEventIds.push(params.eventId);
  payment.updatedAt = new Date().toISOString();
  const now = new Date().toISOString();

  if (params.eventType === 'payment.succeeded') {
    if (order.paymentStatus !== 'PAID') {
      // Atomic stock decrement upon verified payment
      for (const item of order.items) {
        const product = db.products.find((p) => p.id === item.productId);
        const variant = product?.variants.find((v) => v.id === item.variantId);
        if (variant) {
          variant.stockQuantity = Math.max(0, variant.stockQuantity - item.quantity);
        }
      }
      order.paymentStatus = 'PAID';
      order.fulfillmentStatus = 'PREPARING';
      order.updatedAt = now;
      recordConfirmationEmail(order);
    }
    payment.status = 'SUCCEEDED';
    appendAuditLog(
      db,
      'webhook@payment-gateway',
      'PAYMENT_VERIFIED',
      'order',
      order.orderNumber,
      `Verified ${payment.provider} (${payment.mode}) payment ${payment.transactionReference}`
    );
  } else if (params.eventType === 'payment.failed') {
    if (order.paymentStatus !== 'PAID') {
      order.paymentStatus = 'FAILED';
      order.updatedAt = now;
    }
    payment.status = 'FAILED';
    payment.failureReason = params.failureReason || 'Card authorization declined';
  } else if (params.eventType === 'payment.cancelled') {
    if (order.paymentStatus !== 'PAID') {
      order.paymentStatus = 'CANCELLED';
      order.fulfillmentStatus = 'CANCELLED';
      order.updatedAt = now;
    }
    payment.status = 'CANCELLED';
  } else {
    payment.status = 'PENDING';
  }

  saveDb(db);
  return { duplicate: false, order, payment };
}

export async function issuePaymentRefund(params: {
  paymentId: string;
  amountMinor: number;
  reason: string;
  adminEmail: string;
}): Promise<{ ok: boolean; error?: string; refundId?: string }> {
  const db = getDb();
  const payment = db.payments.find((p) => p.id === params.paymentId);
  if (!payment) return { ok: false, error: 'Payment record not found.' };
  if (payment.status !== 'SUCCEEDED' && payment.status !== 'PARTIALLY_REFUNDED') {
    return { ok: false, error: 'Only succeeded payments can be refunded.' };
  }

  const existingRefunded = db.refunds
    .filter((r) => r.paymentId === payment.id)
    .reduce((sum, r) => sum + r.amountMinor, 0);
  const remaining = payment.amountMinor - existingRefunded;

  if (params.amountMinor <= 0 || params.amountMinor > remaining) {
    return { ok: false, error: `Invalid refund amount. Maximum refundable: ${remaining}.` };
  }

  const order = db.orders.find((o) => o.id === payment.orderId);
  if (!order) return { ok: false, error: 'Associated order not found.' };

  let providerRefundId = `re_test_${crypto.randomBytes(6).toString('hex')}`;

  if (payment.provider === 'stripe') {
    const stripe = getStripeClient();
    if (stripe) {
      try {
        const session = await stripe.checkout.sessions.retrieve(payment.providerSessionId);
        if (typeof session.payment_intent === 'string') {
          const refund = await stripe.refunds.create({
            payment_intent: session.payment_intent,
            amount: params.amountMinor,
            reason: 'requested_by_customer',
          });
          providerRefundId = refund.id;
        }
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Stripe refund failed.',
        };
      }
    }
  }

  const refundRecord = {
    id: `ref-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    paymentId: payment.id,
    orderId: order.id,
    amountMinor: params.amountMinor,
    currency: payment.currency,
    reason: params.reason,
    providerRefundId,
    createdByEmail: params.adminEmail,
    createdAt: new Date().toISOString(),
  };

  db.refunds.unshift(refundRecord);
  const newRefundedTotal = existingRefunded + params.amountMinor;
  const isFullRefund = newRefundedTotal >= payment.amountMinor;

  payment.status = isFullRefund ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
  payment.updatedAt = new Date().toISOString();

  order.paymentStatus = isFullRefund ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
  if (isFullRefund) {
    order.fulfillmentStatus = 'CANCELLED';
  }
  order.updatedAt = new Date().toISOString();

  appendAuditLog(
    db,
    params.adminEmail,
    'REFUND_ISSUED',
    'order',
    order.orderNumber,
    `Refunded ${formatMinorCurrency(params.amountMinor, payment.currency)} (${providerRefundId}). Reason: ${params.reason}`
  );
  saveDb(db);
  return { ok: true, refundId: refundRecord.id };
}
