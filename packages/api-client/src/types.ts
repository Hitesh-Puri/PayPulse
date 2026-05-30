export type CurrencyCode = "JPY" | "USD" | "INR" | "EUR";

export interface Money {
  amountMinor: number;
  currency: CurrencyCode;
}

export type TxnStatus = "pending" | "succeeded" | "failed" | "refunded" | "disputed";
export type PaymentMethod = "card" | "wallet" | "bank";

export interface Transaction {
  id: string;
  createdAt: string;
  amount: Money;
  status: TxnStatus;
  customer: { id: string; maskedName: string };
  method: PaymentMethod;
}

export type PayoutStatus = "pending" | "processing" | "paid" | "failed";

export interface Payout {
  id: string;
  createdAt: string;
  amount: Money;
  status: PayoutStatus;
  destination: string;
  failureReason?: string;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
  total: number;
}

export interface KpiSummary {
  currency: CurrencyCode;
  grossVolume: Money;
  netSettled: Money;
  successRate: number;
  refundRate: number;
  transactionCount: number;
  series: { date: string; grossMinor: number; netMinor: number }[];
  deltas: { grossVolume: number; netSettled: number; successRate: number };
}

export interface TxnFilters {
  status?: TxnStatus;
  currency?: CurrencyCode;
  search?: string;
  from?: string;
  to?: string;
  limit?: number;
}

export interface DateRange {
  days: number;
}
