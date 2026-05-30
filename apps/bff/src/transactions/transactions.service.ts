import { Injectable } from "@nestjs/common";
import { CacheService } from "../common/cache.service";
import { CircuitBreaker, decodeCursor, encodeCursor, withRetry } from "../common/resilience";
import { MockProvider } from "../domain/mock-data";
import type { Page, Transaction } from "../domain/models";
import type { ListTransactionsDto } from "./list-transactions.dto";

@Injectable()
export class TransactionsService {
  private readonly breaker = new CircuitBreaker(5, 10_000);

  constructor(
    private readonly provider: MockProvider,
    private readonly cache: CacheService,
  ) {}

  async list(query: ListTransactionsDto): Promise<Page<Transaction>> {
    const key = `txns:${JSON.stringify(query)}`;
    return this.cache.wrap(key, 5_000, () =>
      this.breaker.execute(() => withRetry(() => this.query(query), { retries: 2, baseMs: 150 })),
    );
  }

  private async query(query: ListTransactionsDto): Promise<Page<Transaction>> {
    const { cursor, limit, status, currency, search, from, to } = query;

    const filtered = this.provider.allTransactions().filter((t) => {
      if (status && t.status !== status) return false;
      if (currency && t.amount.currency !== currency) return false;
      if (from && t.createdAt < from) return false;
      if (to && t.createdAt > to) return false;
      if (search) {
        const needle = search.toLowerCase();
        if (
          !t.id.toLowerCase().includes(needle) &&
          !t.customer.maskedName.toLowerCase().includes(needle)
        ) {
          return false;
        }
      }
      return true;
    });

    const offset = decodeCursor(cursor);
    const items = filtered.slice(offset, offset + limit);
    const nextOffset = offset + limit;
    const nextCursor = nextOffset < filtered.length ? encodeCursor(nextOffset) : null;

    return { items, nextCursor, total: filtered.length };
  }
}
