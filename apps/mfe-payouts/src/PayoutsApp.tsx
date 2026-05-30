import { useMemo } from "react";
import {
  AsyncBoundary,
  Button,
  DataTable,
  EmptyState,
  MoneyText,
  StatusBadge,
  tokens,
  type Column,
} from "@paypulse/ui-kit";
import { useTranslation, useFormatters } from "@paypulse/i18n";
import { usePayouts, useRetryPayout, type Payout } from "@paypulse/api-client";

export function PayoutsApp() {
  const { t } = useTranslation();
  const fmt = useFormatters();
  const query = usePayouts(30);
  const retry = useRetryPayout();

  const rows: Payout[] = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const columns: Column<Payout>[] = useMemo(
    () => [
      { key: "id", header: "ID", width: 150, render: (r) => r.id },
      { key: "date", header: t("transactions.date"), width: 160, render: (r) => fmt.date(r.createdAt, { dateStyle: "medium" }) },
      { key: "destination", header: t("payouts.destination"), render: (r) => r.destination },
      {
        key: "amount",
        header: t("transactions.amount"),
        width: 150,
        align: "right",
        render: (r) => <MoneyText value={r.amount} locale={fmt.locale} />,
      },
      {
        key: "status",
        header: t("transactions.status"),
        width: 130,
        render: (r) => <StatusBadge status={r.status} label={t(`status.${r.status}`)} />,
      },
      {
        key: "action",
        header: "",
        width: 130,
        align: "right",
        render: (r) =>
          r.status === "failed" ? (
            <Button
              size="sm"
              variant="secondary"
              loading={retry.isPending && retry.variables?.payoutId === r.id}
              onClick={() => retry.mutate({ payoutId: r.id })}
            >
              {retry.isPending && retry.variables?.payoutId === r.id
                ? t("payouts.retrying")
                : t("payouts.retry")}
            </Button>
          ) : null,
      },
    ],
    [t, fmt, retry],
  );

  return (
    <div style={{ padding: tokens.space(6), maxWidth: 1200, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, margin: `0 0 ${tokens.space(4)}` }}>{t("payouts.title")}</h1>

      <AsyncBoundary
        isLoading={query.isLoading}
        error={query.isError ? { message: t("errors.loadPayouts") } : null}
        isEmpty={!query.isLoading && rows.length === 0}
        onRetry={() => void query.refetch()}
        empty={<EmptyState title={t("payouts.empty")} />}
      >
        <DataTable<Payout>
          rows={rows}
          rowKey={(r) => r.id}
          columns={columns}
          estimatedRowHeight={56}
          isFetchingNextPage={query.isFetchingNextPage}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
          }}
        />
      </AsyncBoundary>
    </div>
  );
}
