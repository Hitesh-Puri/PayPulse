import { useTranslation } from "react-i18next";
import { localeForLanguage } from "./config";

const ZERO_DECIMAL = new Set(["JPY", "KRW", "VND", "CLP"]);

export interface MoneyInput {
  amountMinor: number;
  currency: string;
}

export function minorToMajor(amountMinor: number, currency: string): number {
  return ZERO_DECIMAL.has(currency) ? amountMinor : amountMinor / 100;
}

export interface Formatters {
  locale: string;
  money: (value: MoneyInput) => string;
  number: (value: number, options?: Intl.NumberFormatOptions) => string;
  percent: (value: number, fractionDigits?: number) => string;
  date: (value: string | number | Date, options?: Intl.DateTimeFormatOptions) => string;
  relativeTime: (value: string | number | Date) => string;
}

export function createFormatters(locale: string): Formatters {
  return {
    locale,
    money: ({ amountMinor, currency }) =>
      new Intl.NumberFormat(locale, { style: "currency", currency }).format(
        minorToMajor(amountMinor, currency),
      ),
    number: (value, options) => new Intl.NumberFormat(locale, options).format(value),
    percent: (value, fractionDigits = 1) =>
      new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      }).format(value),
    date: (value, options = { dateStyle: "medium", timeStyle: "short" }) =>
      new Intl.DateTimeFormat(locale, options).format(new Date(value)),
    relativeTime: (value) => {
      const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
      const diffMs = new Date(value).getTime() - Date.now();
      const diffSec = Math.round(diffMs / 1000);
      const abs = Math.abs(diffSec);
      if (abs < 60) return rtf.format(diffSec, "second");
      if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
      if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
      return rtf.format(Math.round(diffSec / 86400), "day");
    },
  };
}

/** Hook that returns Intl formatters bound to the active i18n language. */
export function useFormatters(): Formatters {
  const { i18n } = useTranslation();
  return createFormatters(localeForLanguage(i18n.language));
}
