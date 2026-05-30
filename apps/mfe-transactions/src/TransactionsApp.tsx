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
import { useSharedState, type SharedStore } from "@paypulse/shell";
import type { Transaction } from "@paypulse/api-client";
import { useTransactionFeed } from "./useTransactionFeed";
import { TransactionFilters } from "./TransactionFilters";

export interface TransactionsAppProps {
  store: SharedStore;
}

export function TransactionsApp({ store }: TransactionsAppProps) {
  const { t } = useTranslation();
  const fmt = useFormatters();
  const { currency } = useSharedState(store);
  const { filters, setFilters, rows, total, newCount, resetNewCount, query } =
    useTransactionFeed(currency);

  const columns: Column<Transaction>[] = useMemo(
    () => [
      { key: "id", header: t("transactions.id"), width: 160, render: (r) => r.id },
      {
        key: "date",
        header: t("transactions.date"),
        width: 180,
        render: (r) => fmt.date(r.createdAt),
      },
      { key: "customer", header: t("transactions.customer"), render: (r) => r.customer.maskedName },
      { key: "method", header: t("transactions.method"), width: 100, render: (r) => r.method },
      {
        key: "amount",
        header: t("transactions.amount"),
        width: 140,
        align: "right",
        render: (r) => <MoneyText value={r.amount} locale={fmt.locale} />,
      },
      {
        key: "status",
        header: t("transactions.status"),
        width: 140,
        render: (r) => <StatusBadge status={r.status} label={t(`status.${r.status}`)} />,
      },
    ],
    [t, fmt],
  );

  return (
    <div style={{ padding: tokens.space(6), maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: tokens.space(3), marginBottom: tokens.space(4) }}>
        <h1 style={{ fontSize: 22, margin: 0 }}>{t("transactions.title")}</h1>
        <span style={{ color: tokens.color.textMuted, fontSize: 13 }}>{fmt.number(total)}</span>
        {newCount > 0 && (
          <Button size="sm" variant="secondary" onClick={resetNewCount}>
            {t("transactions.newCount", { count: newCount })}
          </Button>
        )}
      </div>

      <TransactionFilters filters={filters} onChange={setFilters} />

      <AsyncBoundary
        isLoading={query.isLoading}
        error={query.isError ? { message: t("errors.loadTransactions") } : null}
        isEmpty={!query.isLoading && rows.length === 0}
        onRetry={() => void query.refetch()}
        empty={<EmptyState title={t("transactions.empty")} description={t("transactions.emptyHint")} />}
      >
        <DataTable<Transaction>
          rows={rows}
          rowKey={(r) => r.id}
          columns={columns}
          estimatedRowHeight={52}
          isFetchingNextPage={query.isFetchingNextPage}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
          }}
        />
      </AsyncBoundary>
    </div>
  );
}
