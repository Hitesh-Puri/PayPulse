import type { Money } from "@paypulse/api-client";

const ZERO_DECIMAL = new Set(["JPY", "KRW", "VND", "CLP"]);

/**
 * Server-safe Intl formatters for the SSR statement. Intentionally local so the
 * Next.js server bundle does not pull in the client-only i18n runtime.
 */
export function createServerFormatters(locale: string) {
  const minorToMajor = (amountMinor: number, currency: string) =>
    ZERO_DECIMAL.has(currency) ? amountMinor : amountMinor / 100;

  return {
    locale,
    money: ({ amountMinor, currency }: Money) =>
      new Intl.NumberFormat(locale, { style: "currency", currency }).format(
        minorToMajor(amountMinor, currency),
      ),
    number: (value: number) => new Intl.NumberFormat(locale).format(value),
    percent: (value: number) =>
      new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value),
    date: (value: string | number | Date, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) =>
      new Intl.DateTimeFormat(locale, options).format(new Date(value)),
  };
}
