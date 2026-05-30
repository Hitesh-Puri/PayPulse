import { Injectable } from "@nestjs/common";
import { CacheService } from "../common/cache.service";
import { MockProvider } from "../domain/mock-data";
import type { CurrencyCode, KpiSummary, Transaction } from "../domain/models";

@Injectable()
export class KpisService {
  constructor(
    private readonly provider: MockProvider,
    private readonly cache: CacheService,
  ) {}

  async summary(currency: CurrencyCode, days = 14): Promise<KpiSummary> {
    return this.cache.wrap(`kpis:${currency}:${days}`, 10_000, () => this.compute(currency, days));
  }

  private compute(currency: CurrencyCode, days: number): KpiSummary {
    const txns = this.provider.allTransactions().filter((t) => t.amount.currency === currency);

    const succeeded = txns.filter((t) => t.status === "succeeded");
    const refunded = txns.filter((t) => t.status === "refunded");
    const grossMinor = succeeded.reduce((sum, t) => sum + t.amount.amountMinor, 0);
    const refundMinor = refunded.reduce((sum, t) => sum + t.amount.amountMinor, 0);
    const netMinor = grossMinor - refundMinor;

    const successRate = txns.length ? succeeded.length / txns.length : 0;
    const refundRate = succeeded.length ? refunded.length / succeeded.length : 0;

    return {
      currency,
      grossVolume: { amountMinor: grossMinor, currency },
      netSettled: { amountMinor: netMinor, currency },
      successRate,
      refundRate,
      transactionCount: txns.length,
      series: this.buildSeries(txns, days),
      deltas: { grossVolume: 0.084, netSettled: 0.061, successRate: 0.013 },
    };
  }

  private buildSeries(txns: Transaction[], days: number): KpiSummary["series"] {
    const buckets = new Map<string, { grossMinor: number; netMinor: number }>();
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      buckets.set(d.toISOString().slice(0, 10), { grossMinor: 0, netMinor: 0 });
    }

    for (const t of txns) {
      const day = t.createdAt.slice(0, 10);
      const bucket = buckets.get(day);
      if (!bucket) continue;
      if (t.status === "succeeded") {
        bucket.grossMinor += t.amount.amountMinor;
        bucket.netMinor += t.amount.amountMinor;
      } else if (t.status === "refunded") {
        bucket.netMinor -= t.amount.amountMinor;
      }
    }

    return [...buckets.entries()].map(([date, v]) => ({ date, ...v }));
  }
}
