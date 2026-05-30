/** Structured error thrown by the API layer. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly requestId?: string,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** 5xx and network errors are retryable; 4xx (except 429) are not. */
  get retryable(): boolean {
    return this.status === 0 || this.status === 429 || this.status >= 500;
  }
}

export interface ApiClientConfig {
  baseUrl: string;
  /** Default per-request timeout in ms. */
  timeoutMs?: number;
  /** Returns auth/correlation headers per request (e.g. bearer token, request id). */
  getHeaders?: () => Record<string, string>;
  /** Hook for reporting failures to observability (Sentry). */
  onError?: (error: ApiError) => void;
}

export interface RequestOptions extends RequestInit {
  retries?: number;
  backoffBaseMs?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Idempotency key for retry-safe mutations (e.g. payout retries). */
  idempotencyKey?: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Merge an external abort signal with an internal timeout signal. */
function withTimeout(timeoutMs: number, external?: AbortSignal): { signal: AbortSignal; cancel: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException("Request timed out", "TimeoutError")), timeoutMs);
  const onAbort = () => controller.abort(external?.reason);
  if (external) {
    if (external.aborted) controller.abort(external.reason);
    else external.addEventListener("abort", onAbort, { once: true });
  }
  return {
    signal: controller.signal,
    cancel: () => {
      clearTimeout(timer);
      external?.removeEventListener("abort", onAbort);
    },
  };
}

/**
 * Resilient fetch wrapper: timeout, retry with exponential backoff + jitter,
 * abort support, and structured ApiError. This is the single choke-point for
 * all network access so caching/retry/observability live in one place.
 */
export function createApiClient(config: ApiClientConfig) {
  const { baseUrl, timeoutMs = 12_000, getHeaders, onError } = config;

  async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const {
      retries = 3,
      backoffBaseMs = 300,
      timeoutMs: perRequestTimeout = timeoutMs,
      idempotencyKey,
      headers,
      signal,
      ...init
    } = options;

    let attempt = 0;
    let lastError: ApiError | undefined;

    while (attempt <= retries) {
      const { signal: timeoutSignal, cancel } = withTimeout(perRequestTimeout, signal);
      try {
        const res = await fetch(`${baseUrl}${path}`, {
          ...init,
          headers: {
            "content-type": "application/json",
            ...getHeaders?.(),
            ...(idempotencyKey ? { "idempotency-key": idempotencyKey } : {}),
            ...headers,
          },
          signal: timeoutSignal,
        });

        const requestId = res.headers.get("x-request-id") ?? undefined;

        if (!res.ok) {
          const body = await res.json().catch(() => undefined);
          throw new ApiError(
            (body as { message?: string })?.message ?? `Request failed (${res.status})`,
            res.status,
            requestId,
            body,
          );
        }

        if (res.status === 204) return undefined as T;
        return (await res.json()) as T;
      } catch (err) {
        lastError =
          err instanceof ApiError
            ? err
            : new ApiError((err as Error).message ?? "Network error", 0);

        const isAbortByCaller = signal?.aborted;
        if (isAbortByCaller || !lastError.retryable || attempt === retries) {
          onError?.(lastError);
          throw lastError;
        }

        const backoff = backoffBaseMs * 2 ** attempt;
        await sleep(Math.random() * backoff);
        attempt += 1;
      } finally {
        cancel();
      }
    }

    onError?.(lastError!);
    throw lastError;
  }

  return { apiFetch, config };
}

export type ApiClient = ReturnType<typeof createApiClient>;
