import i18next, { type i18n as I18nInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ja from "./locales/ja.json";
import hi from "./locales/hi.json";
import { DEFAULT_LANGUAGE, STORAGE_KEY, type Language } from "./config";

export const resources = {
  en: { translation: en },
  ja: { translation: ja },
  hi: { translation: hi },
} as const;

function detectInitialLanguage(): Language {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  const stored = window.localStorage.getItem(STORAGE_KEY) as Language | null;
  if (stored && stored in resources) return stored;
  const nav = window.navigator.language.slice(0, 2) as Language;
  return nav in resources ? nav : DEFAULT_LANGUAGE;
}

let instance: I18nInstance | null = null;

/**
 * Returns a singleton i18next instance. The root-config creates it once and
 * shares it with every micro-frontend so language is consistent app-wide.
 */
export function getI18n(): I18nInstance {
  if (instance) return instance;

  instance = i18next.createInstance();
  void instance.use(initReactI18next).init({
    resources,
    lng: detectInitialLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: { escapeValue: false },
    returnNull: false,
  });

  instance.on("languageChanged", (lng) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, lng);
      document.documentElement.lang = lng;
    }
  });

  return instance;
}

export function changeLanguage(lng: Language): void {
  void getI18n().changeLanguage(lng);
}
