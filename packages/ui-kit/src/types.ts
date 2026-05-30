import type { ReactNode } from "react";

/**
 * View-model types owned by the presentation layer.
 * The design system deliberately does NOT depend on the API layer; consumers
 * map their domain models onto these lightweight shapes.
 */
export interface Money {
  /** Integer amount in the currency's minor unit (e.g. cents). Never a float. */
  amountMinor: number;
  /** ISO 4217 currency code, e.g. "JPY", "USD". */
  currency: string;
}

export interface UiError {
  message: string;
  code?: string;
}

export type ColumnAlign = "left" | "right" | "center";

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Flex-basis width hint in px. */
  width?: number;
  align?: ColumnAlign;
  render: (row: T) => ReactNode;
}
