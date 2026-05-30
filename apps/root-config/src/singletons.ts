import { QueryClient } from "@tanstack/react-query";
import { createApiClient } from "@paypulse/api-client";
import { getI18n } from "@paypulse/i18n";
import { captureError, initObservability, setRequestId } from "@paypulse/observability";
import { createSharedStore } from "@paypulse/shell";
import type { MfeProps } from "@paypulse/shell";

const BFF_URL = import.meta.env.VITE_BFF_URL ?? "http://localhost:4000";

initObservability({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  service: "root-config",
  environment: import.meta.env.MODE,
});

/** One query cache shared by every MFE. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // apiFetch already retries network/5xx; let React Query retry once more.
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 10_000,
    },
  },
});

let currentRequestId: string | undefined;

/** One resilient API client, pointed at the BFF, shared by every MFE. */
export const apiClient = createApiClient({
  baseUrl: BFF_URL,
  getHeaders: () => ({
    ...(currentRequestId ? { "x-request-id": currentRequestId } : {}),
  }),
  onError: (error) => {
    if (error.requestId) {
      currentRequestId = error.requestId;
      setRequestId(error.requestId);
    }
    captureError(error, { status: error.status, requestId: error.requestId });
  },
});

export const i18n = getI18n();

export const store = createSharedStore({ currency: "USD", language: "en" });

/** Custom props injected into every MFE by single-spa. */
export function mfeProps(): Omit<MfeProps, "name"> {
  return { queryClient, apiClient, i18n, store };
}
