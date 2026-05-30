import { Injectable, NotFoundException } from "@nestjs/common";
import { CacheService } from "../common/cache.service";
import { decodeCursor, encodeCursor } from "../common/resilience";
import { MockProvider } from "../domain/mock-data";
import type { Page, Payout } from "../domain/models";

@Injectable()
export class PayoutsService {
  constructor(
    private readonly provider: MockProvider,
    private readonly cache: CacheService,
  ) {}

  list(cursor: string | undefined, limit: number): Page<Payout> {
    const all = this.provider.allPayouts();
    const offset = decodeCursor(cursor);
    const items = all.slice(offset, offset + limit);
    const nextOffset = offset + limit;
    return {
      items,
      nextCursor: nextOffset < all.length ? encodeCursor(nextOffset) : null,
      total: all.length,
    };
  }

  /**
   * Retry a failed payout. Idempotency key ensures a retried network request
   * does not trigger a second payout - the cached result is replayed.
   */
  retry(id: string, idempotencyKey?: string): Payout {
    const cacheKey = idempotencyKey ? `payout-retry:${idempotencyKey}` : undefined;
    if (cacheKey) {
      const replayed = this.cache.get<Payout>(cacheKey);
      if (replayed) return replayed;
    }

    const payout = this.provider.retryPayout(id);
    if (!payout) throw new NotFoundException(`Payout ${id} not found`);

    this.cache.invalidate("payouts:");
    if (cacheKey) this.cache.set(cacheKey, payout, 60_000);
    return payout;
  }
}
