import type { CurrencyCode, TxnFilters } from "./types";

/** Centralized, typed query keys to keep cache invalidation predictable. */
export const queryKeys = {
  transactions: (filters: TxnFilters) => ["transactions", filters] as const,
  kpis: (currency: CurrencyCode, days: number) => ["kpis", currency, days] as const,
  payouts: () => ["payouts"] as const,
};
