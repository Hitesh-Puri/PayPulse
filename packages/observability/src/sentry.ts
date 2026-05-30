import * as Sentry from "@sentry/react";

export interface ObservabilityConfig {
  dsn?: string;
  /** Logical name of the MFE/app reporting (tagged on every event). */
  service: string;
  environment?: string;
  release?: string;
  tracesSampleRate?: number;
}

let initialized = false;

/**
 * Initialize Sentry for a browser app/MFE. Safe to call from each MFE; the
 * `service` tag lets you slice errors/performance per micro-frontend. When no
 * DSN is provided (local dev) it no-ops so the app still runs.
 */
export function initObservability(config: ObservabilityConfig): void {
  if (initialized || !config.dsn) {
    if (!config.dsn) {
      // eslint-disable-next-line no-console
      console.info(`[observability] no DSN for "${config.service}" - running without Sentry`);
    }
    return;
  }

  Sentry.init({
    dsn: config.dsn,
    environment: config.environment ?? "development",
    release: config.release,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: config.tracesSampleRate ?? 0.2,
    initialScope: { tags: { service: config.service } },
  });

  initialized = true;
}

/** Capture a handled exception, tagged with the reporting service. */
export function captureError(error: unknown, context?: Record<string, unknown>): void {
  Sentry.captureException(error, context ? { extra: context } : undefined);
}

/** Correlate frontend events with the BFF via the x-request-id header. */
export function setRequestId(requestId: string): void {
  Sentry.setTag("request_id", requestId);
}

/**
 * Wrap an async operation in a Sentry performance span. Use around data
 * fetches and route transitions to surface p95 latency regressions.
 */
export async function withSpan<T>(name: string, op: string, fn: () => Promise<T>): Promise<T> {
  return Sentry.startSpan({ name, op }, async () => fn());
}

export { Sentry };
