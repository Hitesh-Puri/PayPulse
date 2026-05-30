import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CurrencyCode } from "@paypulse/api-client";
import { getStatement } from "../../../lib/bff";
import { createServerFormatters } from "../../../lib/format";

const SUPPORTED: CurrencyCode[] = ["USD", "JPY", "INR", "EUR"];
const LOCALE_BY_CURRENCY: Record<CurrencyCode, string> = {
  USD: "en-US",
  JPY: "ja-JP",
  INR: "en-IN",
  EUR: "de-DE",
};

interface PageProps {
  params: { currency: string };
}

export function generateMetadata({ params }: PageProps): Metadata {
  const currency = params.currency.toUpperCase();
  return {
    title: `PayPulse Statement - ${currency}`,
    description: `Server-rendered merchant settlement statement for ${currency}.`,
  };
}

export default async function StatementPage({ params }: PageProps) {
  const currency = params.currency.toUpperCase() as CurrencyCode;
  if (!SUPPORTED.includes(currency)) notFound();

  const { kpis, recent } = await getStatement(currency);
  const fmt = createServerFormatters(LOCALE_BY_CURRENCY[currency]);

  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h1 style={{ margin: 0, fontSize: 26 }}>
          <span style={{ color: "var(--primary)" }}>●</span> PayPulse Statement
        </h1>
        <span style={{ color: "var(--muted)" }}>{currency}</span>
      </header>
      <p style={{ color: "var(--muted)", marginTop: 4 }}>
        Last 30 days · generated {fmt.date(Date.now(), { dateStyle: "full" })}
      </p>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 16,
          marginTop: 24,
        }}
      >
        <Metric label="Gross volume" value={fmt.money(kpis.grossVolume)} />
        <Metric label="Net settled" value={fmt.money(kpis.netSettled)} />
        <Metric label="Success rate" value={fmt.percent(kpis.successRate)} />
        <Metric label="Transactions" value={fmt.number(kpis.transactionCount)} />
      </section>

      <h2 style={{ marginTop: 40, fontSize: 18 }}>Recent transactions</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 14 }}>
        <thead>
          <tr style={{ color: "var(--muted)", textAlign: "left" }}>
            <th style={{ padding: "8px 0" }}>Date</th>
            <th>Customer</th>
            <th style={{ textAlign: "right" }}>Amount</th>
            <th style={{ textAlign: "right" }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {recent.map((t) => (
            <tr key={t.id} style={{ borderTop: "1px solid var(--border)" }}>
              <td style={{ padding: "10px 0" }}>{fmt.date(t.createdAt, { dateStyle: "medium" })}</td>
              <td>{t.customer.maskedName}</td>
              <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                {fmt.money(t.amount)}
              </td>
              <td style={{ textAlign: "right", textTransform: "capitalize" }}>{t.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <footer style={{ marginTop: 48, color: "var(--muted)", fontSize: 12 }}>
        This statement is server-rendered (SSR) for fast first paint and shareability.
      </footer>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: 16,
      }}
    >
      <div style={{ color: "var(--muted)", fontSize: 12, textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>{value}</div>
    </div>
  );
}
