import React from 'react';
import { useApp } from '../context/AppContext.tsx';

export const Footer: React.FC = () => {
  const { language, navigate, bootstrap, t } = useApp();
  const settings = bootstrap?.siteSettings;
  const legalPages = bootstrap?.legalPages || [];

  return (
    <footer className="bg-[#182018] text-[#EAE5DA] border-t border-[#283D2B] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="font-display text-2xl font-semibold text-white">Oro Verde</div>
          <p className="text-sm text-[#BDB7A8] leading-relaxed max-w-xs">
            {settings?.millAddress[language] || settings?.millAddress.fr}
          </p>
          <div className="flex items-center gap-4 text-xs text-[#D5CEBF]">
            {settings?.socialLinks.instagram && (
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline underline-offset-4"
              >
                Instagram
              </a>
            )}
            {settings?.socialLinks.facebook && (
              <a
                href={settings.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline underline-offset-4"
              >
                Facebook
              </a>
            )}
            {settings?.socialLinks.linkedin && (
              <a
                href={settings.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline underline-offset-4"
              >
                LinkedIn
              </a>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold tracking-wide text-[#D5CEBF]">{t.nav.shop}</h4>
          <ul className="space-y-2 text-sm text-[#BDB7A8]">
            <li>
              <button type="button" onClick={() => navigate('/')} className="hover:text-white cursor-pointer">
                {t.nav.home}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/shop')} className="hover:text-white cursor-pointer">
                {t.nav.shop}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/story')} className="hover:text-white cursor-pointer">
                {t.nav.story}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/production')} className="hover:text-white cursor-pointer">
                {t.nav.production}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/track')} className="hover:text-white cursor-pointer">
                {t.nav.track}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/account')} className="hover:text-white cursor-pointer">
                {t.nav.account}
              </button>
            </li>
          </ul>
        </div>

        {/* Legal Pages */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold tracking-wide text-[#D5CEBF]">{t.footer.legalTitle}</h4>
          <ul className="space-y-2 text-sm text-[#BDB7A8]">
            {legalPages.map((lp) => (
              <li key={lp.slug}>
                <button
                  type="button"
                  onClick={() => navigate(`/legal/${lp.slug}`)}
                  className="hover:text-white text-start cursor-pointer"
                >
                  {lp.title[language]}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact & Admin */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold tracking-wide text-[#D5CEBF]">{t.footer.contactTitle}</h4>
          <div className="space-y-1.5 text-sm text-[#BDB7A8]">
            <p>{settings?.email}</p>
            <p className="font-mono tabular-nums" dir="ltr">{settings?.phone}</p>
            <p className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="text-[#E3C987] hover:text-white underline underline-offset-4 cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </p>
            <p className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="text-xs text-[#9AA396] hover:text-white cursor-pointer"
              >
                {t.footer.adminAccess}
              </button>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#283D2B] py-5 px-4 sm:px-6 text-xs text-[#9AA396]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            © {new Date().getFullYear()} {settings?.companyLegalName || 'Oro Verde'}. {t.footer.rights}
          </span>
          <span className="text-[#889284]">
            {bootstrap?.paymentCapabilities.mode === 'LIVE' ? 'Stripe Verified Payments' : 'Payment Test Mode Active'}
          </span>
        </div>
      </div>
    </footer>
  );
};
