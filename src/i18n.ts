import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslation from './locales/en/translation.json';
import hiTranslation from './locales/hi/translation.json';
import satTranslation from './locales/sat/translation.json';

export const LANGUAGE_STORAGE_KEY = 'hunarsetu_language';

export type SupportedLanguage = 'en' | 'hi' | 'sat';

export const SUPPORTED_LANGUAGES: Array<{
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
}> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'sat', label: 'Santali', nativeLabel: 'ᱥᱟᱱᱛᱟᱲᱤ' }
];

function getInitialLanguage(): SupportedLanguage {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'en' || saved === 'hi' || saved === 'sat') {
      return saved;
    }
  } catch {
    // Ignore localStorage access errors
  }
  return 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    hi: { translation: hiTranslation },
    sat: { translation: satTranslation }
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = i18n.resolvedLanguage || i18n.language || 'en';
}

i18n.on('languageChanged', (lng) => {
  try {
    if (lng === 'en' || lng === 'hi' || lng === 'sat') {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lng;
    }
  } catch {
    // Ignore storage errors
  }
});

export default i18n;
