import { useKpis } from "@paypulse/api-client";
import { useTranslation, useFormatters } from "@paypulse/i18n";
import { AsyncBoundary, Card, KpiCard, MoneyText, tokens } from "@paypulse/ui-kit";
import { useSharedState, type SharedStore } from "@paypulse/shell";
import { RevenueChart } from "./RevenueChart";

export interface DashboardAppProps {
  store: SharedStore;
}

export function DashboardApp({ store }: DashboardAppProps) {
  const { t } = useTranslation();
  const fmt = useFormatters();
  const { currency } = useSharedState(store);
  const { data, isLoading, error, refetch } = useKpis(currency, { days: 14 });

  return (
    <div style={{ padding: tokens.space(6), maxWidth: 1200, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, margin: `0 0 ${tokens.space(4)}` }}>{t("dashboard.title")}</h1>

      <AsyncBoundary
        isLoading={isLoading}
        error={error ? { message: t("errors.loadKpis") } : null}
        onRetry={() => void refetch()}
        loading={
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: tokens.space(3) }}>
            {[0, 1, 2, 3].map((i) => (
              <KpiCard key={i} label="" value="" loading />
            ))}
          </div>
        }
      >
        {data && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: tokens.space(3),
                marginBottom: tokens.space(4),
              }}
            >
              <KpiCard
                label={t("dashboard.grossVolume")}
                value={<MoneyText value={data.grossVolume} locale={fmt.locale} />}
                delta={{ value: fmt.percent(data.deltas.grossVolume), positive: data.deltas.grossVolume >= 0 }}
              />
              <KpiCard
                label={t("dashboard.netSettled")}
                value={<MoneyText value={data.netSettled} locale={fmt.locale} />}
                delta={{ value: fmt.percent(data.deltas.netSettled), positive: data.deltas.netSettled >= 0 }}
              />
              <KpiCard
                label={t("dashboard.successRate")}
                value={fmt.percent(data.successRate)}
                delta={{ value: fmt.percent(data.deltas.successRate), positive: data.deltas.successRate >= 0 }}
              />
              <KpiCard
                label={t("dashboard.transactions")}
                value={fmt.number(data.transactionCount)}
                hint={`${t("dashboard.refundRate")}: ${fmt.percent(data.refundRate)}`}
              />
            </div>

            <Card title={t("dashboard.revenueTrend")}>
              <RevenueChart series={data.series} currency={currency} />
            </Card>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
}
