export { getI18n, changeLanguage, resources } from "./i18n";
export {
  LANGUAGES,
  DEFAULT_LANGUAGE,
  STORAGE_KEY,
  localeForLanguage,
} from "./config";
export type { Language, LanguageMeta } from "./config";
export { createFormatters, useFormatters, minorToMajor } from "./formatters";
export type { Formatters, MoneyInput } from "./formatters";
export { LanguageSwitcher } from "./LanguageSwitcher";
export type { LanguageSwitcherProps } from "./LanguageSwitcher";

export { useTranslation, Trans, I18nextProvider } from "react-i18next";

export type { i18n as I18nInstance } from "i18next";
