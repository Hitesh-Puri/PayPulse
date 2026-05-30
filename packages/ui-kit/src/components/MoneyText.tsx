import { useMemo } from "react";
import type { CSSProperties } from "react";
import type { Money } from "../types";
import { tokens } from "../tokens";

export interface MoneyTextProps {
  value: Money;
  /** BCP-47 locale, e.g. "en-US", "ja-JP". Defaults to the runtime locale. */
  locale?: string;
  /** Color negative amounts red and prefix with a sign. */
  signed?: boolean;
  style?: CSSProperties;
}

/** Currencies whose minor unit is the major unit (no fractional digits). */
const ZERO_DECIMAL = new Set(["JPY", "KRW", "VND", "CLP"]);

export function minorToMajor(amountMinor: number, currency: string): number {
  return ZERO_DECIMAL.has(currency) ? amountMinor : amountMinor / 100;
}

export function formatMoney(value: Money, locale?: string): string {
  const major = minorToMajor(value.amountMinor, value.currency);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: value.currency,
    }).format(major);
  } catch {
    return `${value.currency} ${major.toLocaleString(locale)}`;
  }
}

export function MoneyText({ value, locale, signed = false, style }: MoneyTextProps) {
  const formatted = useMemo(() => formatMoney(value, locale), [value, locale]);
  const negative = value.amountMinor < 0;
  return (
    <span
      style={{
        fontVariantNumeric: "tabular-nums",
        fontFamily: tokens.font.mono,
        color: signed && negative ? tokens.color.danger : undefined,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {signed && !negative ? "+" : ""}
      {formatted}
    </span>
  );
}
