# Oro Verde — Deployment & Live Payment Activation Guide

## 1. Architecture Summary
- **Frontend**: React 19, TypeScript, Tailwind CSS v4 (multilingual `fr` default, `ar` complete RTL, `en`, currencies `CAD`, `TND`, `EUR`, `USD`).
- **Backend**: Node.js + Express (`server.ts`) providing server-side total calculation, shipping zone & tax rules, currency guardrail, scrypt authentication, HMAC session tokens, signed payment webhooks, CSV export, and SEO endpoints (`/sitemap.xml`, `/robots.txt`).
- **Database**:
  - Included persistent store in `.data/oroverde-db.json` for immediate local/preview operation.
  - Full relational PostgreSQL / Supabase schema with Row Level Security (RLS) in `supabase/migrations/001_initial_schema.sql`.

## 2. Hosting & Free-Tier Considerations
- **GitHub**: Push repository for version control.
- **Database (Supabase Free Tier)**: 500 MB PostgreSQL storage, 50,000 monthly active users, 1 GB file storage (free tier pauses after 7 days of inactivity unless upgraded).
- **App Hosting (Render / Railway / Cloud Run)**: Free or usage-based tiers support Node.js (`npm run build && npm start`). Note that ephemeral container filesystems reset `.data/` on redeploy unless connected to Supabase PostgreSQL or a persistent disk.
- **No paid subscriptions or domain purchases are activated automatically.**

## 3. Activating LIVE Online Payments
1. **Verify Seller Country Eligibility**:
   - Stripe supports direct merchant onboarding in Canada, the EU, US, UK, etc.
   - If the registered business entity and bank account are in **Tunisia (TN)**, Stripe is **not** natively available without an eligible foreign entity (e.g., Canada/France/US) or integrating a Tunisian local gateway (such as Konnect / ClickToPay / Paymee) via `server/payments.ts`.
2. **Configure Server Secrets** (never in frontend code):
   - `STRIPE_SECRET_KEY=sk_live_...`
   - `STRIPE_WEBHOOK_SECRET=whsec_...`
   - `APP_URL=https://your-domain.com`
   - `ADMIN_PASSCODE=<strong-passcode>`
   - `SESSION_SECRET=<random-64-char-hex>`
3. **Register Stripe Webhook**:
   - Point Stripe webhook settings to `https://your-domain.com/api/webhooks/stripe` for events `checkout.session.completed`, `checkout.session.expired`, and `payment_intent.payment_failed`.
4. **Verify Tax & Legal Pages**:
   - Review all 6 legal pages and Canadian/Tunisian/International tax rates in `/admin` with a qualified accountant and legal counsel before accepting live orders.


## 4. Contact Form Email Delivery (Resend)
The public contact form stores every valid message first, then sends an email through Resend. The form reports success only after Resend accepts the email request. If delivery is not configured or Resend rejects the request, the message remains stored and the visitor sees an explicit warning.

Set these server-side environment variables in Render (never commit API keys):
- `RESEND_API_KEY`: API key created in Resend.
- `CONTACT_EMAIL_TO`: destination inbox (defaults to the site's configured contact email; currently `Abdelwehed@gmail.com`).
- `CONTACT_EMAIL_FROM`: sender identity on a domain verified in Resend, for example `Oro Verde <contact@your-domain.com>`.

Before testing, verify the sending domain in Resend and publish the DNS records Resend provides. The visitor's email is set as Reply-To, so the team can reply directly.
