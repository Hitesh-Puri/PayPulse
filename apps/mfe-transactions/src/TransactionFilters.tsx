import { memo } from "react";
import { Select, TextInput, tokens } from "@paypulse/ui-kit";
import { useTranslation } from "@paypulse/i18n";
import type { TxnStatus } from "@paypulse/api-client";
import type { FeedFilters } from "./useTransactionFeed";

interface TransactionFiltersProps {
  filters: FeedFilters;
  onChange: (next: FeedFilters) => void;
}

const STATUSES: TxnStatus[] = ["succeeded", "pending", "failed", "refunded", "disputed"];

export const TransactionFilters = memo(function TransactionFilters({
  filters,
  onChange,
}: TransactionFiltersProps) {
  const { t } = useTranslation();

  return (
    <div style={{ display: "flex", gap: tokens.space(3), alignItems: "flex-end", marginBottom: tokens.space(3) }}>
      <div style={{ flex: 1, maxWidth: 360 }}>
        <TextInput
          label={t("common.search")}
          placeholder={t("transactions.searchPlaceholder")}
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
      </div>
      <Select
        label={t("transactions.status")}
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value as FeedFilters["status"] })}
        options={[
          { value: "", label: t("common.all") },
          ...STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) })),
        ]}
      />
    </div>
  );
});
