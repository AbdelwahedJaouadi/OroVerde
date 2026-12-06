import React, { useState } from 'react';
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import {
  ABOUT_GALLERY,
  FABRICATION_GALLERY,
  HARVEST_GALLERY,
  PACKAGING_GALLERY,
} from '../data/sectionGalleries.ts';
import { SectionGallery } from './SectionGallery.tsx';

export const StoryView: React.FC = () => {
  const { t } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-14">
      <div className="max-w-3xl space-y-3">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#182018]">
          {t.story.title}
        </h1>
        <p className="text-base sm:text-lg text-[#5B6358] leading-relaxed">{t.story.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6">
          <SectionGallery items={ABOUT_GALLERY} variant="fill" />
        </div>
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.story.p1Title}</h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.story.p1Body}</p>
          </div>
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.story.p2Title}</h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.story.p2Body}</p>
          </div>
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.story.p3Title}</h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.story.p3Body}</p>
          </div>
        </div>
      </div>

      <div className="bg-[#F4F1EA] border border-[#E6E1D6] rounded-lg p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {t.home.processSteps.map((s) => (
          <div key={s.step} className="space-y-2">
            <div className="font-mono text-sm font-semibold text-[#9A7B3E] tabular-nums">{s.step}</div>
            <h3 className="text-base font-semibold text-[#182018]">{s.title}</h3>
            <p className="text-sm text-[#5B6358] leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProductionView: React.FC = () => {
  const { navigate, t } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-14">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#9A7B3E] tracking-wide">
          {t.productionPage.kicker}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#182018]">
          {t.productionPage.title}
        </h1>
        <p className="text-base sm:text-lg text-[#5B6358] leading-relaxed">
          {t.productionPage.subtitle}
        </p>
      </div>

      {/* Mill Specifications Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {t.productionPage.specs.map((spec, idx) => (
          <div key={idx} className="bg-white border border-[#E6E1D6] rounded-lg p-5 space-y-1">
            <div className="text-xs text-[#5B6358]">{spec.label}</div>
            <div className="text-xl font-semibold text-[#283D2B] font-mono tabular-nums">
              {spec.value}
            </div>
          </div>
        ))}
      </div>

      {/* Section-by-Section Galleries: Récolte des olives · Fabrication · Emballage */}
      <div className="space-y-8">
        {/* Récolte des olives */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2.5 h-full flex flex-col justify-center">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.productionPage.harvestTitle}
            </h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.productionPage.harvestBody}</p>
          </div>
          <div className="lg:col-span-7">
            <SectionGallery items={HARVEST_GALLERY} />
          </div>
        </div>

        {/* Fabrication */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2.5 h-full flex flex-col justify-center">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.productionPage.millTitle}
            </h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.productionPage.millBody}</p>
          </div>
          <div className="lg:col-span-8">
            <SectionGallery items={FABRICATION_GALLERY} columns={2} />
          </div>
        </div>

        {/* Emballage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2.5 h-full flex flex-col justify-center">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.productionPage.storageTitle}
            </h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.productionPage.storageBody}</p>
          </div>
          <div className="lg:col-span-7">
            <SectionGallery items={PACKAGING_GALLERY} />
          </div>
        </div>
      </div>

      {/* Cultivars, blends and packaging formats */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.productionPage.cultivarsTitle}</h2>
            <div className="flex flex-wrap gap-2">
              {t.productionPage.cultivars.map((cultivar) => <span key={cultivar} className="px-3 py-2 rounded-full bg-[#F4F1EA] text-sm text-[#283D2B]">{cultivar}</span>)}
            </div>
          </div>
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.productionPage.blendsTitle}</h2>
            <div className="flex flex-wrap gap-2">
              {t.productionPage.blends.map((blend) => <span key={blend} className="px-3 py-2 rounded-full bg-[#F4F1EA] text-sm text-[#283D2B]">{blend}</span>)}
            </div>
          </div>
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.productionPage.packagingFormatsTitle}</h2>
            <ul className="space-y-2 text-sm text-[#475145]">
              {t.productionPage.packagingFormats.map((format) => <li key={format} className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#9A7B3E]" />{format}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* 4-Step Process & CTA */}
      <div className="bg-[#F4F1EA] border border-[#E6E1D6] rounded-lg p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold text-[#182018]">
            {t.home.processTitle}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-5 py-2.5 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-medium rounded-md transition-colors cursor-pointer self-start sm:self-auto"
          >
            {t.productionPage.ctaShop}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.home.processSteps.map((s) => (
            <div key={s.step} className="bg-white border border-[#E6E1D6] rounded-md p-5 space-y-2">
              <div className="font-mono text-sm font-semibold text-[#9A7B3E] tabular-nums">{s.step}</div>
              <h3 className="text-base font-semibold text-[#182018]">{s.title}</h3>
              <p className="text-sm text-[#5B6358] leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactView: React.FC = () => {
  const { language, bootstrap, t } = useApp();
  const settings = bootstrap?.siteSettings;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message, language }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setErrorMsg(data.error || 'Unable to send message.');
        setStatus('error');
        return;
      }
      setStatus('sent');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setErrorMsg('Network error');
    }
  };

  const lat = settings?.millCoordinates.lat ?? 35.8256;
  const lng = settings?.millCoordinates.lng ?? 10.6084;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const whatsappUrl = `https://wa.me/${(settings?.whatsapp || '').replace(/[^0-9]/g, '')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-4xl font-semibold text-[#182018]">{t.contact.title}</h1>
        <p className="text-base text-[#5B6358]">{t.contact.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.contact.formTitle}</h2>

          {status === 'sent' ? (
            <div className="p-4 bg-[#EEF3EE] border border-[#283D2B]/30 rounded-md text-sm text-[#1F2F21]">
              {t.contact.sentSuccess}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">{t.contact.name}</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">{t.contact.email}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">{t.contact.phone}</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">{t.contact.subject}</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.contact.message}</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>

              {status === 'error' && <p className="text-xs text-[#B91C1C]">{errorMsg}</p>}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="px-6 py-3 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer min-h-[44px]"
              >
                {t.contact.send}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.contact.directTitle}</h2>
            <div className="space-y-3 text-sm text-[#475145]">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#283D2B] shrink-0" />
                <span>{settings?.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#283D2B] shrink-0" />
                <span className="font-mono tabular-nums" dir="ltr">{settings?.phone}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#283D2B] shrink-0 mt-0.5" />
                <span>{settings?.millAddress[language]}</span>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-medium rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.contact.whatsappBtn}</span>
            </a>
          </div>

          {/* Mill Location Map Card (without Google Maps JS key, with direct Maps link) */}
          <div className="bg-[#F4F1EA] border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#182018]">{t.contact.mapTitle}</h3>
              <span className="text-xs font-mono tabular-nums text-[#5B6358]">
                {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
              </span>
            </div>

            <div className="relative h-48 rounded-md bg-gradient-to-br from-[#DCE3D7] via-[#ECE7DA] to-[#D8D1C2] border border-[#D5CEBF] flex flex-col items-center justify-center p-4 text-center overflow-hidden">
              <svg viewBox="0 0 320 140" className="absolute inset-0 w-full h-full opacity-35" aria-hidden="true">
                <path d="M0 95 Q 80 65, 160 85 T 320 60" fill="none" stroke="#283D2B" strokeWidth="1.5" />
                <path d="M0 45 Q 110 75, 210 35 T 320 50" fill="none" stroke="#9A7B3E" strokeWidth="1" strokeDasharray="4 4" />
                <circle cx="160" cy="70" r="24" fill="none" stroke="#283D2B" strokeWidth="1" />
              </svg>
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-[#283D2B] text-white flex items-center justify-center shadow">
                  <MapPin className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#182018]">Oro Verde Huilerie</span>
                <span className="text-[11px] text-[#475145] max-w-[26ch]">
                  {settings?.millAddress[language]}
                </span>
              </div>
            </div>

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white border border-[#D5CEBF] hover:border-[#283D2B] text-[#182018] text-xs font-semibold rounded-md transition-colors"
            >
              <span>{t.contact.openGoogleMaps}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LegalView: React.FC<{ slug: string }> = ({ slug }) => {
  const { language, bootstrap, navigate, t } = useApp();
  const page = bootstrap?.legalPages.find((p) => p.slug === slug);

  if (!page) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-[#5B6358]">Document not found.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-[#283D2B] text-white text-sm rounded-md cursor-pointer"
        >
          {t.nav.shop}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 border-b border-[#E6E1D6] pb-6">
        <h1 className="font-display text-4xl font-semibold text-[#182018]">{page.title[language]}</h1>
        <p className="text-xs text-[#5B6358] font-mono tabular-nums">
          {page.updatedAt.slice(0, 10)}
        </p>
      </div>
      <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-8 text-sm sm:text-base text-[#343C32] leading-relaxed whitespace-pre-line">
        {page.content[language]}
      </div>
      {bootstrap?.siteSettings.taxComplianceNote && (
        <p className="text-xs text-[#5B6358]">{bootstrap.siteSettings.taxComplianceNote[language]}</p>
      )}
    </div>
  );
};
