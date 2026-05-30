import { useEffect, useRef } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useApiClient } from "../context";
import { queryKeys } from "../query-keys";
import type { Page, Transaction, TxnFilters } from "../types";

export interface RealtimeOptions {
  /** When false, no stream is opened (e.g. tab hidden). */
  enabled?: boolean;
  /** Filters of the currently-viewed list, used to prepend matching rows. */
  filters: TxnFilters;
  onTransaction?: (txn: Transaction) => void;
}

/**
 * Subscribes to the BFF SSE stream and prepends new transactions into the
 * cached first page of the matching `useTransactions` query (optimistic feed).
 * Falls back gracefully if EventSource is unavailable (e.g. SSR).
 */
export function useRealtimeTransactions({ enabled = true, filters, onTransaction }: RealtimeOptions): void {
  const { config } = useApiClient();
  const queryClient = useQueryClient();
  const onTxnRef = useRef(onTransaction);
  onTxnRef.current = onTransaction;

  useEffect(() => {
    if (!enabled || typeof EventSource === "undefined") return;

    const source = new EventSource(`${config.baseUrl}/api/transactions/stream`);

    source.onmessage = (event: MessageEvent<string>) => {
      let txn: Transaction;
      try {
        txn = JSON.parse(event.data) as Transaction;
      } catch {
        return;
      }

      if (filters.status && txn.status !== filters.status) return;
      if (filters.currency && txn.amount.currency !== filters.currency) return;

      queryClient.setQueryData<InfiniteData<Page<Transaction>>>(
        queryKeys.transactions(filters),
        (prev) => {
          if (!prev || prev.pages.length === 0) return prev;
          const [first, ...rest] = prev.pages;
          const updatedFirst: Page<Transaction> = {
            ...first,
            items: [txn, ...first.items],
            total: first.total + 1,
          };
          return { ...prev, pages: [updatedFirst, ...rest] };
        },
      );

      onTxnRef.current?.(txn);
    };

    source.onerror = () => source.close();

    return () => source.close();
  }, [enabled, filters, queryClient, config]);
}
