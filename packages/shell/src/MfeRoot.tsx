import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ApiClientProvider } from "@paypulse/api-client";
import { I18nextProvider } from "@paypulse/i18n";
import { ErrorBoundary } from "@paypulse/ui-kit";
import { captureError } from "@paypulse/observability";
import type { MfeProps } from "./types";

export interface MfeRootProps extends MfeProps {
  children: ReactNode;
}

/**
 * Single wrapper every MFE mounts its tree inside. It wires the shared
 * singletons (query cache, API client, i18n) and an error boundary that
 * reports to Sentry, so each MFE stays isolated and consistent.
 */
export function MfeRoot({ queryClient, apiClient, i18n, name, children }: MfeRootProps) {
  return (
    <ErrorBoundary
      name={name}
      onError={(error) => captureError(error, { mfe: name })}
    >
      <QueryClientProvider client={queryClient}>
        <ApiClientProvider client={apiClient}>
          <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
        </ApiClientProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
