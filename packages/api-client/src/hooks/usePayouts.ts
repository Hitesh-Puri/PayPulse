import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "../context";
import { queryKeys } from "../query-keys";
import type { Page, Payout } from "../types";

export function usePayouts(limit = 25) {
  const { apiFetch } = useApiClient();

  return useInfiniteQuery({
    queryKey: queryKeys.payouts(),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({ limit: String(limit) });
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<Payout>>(`/api/payouts?${params.toString()}`, { signal });
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 10_000,
  });
}

/**
 * Retry a failed payout. Generates a stable idempotency key per payout so a
 * retried network request never triggers a duplicate payout server-side.
 */
export function useRetryPayout() {
  const { apiFetch } = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ payoutId }: { payoutId: string }) =>
      apiFetch<Payout>(`/api/payouts/${payoutId}/retry`, {
        method: "POST",
        idempotencyKey: `retry-${payoutId}`,
        retries: 2,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payouts() });
    },
  });
}
