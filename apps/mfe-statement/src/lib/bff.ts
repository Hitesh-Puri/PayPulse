import type { KpiSummary, Page, Transaction, CurrencyCode } from "@paypulse/api-client";

const BFF_URL = process.env.BFF_URL ?? "http://localhost:4000";

/** Server-side fetch with short revalidation - powers the SSR statement. */
async function bffGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BFF_URL}${path}`, { next: { revalidate: 30 } });
  if (!res.ok) throw new Error(`BFF request failed: ${res.status}`);
  return (await res.json()) as T;
}

export interface StatementData {
  kpis: KpiSummary;
  recent: Transaction[];
}

export async function getStatement(currency: CurrencyCode): Promise<StatementData> {
  const [kpis, txns] = await Promise.all([
    bffGet<KpiSummary>(`/api/kpis?currency=${currency}&days=30`),
    bffGet<Page<Transaction>>(`/api/transactions?currency=${currency}&limit=10`),
  ]);
  return { kpis, recent: txns.items };
}
