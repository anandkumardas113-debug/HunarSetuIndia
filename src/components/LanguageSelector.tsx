import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../i18n';

interface LanguageSelectorProps {
  variant?: 'navbar' | 'dark-navbar' | 'me';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ variant = 'navbar' }) => {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedLanguage = i18n.resolvedLanguage?.split('-')[0] || i18n.language?.split('-')[0];
  const currentLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === normalizedLanguage) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: SupportedLanguage) => {
    i18n.changeLanguage(code);
    setOpen(false);
  };

  if (variant === 'me') {
    return (
      <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-emerald-700" />
            {t('common.me')} • {t('common.language')}
          </span>
          <Globe className="w-3.5 h-3.5 text-emerald-700" />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = currentLang.code === lang.code;
            return (
              <button
                key={lang.code}
                id={`me-lang-${lang.code}`}
                type="button"
                onClick={() => handleSelect(lang.code)}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-all text-center ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {lang.nativeLabel}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const isDark = variant === 'dark-navbar';

  return (
    <div ref={containerRef} className="relative">
      <button
        id="language-selector-btn"
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
          isDark
            ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-emerald-300'
        }`}
        aria-label={t('common.language')}
      >
        <Globe className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
        <span className="hidden sm:inline">{currentLang.nativeLabel}</span>
        <ChevronDown className="w-3 h-3 opacity-70" />
      </button>

      {open && (
        <div
          className={`absolute right-0 mt-1.5 w-44 rounded-xl border shadow-lg py-1 z-50 ${
            isDark
              ? 'bg-slate-900 border-slate-700 text-slate-100'
              : 'bg-white border-slate-200 text-slate-800'
          }`}
        >
          <div
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border-b ${
              isDark ? 'text-slate-400 border-slate-800' : 'text-slate-400 border-slate-100'
            }`}
          >
            {t('common.language')}
          </div>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = currentLang.code === lang.code;
            return (
              <button
                key={lang.code}
                id={`nav-lang-${lang.code}`}
                type="button"
                onClick={() => handleSelect(lang.code)}
                className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                  isDark
                    ? active
                      ? 'bg-emerald-950/60 text-emerald-300 font-bold'
                      : 'hover:bg-slate-800 text-slate-200'
                    : active
                    ? 'bg-emerald-50 text-emerald-800 font-bold'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span>
                  {lang.nativeLabel}{' '}
                  <span className="text-[10px] opacity-60">({lang.label})</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-emerald-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
