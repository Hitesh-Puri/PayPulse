import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "../context";
import { queryKeys } from "../query-keys";
import type { CurrencyCode, DateRange, KpiSummary } from "../types";

export function useKpis(currency: CurrencyCode, range: DateRange = { days: 14 }) {
  const { apiFetch } = useApiClient();

  return useQuery({
    queryKey: queryKeys.kpis(currency, range.days),
    queryFn: ({ signal }) =>
      apiFetch<KpiSummary>(`/api/kpis?currency=${currency}&days=${range.days}`, { signal }),
    staleTime: 30_000,
  });
}
