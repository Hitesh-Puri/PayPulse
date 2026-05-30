import { Injectable } from "@nestjs/common";
import type {
  CurrencyCode,
  PaymentMethod,
  Payout,
  PayoutStatus,
  Transaction,
  TxnStatus,
} from "./models";

/** Deterministic pseudo-random generator so mock data is stable across restarts. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CURRENCIES: CurrencyCode[] = ["JPY", "USD", "INR", "EUR"];
const STATUSES: TxnStatus[] = ["succeeded", "succeeded", "succeeded", "pending", "failed", "refunded", "disputed"];
const METHODS: PaymentMethod[] = ["card", "wallet", "bank"];
const PAYOUT_STATUSES: PayoutStatus[] = ["paid", "paid", "processing", "pending", "failed"];

const NAMES = ["A. Tanaka", "S. Sharma", "M. Garcia", "K. Yamamoto", "R. Patel", "L. Muller", "J. Smith"];

/**
 * In-memory "payment provider" simulating an upstream API. In a real BFF this
 * layer would call Stripe/Adyen/PayPay provider APIs and normalize the result.
 */
@Injectable()
export class MockProvider {
  private readonly transactions: Transaction[];
  private readonly payouts: Payout[];

  constructor() {
    const rng = mulberry32(42);
    const now = Date.now();

    this.transactions = Array.from({ length: 12_000 }).map((_, i) => {
      const currency = CURRENCIES[Math.floor(rng() * CURRENCIES.length)];
      const status = STATUSES[Math.floor(rng() * STATUSES.length)];
      const base = currency === "JPY" ? 5_000 : 50_00;
      return {
        id: `txn_${(1_000_000 + i).toString(36)}`,
        createdAt: new Date(now - i * 37_000 - Math.floor(rng() * 30_000)).toISOString(),
        amount: { amountMinor: Math.floor(base + rng() * base * 40), currency },
        status,
        customer: {
          id: `cus_${Math.floor(rng() * 5000)}`,
          maskedName: NAMES[Math.floor(rng() * NAMES.length)],
        },
        method: METHODS[Math.floor(rng() * METHODS.length)],
      } satisfies Transaction;
    });

    this.payouts = Array.from({ length: 240 }).map((_, i) => {
      const currency = CURRENCIES[Math.floor(rng() * CURRENCIES.length)];
      const status = PAYOUT_STATUSES[Math.floor(rng() * PAYOUT_STATUSES.length)];
      const base = currency === "JPY" ? 500_000 : 5_000_00;
      return {
        id: `po_${(900_000 + i).toString(36)}`,
        createdAt: new Date(now - i * 86_400_000).toISOString(),
        amount: { amountMinor: Math.floor(base + rng() * base * 8), currency },
        status,
        destination: `Bank ****${1000 + Math.floor(rng() * 8999)}`,
        failureReason: status === "failed" ? "Destination account rejected the transfer" : undefined,
      } satisfies Payout;
    });
  }

  allTransactions(): Transaction[] {
    return this.transactions;
  }

  allPayouts(): Payout[] {
    return this.payouts;
  }

  findPayout(id: string): Payout | undefined {
    return this.payouts.find((p) => p.id === id);
  }

  /** Simulates retrying a failed payout - succeeds ~70% of the time. */
  retryPayout(id: string): Payout | undefined {
    const payout = this.findPayout(id);
    if (!payout) return undefined;
    payout.status = Math.random() < 0.7 ? "processing" : "failed";
    payout.failureReason = payout.status === "failed" ? "Retry failed: upstream timeout" : undefined;
    return payout;
  }

  /** Generate a brand-new transaction for the realtime stream. */
  generateLiveTransaction(): Transaction {
    const rng = Math.random;
    const currency = CURRENCIES[Math.floor(rng() * CURRENCIES.length)];
    const base = currency === "JPY" ? 5_000 : 50_00;
    const txn: Transaction = {
      id: `txn_live_${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      amount: { amountMinor: Math.floor(base + rng() * base * 40), currency },
      status: rng() < 0.85 ? "succeeded" : "pending",
      customer: { id: `cus_${Math.floor(rng() * 5000)}`, maskedName: NAMES[Math.floor(rng() * NAMES.length)] },
      method: METHODS[Math.floor(rng() * METHODS.length)],
    };
    this.transactions.unshift(txn);
    return txn;
  }
}
