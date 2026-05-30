import { useInfiniteQuery } from "@tanstack/react-query";
import { useApiClient } from "../context";
import { queryKeys } from "../query-keys";
import type { Page, Transaction, TxnFilters } from "../types";

function buildQuery(filters: TxnFilters, cursor?: string): string {
  const params = new URLSearchParams();
  if (cursor) params.set("cursor", cursor);
  params.set("limit", String(filters.limit ?? 25));
  if (filters.status) params.set("status", filters.status);
  if (filters.currency) params.set("currency", filters.currency);
  if (filters.search) params.set("search", filters.search);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  return params.toString();
}

/**
 * Cursor-paginated transactions. React Query owns caching, retries (delegated
 * to apiFetch), dedup and background refetch - components never touch fetch.
 */
export function useTransactions(filters: TxnFilters) {
  const { apiFetch } = useApiClient();

  return useInfiniteQuery({
    queryKey: queryKeys.transactions(filters),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      apiFetch<Page<Transaction>>(`/api/transactions?${buildQuery(filters, pageParam)}`, { signal }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 5_000,
  });
}
