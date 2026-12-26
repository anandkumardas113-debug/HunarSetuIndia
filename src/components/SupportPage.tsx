import React, { useState } from 'react';
import {
  ChevronDown,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Youtube
} from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { useTranslation } from 'react-i18next';

export type SupportPageType = 'faq' | 'privacy' | 'terms' | 'refund';

interface SupportPageProps {
  page: SupportPageType;
  onBackToHome: () => void;
}

export const SupportPage: React.FC<SupportPageProps> = ({ page, onBackToHome }) => {
  const { t } = useTranslation();
  const [openFaq, setOpenFaq] = useState<number>(0);

  const navigateSupport = (target: SupportPageType) => {
    window.location.hash = `/${target}`;
  };

  return (
    <main className="hs-page-shell min-h-screen text-[#10201c]">
      <nav className="hs-nav sticky top-0 z-50 bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-[76px] flex items-center justify-between">
            <button type="button" onClick={onBackToHome} className="flex items-center" aria-label="Hunar Setu home">
              <img
                src={`${import.meta.env.BASE_URL}hunar-setu-logo.png`}
                alt="Hunar Setu"
                className="h-[75px] w-[85px] object-contain"
              />
            </button>
            <LanguageSelector variant="navbar" />
          </div>
        </div>
      </nav>

      <section className="relative hs-grid-bg overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="mb-8">
            <div className="hs-badge hs-badge-green mb-4">{t(`support.${page}.eyebrow`)}</div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900">{t(`support.${page}.title`)}</h1>
            <p className="mt-4 max-w-2xl text-slate-600 leading-7">{t(`support.${page}.description`)}</p>
          </div>

          <div className="hs-card bg-white p-5 sm:p-8">
            {page === 'faq' && (
              <div className="divide-y divide-slate-100">
                {[1, 2, 3, 4, 5, 6].map((indexNumber, index) => (
                  <div key={indexNumber}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="font-bold text-slate-900">{t(`support.faq.q${indexNumber}`)}</span>
                      <ChevronDown className={`w-5 h-5 shrink-0 text-teal-700 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
                    </button>
                    {openFaq === index && <p className="pb-5 pr-8 text-sm leading-7 text-slate-600">{t(`support.faq.a${indexNumber}`)}</p>}
                  </div>
                ))}
              </div>
            )}

            {page === 'privacy' && (
              <PolicyContent
                sections={[1, 2, 3, 4, 5].map((n) => [
                  t(`support.privacy.s${n}Title`),
                  t(`support.privacy.s${n}Text`)
                ])}
              />
            )}

            {page === 'terms' && (
              <PolicyContent
                sections={[1, 2, 3, 4, 5, 6].map((n) => [
                  t(`support.terms.s${n}Title`),
                  t(`support.terms.s${n}Text`)
                ])}
              />
            )}

            {page === 'refund' && (
              <PolicyContent
                sections={[1, 2, 3, 4, 5, 6].map((n) => [
                  t(`support.refund.s${n}Title`),
                  t(`support.refund.s${n}Text`)
                ])}
              />
            )}
          </div>
        </div>
      </section>

      <footer className="bg-[#10201c] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-teal-700" />
                </div>
                <div>
                  <div className="text-2xl font-black">Hunar Setu</div>
                  <div className="text-xs text-teal-200">{t('landing.footerTagline')}</div>
                </div>
              </div>
              <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
                {t('landing.footerDescription')}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <a href="https://www.instagram.com/officialhunarsetu.india/" target="_blank" rel="noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full bg-white/10 hover:bg-teal-600 flex items-center justify-center transition-colors"><Instagram className="w-4 h-4" /></a>
                <a href="https://www.facebook.com/officialhunarsetu.india/" target="_blank" rel="noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full bg-white/10 hover:bg-teal-600 flex items-center justify-center transition-colors"><Facebook className="w-4 h-4" /></a>
                <a href="https://www.linkedin.com/company/hunar-setu/" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="w-10 h-10 rounded-full bg-white/10 hover:bg-teal-600 flex items-center justify-center transition-colors"><Linkedin className="w-4 h-4" /></a>
                <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" className="w-10 h-10 rounded-full bg-white/10 hover:bg-teal-600 flex items-center justify-center transition-colors"><Youtube className="w-4 h-4" /></a>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-black text-sm uppercase tracking-wider text-teal-300">{t('landing.footerExplore')}</h3>
              <div className="mt-5 space-y-3 text-sm text-white/65">
                <button type="button" onClick={onBackToHome} className="block hover:text-white transition-colors">{t('landing.footerAbout')}</button>
                <button type="button" onClick={onBackToHome} className="block hover:text-white transition-colors">{t('landing.navHow')}</button>
                <button type="button" onClick={onBackToHome} className="block hover:text-white transition-colors">{t('landing.navStories')}</button>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-black text-sm uppercase tracking-wider text-teal-300">{t('landing.footerSupport')}</h3>
              <div className="mt-5 space-y-3 text-sm text-white/65">
                <button type="button" onClick={() => navigateSupport('faq')} className="block hover:text-white transition-colors">{t('landing.footerFaq')}</button>
                <button type="button" onClick={() => navigateSupport('privacy')} className="block hover:text-white transition-colors">{t('landing.footerPrivacy')}</button>
                <button type="button" onClick={() => navigateSupport('terms')} className="block hover:text-white transition-colors">{t('landing.footerTerms')}</button>
                <button type="button" onClick={() => navigateSupport('refund')} className="block hover:text-white transition-colors">{t('landing.footerRefund')}</button>
              </div>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-black text-sm uppercase tracking-wider text-teal-300">{t('landing.footerContact')}</h3>
              <div className="mt-5 space-y-4 text-sm text-white/65">
                <a href="mailto:hunarsetuindia@gmail.com" className="flex items-start gap-3 hover:text-white transition-colors"><Mail className="w-4 h-4 mt-0.5 text-teal-300" />hunarsetuindia@gmail.com</a>
                <a href="tel:+917297993703" className="flex items-start gap-3 hover:text-white transition-colors"><Phone className="w-4 h-4 mt-0.5 text-teal-300" />+91 72979 93703</a>
                <div className="flex items-start gap-3"><MapPin className="w-4 h-4 mt-0.5 text-teal-300" /><span>India</span></div>
              </div>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
            <p>© {new Date().getFullYear()} Hunar Setu. {t('landing.footerRights')}</p>
            <p>{t('landing.footerMade')}</p>
          </div>
        </div>
      </footer>
    </main>
  );
};

const PolicyContent: React.FC<{ sections: Array<Array<string>> }> = ({ sections }) => (
  <div className="space-y-6">
    {sections.map(([title, text]) => (
      <section key={title}>
        <h2 className="text-lg font-black text-slate-900 mb-2">{title}</h2>
        <p className="text-sm leading-7 text-slate-600">{text}</p>
      </section>
    ))}
  </div>
);
