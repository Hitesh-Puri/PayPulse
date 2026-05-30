/** Exponential backoff with full jitter. */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: { retries?: number; baseMs?: number; maxMs?: number } = {},
): Promise<T> {
  const { retries = 3, baseMs = 200, maxMs = 4000 } = options;
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === retries) break;
      const backoff = Math.min(maxMs, baseMs * 2 ** attempt);
      const delay = Math.random() * backoff;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

type CircuitState = "closed" | "open" | "half-open";

/**
 * Simple circuit breaker to protect against a failing upstream provider.
 * Opens after `threshold` consecutive failures, then probes after `resetMs`.
 */
export class CircuitBreaker {
  private state: CircuitState = "closed";
  private failures = 0;
  private openedAt = 0;

  constructor(
    private readonly threshold = 5,
    private readonly resetMs = 10_000,
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "open") {
      if (Date.now() - this.openedAt > this.resetMs) {
        this.state = "half-open";
      } else {
        throw new Error("Circuit breaker open: upstream temporarily unavailable");
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure();
      throw err;
    }
  }

  private onSuccess(): void {
    this.failures = 0;
    this.state = "closed";
  }

  private onFailure(): void {
    this.failures += 1;
    if (this.failures >= this.threshold) {
      this.state = "open";
      this.openedAt = Date.now();
    }
  }

  get status(): CircuitState {
    return this.state;
  }
}

/** base64url cursor helpers for opaque, stable pagination tokens. */
export function encodeCursor(offset: number): string {
  return Buffer.from(JSON.stringify({ o: offset })).toString("base64url");
}

export function decodeCursor(cursor?: string): number {
  if (!cursor) return 0;
  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
    return typeof parsed.o === "number" ? parsed.o : 0;
  } catch {
    return 0;
  }
}
