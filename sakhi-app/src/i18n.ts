import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

// @ts-ignore
import en from './locales/en.json';
// @ts-ignore
import hi from './locales/hi.json';
// @ts-ignore
import mr from './locales/mr.json';

const LANGUAGE_KEY = 'sakhi_language';

const getStoredLanguage = async (): Promise<string> => {
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (stored) return stored;
  } catch {}
  return 'en'; 
};

i18n.use(initReactI18next).init({
  resources: { 
    en: { translation: en }, 
    hi: { translation: hi },
    mr: { translation: mr }
  },
  lng: 'en',
  fallbackLng: 'en',
  compatibilityJSON: 'v3',
  interpolation: { escapeValue: false },
});

export const changeLanguage = async (lang: 'en' | 'hi' | 'mr') => {
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);
  i18n.changeLanguage(lang);
};

export const initLanguage = async () => {
  const lang = await getStoredLanguage();
  i18n.changeLanguage(lang);
};

export default i18n;
