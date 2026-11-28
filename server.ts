import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import Stripe from 'stripe';
import type { Currency, Language, LegalPage, Order, Product } from './shared/types.ts';
import { convertMinorAmount, fetchLiveExchangeRatesFromEur, getCurrencyDecimals } from './server/currency.ts';
import { appendAuditLog, getDb, saveDb } from './server/db.ts';
import {
  applyVerifiedPaymentOutcome,
  buildSignedTestWebhook,
  createPaymentSessionForOrder,
  getPaymentCapabilities,
  issuePaymentRefund,
} from './server/payments.ts';
import { calculateServerQuote, type CartInputItem } from './server/pricing.ts';
import {
  createRateLimiter,
  hashPassword,
  optionalAuth,
  requireAdmin,
  requireAuth,
  signAuthToken,
  verifyPassword,
  verifyTestWebhookSignature,
  type AuthenticatedRequest,
} from './server/security.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const UPLOADS_DIR = path.resolve(process.cwd(), '.data', 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Track checkout idempotency keys in memory + order references
const checkoutIdempotencyMap = new Map<string, { orderNumber: string; sessionId: string; checkoutUrl: string }>();

function safeText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 180;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Stripe webhook requires raw Buffer body before express.json()
  app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();

    if (!webhookSecret || !stripeKey || typeof sig !== 'string') {
      res.status(400).json({ error: 'Stripe webhook configuration or signature missing.' });
      return;
    }

    try {
      const stripe = new Stripe(stripeKey);
      const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        applyVerifiedPaymentOutcome({
          eventId: event.id,
          eventType: 'payment.succeeded',
          sessionId: session.id,
        });
      } else if (event.type === 'checkout.session.expired') {
        const session = event.data.object as Stripe.Checkout.Session;
        applyVerifiedPaymentOutcome({
          eventId: event.id,
          eventType: 'payment.cancelled',
          sessionId: session.id,
        });
      } else if (event.type === 'payment_intent.payment_failed') {
        const pi = event.data.object as Stripe.PaymentIntent;
        const db = getDb();
        const payment = db.payments.find((p) => p.transactionReference === pi.metadata?.transactionReference);
        if (payment) {
          applyVerifiedPaymentOutcome({
            eventId: event.id,
            eventType: 'payment.failed',
            sessionId: payment.providerSessionId,
            failureReason: pi.last_payment_error?.message || 'Payment declined',
          });
        }
      }
      res.json({ received: true });
    } catch (err) {
      console.error('Stripe webhook verification failed:', err);
      res.status(400).json({ error: 'Invalid webhook signature' });
    }
  });

  // Signed test-mode payment webhook endpoint
  app.post(
    '/api/webhooks/payment',
    createRateLimiter('webhook', 60, 60_000),
    express.raw({ type: 'application/json' }),
    (req, res) => {
      const sig = req.headers['x-oroverde-signature'];
      const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body || {});
      if (typeof sig !== 'string' || !verifyTestWebhookSignature(rawBody, sig)) {
        res.status(401).json({ error: 'Invalid webhook signature' });
        return;
      }
      try {
        const parsed = JSON.parse(rawBody) as {
          eventId: string;
          eventType: 'payment.succeeded' | 'payment.failed' | 'payment.cancelled' | 'payment.pending';
          sessionId: string;
          failureReason?: string;
        };
        const result = applyVerifiedPaymentOutcome(parsed);
        res.json({ received: true, duplicate: result.duplicate, paymentStatus: result.order?.paymentStatus || null });
      } catch {
        res.status(400).json({ error: 'Malformed webhook payload' });
      }
    }
  );

  app.use(express.json({ limit: '6mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // SEO Endpoints
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const db = getDb();
    const langs: Language[] = ['fr', 'ar', 'en'];
    const staticPaths = ['', '/shop', '/story', '/contact', '/track'];
    const urls: string[] = [];

    for (const lang of langs) {
      for (const p of staticPaths) {
        urls.push(`${baseUrl}/${lang}${p}`);
      }
      for (const prod of db.products.filter((pr) => pr.isActive)) {
        urls.push(`${baseUrl}/${lang}/product/${prod.slug}`);
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Public Bootstrap
  app.get('/api/bootstrap', (_req, res) => {
    const db = getDb();
    res.json({
      categories: db.categories,
      products: db.products.filter((p) => p.isActive),
      exchangeRates: db.exchangeRates,
      shippingZones: db.shippingZones.filter((z) => z.isEnabled),
      siteSettings: db.siteSettings,
      legalPages: db.legalPages,
      paymentCapabilities: getPaymentCapabilities(),
    });
  });

  app.get('/api/products/:slug', (req, res) => {
    const db = getDb();
    const product = db.products.find((p) => p.slug === req.params.slug && p.isActive);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json({ product });
  });

  // Authoritative Server Quote
  app.post('/api/checkout/quote', (req, res) => {
    const db = getDb();
    const body = req.body as {
      items?: CartInputItem[];
      countryCode?: string;
      currency?: Currency;
      language?: Language;
      shippingMethodId?: string;
      couponCode?: string;
    };
    const currency: Currency = ['CAD', 'TND', 'EUR', 'USD'].includes(body.currency || '')
      ? (body.currency as Currency)
      : 'EUR';
    const language: Language = ['fr', 'ar', 'en'].includes(body.language || '')
      ? (body.language as Language)
      : 'fr';

    const quote = calculateServerQuote(db, {
      items: body.items || [],
      countryCode: safeText(body.countryCode || 'FR', 4),
      currency,
      language,
      shippingMethodId: safeText(body.shippingMethodId, 64),
      couponCode: safeText(body.couponCode, 40),
    });

    res.json(quote);
  });

  // Create Order + Payment Session
  app.post(
    '/api/checkout/session',
    createRateLimiter('checkout', 20, 60_000),
    optionalAuth,
    async (req: AuthenticatedRequest, res) => {
      try {
        const db = getDb();
        const body = req.body as {
          idempotencyKey?: string;
          items?: CartInputItem[];
          customerName?: string;
          customerEmail?: string;
          customerPhone?: string;
          countryCode?: string;
          city?: string;
          postalCode?: string;
          addressLine?: string;
          billingAddress?: string;
          currency?: Currency;
          language?: Language;
          shippingMethodId?: string;
          couponCode?: string;
          createAccount?: boolean;
          accountPassword?: string;
        };

        const idempotencyKey = safeText(body.idempotencyKey, 80);
        if (idempotencyKey && checkoutIdempotencyMap.has(idempotencyKey)) {
          res.json(checkoutIdempotencyMap.get(idempotencyKey));
          return;
        }

        const customerName = safeText(body.customerName, 120);
        const customerEmail = safeText(body.customerEmail, 180).toLowerCase();
        const customerPhone = safeText(body.customerPhone, 40);
        const countryCode = safeText(body.countryCode, 4).toUpperCase();
        const city = safeText(body.city, 80);
        const postalCode = safeText(body.postalCode, 30);
        const addressLine = safeText(body.addressLine, 240);
        const billingAddress = safeText(body.billingAddress, 240) || addressLine;

        if (!customerName || !isValidEmail(customerEmail) || !customerPhone || !countryCode || !city || !postalCode || !addressLine) {
          res.status(400).json({ error: 'All required delivery and contact fields must be completed accurately.' });
          return;
        }

        const currency: Currency = ['CAD', 'TND', 'EUR', 'USD'].includes(body.currency || '')
          ? (body.currency as Currency)
          : 'EUR';
        const language: Language = ['fr', 'ar', 'en'].includes(body.language || '')
          ? (body.language as Language)
          : 'fr';

        const quote = calculateServerQuote(db, {
          items: body.items || [],
          countryCode,
          currency,
          language,
          shippingMethodId: safeText(body.shippingMethodId, 64),
          couponCode: safeText(body.couponCode, 40),
        });

        if (!quote.valid || !quote.selectedMethod) {
          res.status(400).json({ error: quote.error || 'Unable to validate order items or destination.' });
          return;
        }

        // Optional customer account creation during checkout
        let linkedUserId: string | null = req.authUser?.userId || null;
        let issuedToken: string | null = null;
        if (!linkedUserId && body.createAccount && body.accountPassword && body.accountPassword.length >= 8) {
          const existing = db.users.find((u) => u.email === customerEmail);
          if (!existing) {
            const userId = `usr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
            const now = new Date().toISOString();
            db.users.push({
              id: userId,
              email: customerEmail,
              passwordHash: hashPassword(body.accountPassword),
              role: 'customer',
              isActive: true,
              createdAt: now,
              updatedAt: now,
            });
            db.customerProfiles.push({
              userId,
              fullName: customerName,
              phone: customerPhone,
              preferredLanguage: language,
              preferredCurrency: currency,
              updatedAt: now,
            });
            linkedUserId = userId;
            issuedToken = signAuthToken({ userId, email: customerEmail, role: 'customer' });
          }
        }

        const now = new Date().toISOString();
        const orderNumber = `OV-${new Date().getFullYear()}-${String(db.orders.length + 1001).padStart(4, '0')}`;
        const orderId = `ord-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

        const order: Order = {
          id: orderId,
          orderNumber,
          userId: linkedUserId,
          customerEmail,
          customerName,
          customerPhone,
          language,
          currency,
          shippingCountry: countryCode,
          shippingCity: city,
          shippingPostalCode: postalCode,
          shippingAddress: addressLine,
          billingAddress,
          shippingMethodId: quote.selectedMethod.id,
          shippingMethodName: quote.selectedMethod.name[language] || quote.selectedMethod.name.fr,
          subtotalMinor: quote.subtotalMinor,
          discountMinor: quote.discountMinor,
          shippingMinor: quote.shippingMinor,
          taxMinor: quote.taxMinor,
          totalMinor: quote.totalMinor,
          couponCode: quote.couponCode,
          paymentStatus: 'PENDING',
          fulfillmentStatus: 'AWAITING_PAYMENT',
          shippingCarrier: quote.selectedMethod.carrierName,
          trackingNumber: '',
          items: quote.items,
          createdAt: now,
          updatedAt: now,
        };

        db.orders.unshift(order);
        saveDb(db);

        const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
        const paymentSession = await createPaymentSessionForOrder({
          order,
          payableCurrency: quote.payableCurrency,
          payableAmountMinor: quote.payableTotalMinor,
          baseUrl,
        });

        const payload = {
          orderNumber: order.orderNumber,
          orderId: order.id,
          sessionId: paymentSession.sessionId,
          provider: paymentSession.provider,
          mode: paymentSession.mode,
          checkoutUrl: paymentSession.checkoutUrl,
          transactionReference: paymentSession.transactionReference,
          payableCurrency: quote.payableCurrency,
          payableAmountMinor: quote.payableTotalMinor,
          authToken: issuedToken,
        };

        if (idempotencyKey) {
          checkoutIdempotencyMap.set(idempotencyKey, {
            orderNumber: payload.orderNumber,
            sessionId: payload.sessionId,
            checkoutUrl: payload.checkoutUrl,
          });
        }

        res.json(payload);
      } catch (err) {
        console.error('Checkout error:', err);
        res.status(500).json({ error: 'Unable to initialize checkout session.' });
      }
    }
  );

  // Hosted Test Mode Payment Gateway Session Read & Completion
  app.get('/api/payment-session/:sessionId', (req, res) => {
    const db = getDb();
    const payment = db.payments.find((p) => p.providerSessionId === req.params.sessionId);
    if (!payment) {
      res.status(404).json({ error: 'Payment session not found' });
      return;
    }
    const order = db.orders.find((o) => o.id === payment.orderId);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json({
      payment: {
        id: payment.id,
        sessionId: payment.providerSessionId,
        transactionReference: payment.transactionReference,
        currency: payment.currency,
        amountMinor: payment.amountMinor,
        status: payment.status,
        mode: payment.mode,
        provider: payment.provider,
      },
      order: {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        currency: order.currency,
        totalMinor: order.totalMinor,
        paymentStatus: order.paymentStatus,
        shippingCountry: order.shippingCountry,
        shippingCity: order.shippingCity,
      },
      capabilities: getPaymentCapabilities(),
    });
  });

  app.post('/api/payment-session/:sessionId/complete', createRateLimiter('payment_sim', 30, 60_000), (req, res) => {
    const db = getDb();
    const payment = db.payments.find((p) => p.providerSessionId === req.params.sessionId);
    if (!payment) {
      res.status(404).json({ error: 'Payment session not found' });
      return;
    }
    if (payment.mode !== 'TEST_MODE') {
      res.status(403).json({ error: 'Simulated completion is only allowed in TEST_MODE.' });
      return;
    }

    const action = (req.body as { outcome?: string })?.outcome;
    const eventType =
      action === 'succeeded'
        ? 'payment.succeeded'
        : action === 'failed'
          ? 'payment.failed'
          : action === 'cancelled'
            ? 'payment.cancelled'
            : 'payment.pending';

    const eventPayload = {
      eventId: `evt_test_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      eventType,
      sessionId: payment.providerSessionId,
      orderId: payment.orderId,
      failureReason: action === 'failed' ? 'Test Mode: Card declined by issuing bank simulation' : undefined,
    } as const;

    const { bodyString, signature } = buildSignedTestWebhook(eventPayload);
    if (!verifyTestWebhookSignature(bodyString, signature)) {
      res.status(500).json({ error: 'Webhook signature check failed' });
      return;
    }

    const result = applyVerifiedPaymentOutcome(eventPayload);
    res.json({
      ok: true,
      orderNumber: result.order?.orderNumber,
      paymentStatus: result.order?.paymentStatus,
      fulfillmentStatus: result.order?.fulfillmentStatus,
      transactionReference: result.payment?.transactionReference,
    });
  });

  // Order Tracking (protected by matching email OR authenticated owner/admin)
  app.get('/api/orders/track/:orderNumber', optionalAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const order = db.orders.find((o) => o.orderNumber.toUpperCase() === req.params.orderNumber.toUpperCase());
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const emailQuery = safeText(req.query.email, 180).toLowerCase();
    const isAdmin = req.authUser?.role === 'admin';
    const isOwner =
      Boolean(req.authUser) &&
      (order.userId === req.authUser?.userId || order.customerEmail === req.authUser?.email);
    const hasEmailMatch = Boolean(emailQuery) && emailQuery === order.customerEmail.toLowerCase();

    if (!isAdmin && !isOwner && !hasEmailMatch) {
      res.status(403).json({ error: 'Please provide the order email address or sign in to view order details.' });
      return;
    }

    const payments = db.payments.filter((p) => p.orderId === order.id);
    const refunds = db.refunds.filter((r) => r.orderId === order.id);
    res.json({ order, payments, refunds });
  });

  // Contact & Newsletter
  app.post('/api/contact', createRateLimiter('contact', 10, 60_000), async (req, res) => {
    const body = req.body as {
      name?: string;
      email?: string;
      phone?: string;
      subject?: string;
      message?: string;
      language?: Language;
    };
    const name = safeText(body.name, 100);
    const email = safeText(body.email, 180).toLowerCase();
    const phone = safeText(body.phone, 40);
    const subject = safeText(body.subject, 160) || 'General Inquiry';
    const message = safeText(body.message, 2000);
    if (!name || !isValidEmail(email) || !message) {
      res.status(400).json({ error: 'Name, valid email, and message are required.' });
      return;
    }

    const db = getDb();
    const contactMessage = {
      id: `msg-${Date.now()}`,
      name,
      email,
      phone,
      subject,
      message,
      language: ['fr', 'ar', 'en'].includes(body.language || '') ? (body.language as Language) : 'fr',
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    db.contactMessages.unshift(contactMessage);
    saveDb(db);

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.CONTACT_EMAIL_FROM?.trim();
    const to = process.env.CONTACT_EMAIL_TO?.trim() || db.siteSettings.email?.trim();
    if (!apiKey || !from || !to) {
      console.error('Contact email is saved but delivery is not configured. Set RESEND_API_KEY, CONTACT_EMAIL_FROM, and CONTACT_EMAIL_TO.');
      res.status(503).json({ error: 'Your message was saved, but email delivery is not configured yet. Please contact us by phone or WhatsApp.' });
      return;
    }

    try {
      const emailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: email,
          subject: `Oro Verde — Contact: ${subject}`,
          text: [
            `Name: ${name}`,
            `Email: ${email}`,
            `Phone: ${phone || 'Not provided'}`,
            `Subject: ${subject}`,
            '',
            message,
          ].join('\\n'),
        }),
        signal: AbortSignal.timeout(12_000),
      });
      if (!emailResponse.ok) {
        const providerError = await emailResponse.text();
        console.error('Resend contact email failed:', emailResponse.status, providerError.slice(0, 1000));
        res.status(502).json({ error: 'Your message was saved, but the email could not be delivered. Please try again later or contact us by phone or WhatsApp.' });
        return;
      }
      const delivery = (await emailResponse.json()) as { id?: string };
      console.info('Contact email accepted by Resend:', delivery.id || 'ID unavailable');
      res.json({ ok: true, emailAccepted: true });
    } catch (err) {
      console.error('Resend contact email request failed:', err);
      res.status(502).json({ error: 'Your message was saved, but the email service could not be reached. Please try again later or contact us by phone or WhatsApp.' });
    }
  });

  app.post('/api/newsletter', createRateLimiter('newsletter', 15, 60_000), (req, res) => {
    const body = req.body as { email?: string; language?: Language };
    const email = safeText(body.email, 180).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const db = getDb();
    if (!db.newsletterSubscribers.some((s) => s.email === email)) {
      db.newsletterSubscribers.unshift({
        id: `sub-${Date.now()}`,
        email,
        language: ['fr', 'ar', 'en'].includes(body.language || '') ? (body.language as Language) : 'fr',
        createdAt: new Date().toISOString(),
      });
      saveDb(db);
    }
    res.json({ ok: true });
  });

  // Customer Auth Routes
  app.post('/api/auth/register', createRateLimiter('auth', 15, 60_000), (req, res) => {
    const body = req.body as {
      email?: string;
      password?: string;
      fullName?: string;
      phone?: string;
      language?: Language;
      currency?: Currency;
    };
    const email = safeText(body.email, 180).toLowerCase();
    const password = body.password || '';
    const fullName = safeText(body.fullName, 120);
    if (!isValidEmail(email) || password.length < 8 || !fullName) {
      res.status(400).json({ error: 'Valid email, full name, and password (min 8 characters) are required.' });
      return;
    }

    const db = getDb();
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const now = new Date().toISOString();
    const userId = `usr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    db.users.push({
      id: userId,
      email,
      passwordHash: hashPassword(password),
      role: 'customer',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    const profile = {
      userId,
      fullName,
      phone: safeText(body.phone, 40),
      preferredLanguage: (['fr', 'ar', 'en'].includes(body.language || '') ? body.language : 'fr') as Language,
      preferredCurrency: (['CAD', 'TND', 'EUR', 'USD'].includes(body.currency || '') ? body.currency : 'EUR') as Currency,
      updatedAt: now,
    };
    db.customerProfiles.push(profile);

    // Link past guest orders with matching email
    for (const ord of db.orders) {
      if (!ord.userId && ord.customerEmail.toLowerCase() === email) {
        ord.userId = userId;
      }
    }

    saveDb(db);
    const token = signAuthToken({ userId, email, role: 'customer' });
    res.json({ token, user: { id: userId, email, role: 'customer' }, profile });
  });

  app.post('/api/auth/login', createRateLimiter('auth', 20, 60_000), (req, res) => {
    const body = req.body as { email?: string; password?: string };
    const email = safeText(body.email, 180).toLowerCase();
    const password = body.password || '';
    const db = getDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const profile = db.customerProfiles.find((p) => p.userId === user.id) || null;
    const token = signAuthToken({ userId: user.id, email: user.email, role: user.role });
    res.json({ token, user: { id: user.id, email: user.email, role: user.role }, profile });
  });

  app.post('/api/auth/password-reset/request', createRateLimiter('auth_reset', 8, 60_000), (req, res) => {
    const email = safeText((req.body as { email?: string })?.email, 180).toLowerCase();
    const db = getDb();
    const user = db.users.find((u) => u.email === email);
    if (!user) {
      // Do not reveal account existence
      res.json({ ok: true });
      return;
    }
    const resetCode = crypto.randomBytes(4).toString('hex').toUpperCase();
    user.resetTokenHash = hashPassword(resetCode);
    user.resetTokenExpiresAt = Date.now() + 15 * 60 * 1000;
    db.emailLogs.unshift({
      id: `eml-${Date.now()}`,
      toEmail: email,
      language: 'fr',
      subject: 'Oro Verde Password Reset Code',
      bodySummary: `Your verification code is ${resetCode} (valid 15 minutes).`,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({ ok: true, testModeResetCode: resetCode });
  });

  app.post('/api/auth/password-reset/confirm', createRateLimiter('auth_reset', 10, 60_000), (req, res) => {
    const body = req.body as { email?: string; code?: string; newPassword?: string };
    const email = safeText(body.email, 180).toLowerCase();
    const code = safeText(body.code, 20).toUpperCase();
    const newPassword = body.newPassword || '';
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    const db = getDb();
    const user = db.users.find((u) => u.email === email);
    if (
      !user ||
      !user.resetTokenHash ||
      !user.resetTokenExpiresAt ||
      user.resetTokenExpiresAt < Date.now() ||
      !verifyPassword(code, user.resetTokenHash)
    ) {
      res.status(400).json({ error: 'Invalid or expired reset code.' });
      return;
    }
    user.passwordHash = hashPassword(newPassword);
    user.resetTokenHash = null;
    user.resetTokenExpiresAt = null;
    user.updatedAt = new Date().toISOString();
    saveDb(db);
    res.json({ ok: true });
  });

  // Customer Protected Account Routes
  app.get('/api/account/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.authUser?.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const profile = db.customerProfiles.find((p) => p.userId === user.id) || null;
    const addresses = db.addresses.filter((a) => a.userId === user.id);
    const orders = db.orders.filter(
      (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    const supportRequests = db.supportRequests.filter((s) => s.userId === user.id);
    res.json({
      user: { id: user.id, email: user.email, role: user.role },
      profile,
      addresses,
      orders,
      supportRequests,
    });
  });

  app.put('/api/account/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body as {
      fullName?: string;
      phone?: string;
      preferredLanguage?: Language;
      preferredCurrency?: Currency;
    };
    const userId = req.authUser!.userId;
    let profile = db.customerProfiles.find((p) => p.userId === userId);
    if (!profile) {
      profile = {
        userId,
        fullName: safeText(body.fullName, 120) || req.authUser!.email,
        phone: safeText(body.phone, 40),
        preferredLanguage: 'fr',
        preferredCurrency: 'EUR',
        updatedAt: new Date().toISOString(),
      };
      db.customerProfiles.push(profile);
    } else {
      if (body.fullName) profile.fullName = safeText(body.fullName, 120);
      if (body.phone !== undefined) profile.phone = safeText(body.phone, 40);
      if (body.preferredLanguage && ['fr', 'ar', 'en'].includes(body.preferredLanguage)) {
        profile.preferredLanguage = body.preferredLanguage;
      }
      if (body.preferredCurrency && ['CAD', 'TND', 'EUR', 'USD'].includes(body.preferredCurrency)) {
        profile.preferredCurrency = body.preferredCurrency;
      }
      profile.updatedAt = new Date().toISOString();
    }
    saveDb(db);
    res.json({ profile });
  });

  app.post('/api/account/addresses', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body as {
      label?: string;
      recipientName?: string;
      phone?: string;
      countryCode?: string;
      city?: string;
      postalCode?: string;
      addressLine?: string;
    };
    if (!body.recipientName || !body.countryCode || !body.city || !body.addressLine) {
      res.status(400).json({ error: 'Recipient name, country, city, and street address are required.' });
      return;
    }
    const addr = {
      id: `adr-${Date.now()}`,
      userId: req.authUser!.userId,
      label: safeText(body.label, 40) || 'Delivery',
      recipientName: safeText(body.recipientName, 120),
      phone: safeText(body.phone, 40),
      countryCode: safeText(body.countryCode, 4).toUpperCase(),
      city: safeText(body.city, 80),
      postalCode: safeText(body.postalCode, 30),
      addressLine: safeText(body.addressLine, 240),
      isDefault: db.addresses.filter((a) => a.userId === req.authUser!.userId).length === 0,
    };
    db.addresses.push(addr);
    saveDb(db);
    res.json({ address: addr });
  });

  app.delete('/api/account/addresses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    db.addresses = db.addresses.filter(
      (a) => !(a.id === req.params.id && a.userId === req.authUser!.userId)
    );
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/account/support', requireAuth, (req: AuthenticatedRequest, res) => {
    const body = req.body as { orderNumber?: string; message?: string };
    const message = safeText(body.message, 1500);
    if (!message) {
      res.status(400).json({ error: 'Support message is required.' });
      return;
    }
    const db = getDb();
    const item = {
      id: `sup-${Date.now()}`,
      userId: req.authUser!.userId,
      orderNumber: safeText(body.orderNumber, 40) || 'GENERAL',
      message,
      status: 'open' as const,
      createdAt: new Date().toISOString(),
    };
    db.supportRequests.unshift(item);
    saveDb(db);
    res.json({ supportRequest: item });
  });

  // Admin Auth & First-Run Bootstrap
  app.get('/api/admin/auth-status', (_req, res) => {
    const db = getDb();
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const hasClaimedAdmin = Boolean(db.adminClaimedHash) || db.users.some((u) => u.role === 'admin');
    res.json({
      requiresFirstRunClaim: !envPasscodeSet && !hasClaimedAdmin,
      envPasscodeConfigured: envPasscodeSet,
    });
  });

  app.post('/api/admin/claim', createRateLimiter('admin_auth', 10, 60_000), (req, res) => {
    const db = getDb();
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    if (envPasscodeSet || db.adminClaimedHash || db.users.some((u) => u.role === 'admin')) {
      res.status(409).json({ error: 'Administrator access is already configured.' });
      return;
    }
    const body = req.body as { email?: string; password?: string };
    const email = safeText(body.email, 180).toLowerCase() || 'admin@oroverde-mill.example';
    const password = body.password || '';
    if (!isValidEmail(email) || password.length < 8) {
      res.status(400).json({ error: 'Valid admin email and password (min 8 characters) are required.' });
      return;
    }
    const now = new Date().toISOString();
    const userId = `adm-${Date.now()}`;
    const pwHash = hashPassword(password);
    db.adminClaimedHash = pwHash;
    db.users.push({
      id: userId,
      email,
      passwordHash: pwHash,
      role: 'admin',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    appendAuditLog(db, email, 'ADMIN_CLAIMED', 'system', userId, 'First-run administrator account initialized.');
    saveDb(db);
    const token = signAuthToken({ userId, email, role: 'admin' });
    res.json({ token, user: { id: userId, email, role: 'admin' } });
  });

  app.post('/api/admin/login', createRateLimiter('admin_auth', 15, 60_000), (req, res) => {
    const db = getDb();
    const body = req.body as { email?: string; password?: string };
    const email = safeText(body.email, 180).toLowerCase();
    const password = body.password || '';

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPasscode);
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        const adminEmail = email || 'admin@oroverde-mill.example';
        let adminUser = db.users.find((u) => u.role === 'admin');
        if (!adminUser) {
          adminUser = {
            id: `adm-env-${Date.now()}`,
            email: adminEmail,
            passwordHash: hashPassword(envPasscode),
            role: 'admin',
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          db.users.push(adminUser);
          saveDb(db);
        }
        const token = signAuthToken({ userId: adminUser.id, email: adminUser.email, role: 'admin' });
        res.json({ token, user: { id: adminUser.id, email: adminUser.email, role: 'admin' } });
        return;
      }
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const adminUser = db.users.find(
      (u) => u.role === 'admin' && (!email || u.email.toLowerCase() === email)
    );
    if (!adminUser || !verifyPassword(password, adminUser.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }
    const token = signAuthToken({ userId: adminUser.id, email: adminUser.email, role: 'admin' });
    res.json({ token, user: { id: adminUser.id, email: adminUser.email, role: 'admin' } });
  });

  // Admin Dashboard Data & Analytics
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const db = getDb();

    const paidOrders = db.orders.filter((o) => o.paymentStatus === 'PAID');
    const pendingOrders = db.orders.filter((o) => o.paymentStatus === 'PENDING');
    const cancelledOrders = db.orders.filter((o) => o.paymentStatus === 'CANCELLED' || o.fulfillmentStatus === 'CANCELLED');

    const totalSalesEurMinor = paidOrders.reduce(
      (sum, o) => sum + convertMinorAmount(o.totalMinor, o.currency, 'EUR', db.exchangeRates),
      0
    );

    const salesByCurrency: Record<Currency, number> = { CAD: 0, TND: 0, EUR: 0, USD: 0 };
    const salesByCountry: Record<string, { count: number; totalEurMinor: number }> = {};
    const monthlySales: Record<string, number> = {};

    for (const o of paidOrders) {
      salesByCurrency[o.currency] = (salesByCurrency[o.currency] || 0) + o.totalMinor;
      const eurVal = convertMinorAmount(o.totalMinor, o.currency, 'EUR', db.exchangeRates);
      if (!salesByCountry[o.shippingCountry]) {
        salesByCountry[o.shippingCountry] = { count: 0, totalEurMinor: 0 };
      }
      salesByCountry[o.shippingCountry].count += 1;
      salesByCountry[o.shippingCountry].totalEurMinor += eurVal;
      const monthKey = o.createdAt.slice(0, 7);
      monthlySales[monthKey] = (monthlySales[monthKey] || 0) + eurVal;
    }

    let productsInStock = 0;
    let lowStockVariants = 0;
    for (const p of db.products) {
      if (!p.isActive) continue;
      if (p.variants.some((v) => v.isActive && v.stockQuantity > 0)) productsInStock += 1;
      for (const v of p.variants) {
        if (v.isActive && v.stockQuantity <= v.lowStockThreshold) lowStockVariants += 1;
      }
    }

    const customers = db.users
      .filter((u) => u.role === 'customer')
      .map((u) => {
        const profile = db.customerProfiles.find((p) => p.userId === u.id);
        const orderCount = db.orders.filter((o) => o.userId === u.id || o.customerEmail === u.email).length;
        return {
          id: u.id,
          email: u.email,
          role: u.role,
          isActive: u.isActive,
          fullName: profile?.fullName || u.email,
          phone: profile?.phone || '',
          orderCount,
          createdAt: u.createdAt,
        };
      });

    res.json({
      stats: {
        totalSalesEurMinor,
        totalOrders: db.orders.length,
        paidOrders: paidOrders.length,
        pendingPayments: pendingOrders.length,
        cancelledOrders: cancelledOrders.length,
        totalCustomers: customers.length,
        productsInStock,
        lowStockVariants,
        salesByCurrency,
        salesByCountry,
        monthlySales,
      },
      categories: db.categories,
      products: db.products,
      orders: db.orders,
      payments: db.payments,
      refunds: db.refunds,
      customers,
      shippingZones: db.shippingZones,
      exchangeRates: db.exchangeRates,
      coupons: db.coupons,
      legalPages: db.legalPages,
      siteSettings: db.siteSettings,
      contactMessages: db.contactMessages,
      newsletterSubscribers: db.newsletterSubscribers,
      supportRequests: db.supportRequests,
      emailLogs: db.emailLogs.slice(0, 50),
      auditLogs: db.auditLogs.slice(0, 100),
      paymentCapabilities: getPaymentCapabilities(),
    });
  });

  // Admin Image Upload (base64 -> safe .data/uploads/ file)
  app.post('/api/admin/upload', requireAdmin, (req: AuthenticatedRequest, res) => {
    const body = req.body as { filename?: string; dataUrl?: string };
    const dataUrl = body.dataUrl || '';
    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Unsupported image format. Use JPEG, PNG, or WebP.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 4 MB.' });
      return;
    }
    const safeName = `prod-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path' });
      return;
    }
    fs.writeFileSync(resolved, buf);
    const db = getDb();
    appendAuditLog(db, req.authUser!.email, 'IMAGE_UPLOADED', 'media', safeName, 'Uploaded product image');
    saveDb(db);
    res.json({ url: `/uploads/${safeName}` });
  });

  // Admin Product CRUD
  app.post('/api/admin/products', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const input = req.body as Product;
    if (!input.slug || !input.categoryId || !input.translations?.fr?.name) {
      res.status(400).json({ error: 'Slug, category, and French product name are required.' });
      return;
    }
    const now = new Date().toISOString();
    const newProd: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    db.products.unshift(newProd);
    appendAuditLog(db, req.authUser!.email, 'PRODUCT_CREATED', 'product', newProd.id, newProd.translations.fr.name);
    saveDb(db);
    res.json({ product: newProd });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const updated: Product = {
      ...db.products[idx],
      ...(req.body as Partial<Product>),
      id: db.products[idx].id,
      updatedAt: new Date().toISOString(),
    };
    db.products[idx] = updated;
    appendAuditLog(db, req.authUser!.email, 'PRODUCT_UPDATED', 'product', updated.id, updated.translations.fr.name);
    saveDb(db);
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const prod = db.products.find((p) => p.id === req.params.id);
    if (!prod) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    prod.isActive = false;
    prod.updatedAt = new Date().toISOString();
    appendAuditLog(db, req.authUser!.email, 'PRODUCT_DEACTIVATED', 'product', prod.id, prod.translations.fr.name);
    saveDb(db);
    res.json({ ok: true });
  });

  // Admin Order Fulfillment (strictly forbids marking unpaid order as paid directly)
  app.put('/api/admin/orders/:id/fulfillment', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    const body = req.body as {
      fulfillmentStatus?: Order['fulfillmentStatus'];
      shippingCarrier?: string;
      trackingNumber?: string;
    };

    if (
      (body.fulfillmentStatus === 'SHIPPED' || body.fulfillmentStatus === 'DELIVERED') &&
      order.paymentStatus !== 'PAID'
    ) {
      res.status(400).json({
        error: 'Cannot mark an unpaid order as Shipped or Delivered without a verified payment transaction.',
      });
      return;
    }

    if (body.fulfillmentStatus) order.fulfillmentStatus = body.fulfillmentStatus;
    if (body.shippingCarrier !== undefined) order.shippingCarrier = safeText(body.shippingCarrier, 80);
    if (body.trackingNumber !== undefined) order.trackingNumber = safeText(body.trackingNumber, 80);
    order.updatedAt = new Date().toISOString();

    appendAuditLog(
      db,
      req.authUser!.email,
      'ORDER_FULFILLMENT_UPDATED',
      'order',
      order.orderNumber,
      `Status: ${order.fulfillmentStatus}, Tracking: ${order.trackingNumber || 'none'}`
    );
    saveDb(db);
    res.json({ order });
  });

  // Audited Manual Payment Reconciliation (never silent override)
  app.post('/api/admin/orders/:id/reconcile', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    const body = req.body as { reference?: string; reason?: string };
    const reference = safeText(body.reference, 100);
    const reason = safeText(body.reason, 300);
    if (!reference || !reason) {
      res.status(400).json({ error: 'Verified bank/gateway transaction reference and audit reason are required.' });
      return;
    }
    if (order.paymentStatus === 'PAID') {
      res.status(400).json({ error: 'Order is already marked PAID.' });
      return;
    }

    for (const item of order.items) {
      const product = db.products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      if (variant) variant.stockQuantity = Math.max(0, variant.stockQuantity - item.quantity);
    }

    const now = new Date().toISOString();
    order.paymentStatus = 'PAID';
    order.fulfillmentStatus = 'PREPARING';
    order.updatedAt = now;

    db.payments.unshift({
      id: `pay-rec-${Date.now()}`,
      orderId: order.id,
      orderNumber: order.orderNumber,
      provider: 'manual_reconciliation',
      providerSessionId: reference,
      transactionReference: reference,
      currency: order.currency,
      amountMinor: order.totalMinor,
      status: 'SUCCEEDED',
      mode: 'TEST_MODE',
      processedEventIds: [`reconcile_${reference}`],
      createdAt: now,
      updatedAt: now,
    });

    appendAuditLog(
      db,
      req.authUser!.email,
      'MANUAL_PAYMENT_RECONCILIATION',
      'order',
      order.orderNumber,
      `Ref: ${reference}. Reason: ${reason}`
    );
    saveDb(db);
    res.json({ order });
  });

  app.get('/api/admin/orders/export-csv', requireAdmin, (_req, res) => {
    const db = getDb();
    const headers = [
      'OrderNumber',
      'CreatedAt',
      'CustomerName',
      'CustomerEmail',
      'Country',
      'Currency',
      'Total',
      'PaymentStatus',
      'FulfillmentStatus',
      'TrackingNumber',
    ];
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = db.orders.map((o) => {
      const decimals = getCurrencyDecimals(o.currency);
      const factor = decimals === 3 ? 1000 : 100;
      return [
        o.orderNumber,
        o.createdAt,
        o.customerName,
        o.customerEmail,
        o.shippingCountry,
        o.currency,
        (o.totalMinor / factor).toFixed(decimals),
        o.paymentStatus,
        o.fulfillmentStatus,
        o.trackingNumber,
      ]
        .map((v) => escapeCsv(String(v)))
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="oroverde-orders.csv"');
    res.send(csv);
  });

  app.post('/api/admin/payments/:id/refund', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const body = req.body as { amountMinor?: number; reason?: string };
    const result = await issuePaymentRefund({
      paymentId: req.params.id,
      amountMinor: Math.floor(Number(body.amountMinor)),
      reason: safeText(body.reason, 250) || 'Customer refund request',
      adminEmail: req.authUser!.email,
    });
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.put('/api/admin/customers/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    const body = req.body as { isActive?: boolean; role?: 'customer' | 'admin' };
    if (typeof body.isActive === 'boolean') user.isActive = body.isActive;
    if (body.role === 'customer' || body.role === 'admin') user.role = body.role;
    user.updatedAt = new Date().toISOString();
    appendAuditLog(
      db,
      req.authUser!.email,
      'CUSTOMER_UPDATED',
      'user',
      user.email,
      `Active: ${user.isActive}, Role: ${user.role}`
    );
    saveDb(db);
    res.json({ ok: true });
  });

  // Admin Shipping Zones & Exchange Rates
  app.put('/api/admin/shipping-zones/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const idx = db.shippingZones.findIndex((z) => z.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Shipping zone not found' });
      return;
    }
    db.shippingZones[idx] = {
      ...db.shippingZones[idx],
      ...(req.body as Partial<(typeof db.shippingZones)[number]>),
      id: db.shippingZones[idx].id,
    };
    appendAuditLog(
      db,
      req.authUser!.email,
      'SHIPPING_ZONE_UPDATED',
      'shipping_zone',
      db.shippingZones[idx].code,
      `Enabled: ${db.shippingZones[idx].isEnabled}, TaxBps: ${db.shippingZones[idx].taxRateBps}`
    );
    saveDb(db);
    res.json({ zone: db.shippingZones[idx] });
  });

  app.put('/api/admin/exchange-rates', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const rates = (req.body as { rates?: { currencyCode: Currency; rateFromEur: number }[] })?.rates || [];
    const now = new Date().toISOString();
    for (const item of rates) {
      const target = db.exchangeRates.find((r) => r.currencyCode === item.currencyCode);
      if (target && Number(item.rateFromEur) > 0 && item.currencyCode !== 'EUR') {
        target.rateFromEur = Number(item.rateFromEur);
        target.source = 'manual';
        target.updatedAt = now;
      }
    }
    appendAuditLog(db, req.authUser!.email, 'EXCHANGE_RATES_UPDATED', 'exchange_rates', 'all', 'Manual rate update');
    saveDb(db);
    res.json({ exchangeRates: db.exchangeRates });
  });

  app.post('/api/admin/exchange-rates/sync', requireAdmin, async (req: AuthenticatedRequest, res) => {
    const live = await fetchLiveExchangeRatesFromEur();
    if (!live) {
      res.status(502).json({ error: 'Live exchange rate service is currently unreachable. Existing rates kept.' });
      return;
    }
    const db = getDb();
    const now = new Date().toISOString();
    for (const r of db.exchangeRates) {
      const next = live[r.currencyCode];
      if (next && next > 0) {
        r.rateFromEur = next;
        r.source = 'live_api';
        r.updatedAt = now;
      }
    }
    appendAuditLog(db, req.authUser!.email, 'EXCHANGE_RATES_SYNCED', 'exchange_rates', 'open.er-api.com', JSON.stringify(live));
    saveDb(db);
    res.json({ exchangeRates: db.exchangeRates });
  });

  app.post('/api/admin/coupons', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body as {
      code?: string;
      discountType?: 'percentage' | 'fixed_eur_minor';
      discountValue?: number;
      minSubtotalEurMinor?: number;
    };
    const code = safeText(body.code, 30).toUpperCase();
    if (!code || !body.discountValue || body.discountValue <= 0) {
      res.status(400).json({ error: 'Valid coupon code and positive value required.' });
      return;
    }
    const coupon = {
      id: `cpn-${Date.now()}`,
      code,
      discountType: body.discountType === 'fixed_eur_minor' ? ('fixed_eur_minor' as const) : ('percentage' as const),
      discountValue: Math.floor(body.discountValue),
      minSubtotalEurMinor: Math.max(0, Math.floor(body.minSubtotalEurMinor || 0)),
      isActive: true,
      expiresAt: null,
    };
    db.coupons.unshift(coupon);
    appendAuditLog(db, req.authUser!.email, 'COUPON_CREATED', 'coupon', code, `Value: ${coupon.discountValue}`);
    saveDb(db);
    res.json({ coupon });
  });

  app.delete('/api/admin/coupons/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    db.coupons = db.coupons.filter((c) => c.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  app.put('/api/admin/settings', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    db.siteSettings = {
      ...db.siteSettings,
      ...(req.body as Partial<typeof db.siteSettings>),
    };
    appendAuditLog(db, req.authUser!.email, 'SETTINGS_UPDATED', 'site_settings', 'global', 'Updated company & tax settings');
    saveDb(db);
    res.json({ siteSettings: db.siteSettings });
  });

  app.put('/api/admin/legal/:slug', requireAdmin, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const page = db.legalPages.find((p) => p.slug === req.params.slug);
    if (!page) {
      res.status(404).json({ error: 'Legal page not found' });
      return;
    }
    const body = req.body as Partial<LegalPage>;
    if (body.title) page.title = body.title;
    if (body.content) page.content = body.content;
    page.updatedAt = new Date().toISOString();
    appendAuditLog(db, req.authUser!.email, 'LEGAL_PAGE_UPDATED', 'legal', page.slug, 'Updated legal document');
    saveDb(db);
    res.json({ page });
  });

  // Vite middleware in dev, static dist in prod
  if (!IS_PROD) {
    const vite = await import('vite');
    const viteServer = await vite.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Oro Verde server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
