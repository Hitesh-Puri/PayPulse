import { useTranslation } from "react-i18next";
import { LANGUAGES, type Language } from "./config";

export interface LanguageSwitcherProps {
  className?: string;
  "aria-label"?: string;
}

/** Headless-ish language selector wired straight to i18next. */
export function LanguageSwitcher({ className, ...rest }: LanguageSwitcherProps) {
  const { i18n } = useTranslation();
  return (
    <select
      className={className}
      value={i18n.language}
      aria-label={rest["aria-label"] ?? "Language"}
      onChange={(e) => void i18n.changeLanguage(e.target.value as Language)}
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
