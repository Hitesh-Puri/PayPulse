import { useMemo, useState } from "react";
import {
  useDebounce,
  useRealtimeTransactions,
  useTransactions,
  type Transaction,
  type TxnFilters,
} from "@paypulse/api-client";

export interface FeedFilters {
  search: string;
  status: TxnFilters["status"] | "";
  currency: TxnFilters["currency"];
}

/**
 * Container hook: owns filter state + orchestration. Keeps the presentation
 * component dumb. Demonstrates debouncing, caching/pagination (React Query),
 * realtime merging, and memoized row flattening.
 */
export function useTransactionFeed(currency: TxnFilters["currency"]) {
  const [filters, setFilters] = useState<FeedFilters>({ search: "", status: "", currency });
  const [newCount, setNewCount] = useState(0);

  // Debounce the user-typed search so we don't fire a request per keystroke.
  const debouncedSearch = useDebounce(filters.search, 300);

  const queryFilters: TxnFilters = useMemo(
    () => ({
      currency,
      status: filters.status || undefined,
      search: debouncedSearch || undefined,
      limit: 30,
    }),
    [currency, filters.status, debouncedSearch],
  );

  const query = useTransactions(queryFilters);

  // Merge live transactions into the cached first page and surface a counter.
  useRealtimeTransactions({
    filters: queryFilters,
    onTransaction: () => setNewCount((c) => c + 1),
  });

  // Flatten paginated rows once per data change (memoized).
  const rows: Transaction[] = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const total = query.data?.pages[0]?.total ?? 0;

  return {
    filters,
    setFilters,
    rows,
    total,
    newCount,
    resetNewCount: () => setNewCount(0),
    query,
  };
}
