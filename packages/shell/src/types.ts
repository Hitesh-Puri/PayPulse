import type { QueryClient } from "@tanstack/react-query";
import type { ApiClient } from "@paypulse/api-client";
import type { I18nInstance } from "@paypulse/i18n";
import type { SharedStore } from "./store";

/**
 * Contract for the singletons the root-config injects into every MFE through
 * single-spa custom props. Keeping this typed in one place is what lets MFEs
 * be developed and deployed independently while sharing one runtime.
 */
export interface MfeProps {
  /** Shared TanStack Query client (one cache across the whole app). */
  queryClient: QueryClient;
  /** Shared resilient API client pointed at the BFF. */
  apiClient: ApiClient;
  /** Shared i18next instance. */
  i18n: I18nInstance;
  /** Reactive cross-MFE store (currency/language). */
  store: SharedStore;
  /** single-spa injects this automatically. */
  name?: string;
}
