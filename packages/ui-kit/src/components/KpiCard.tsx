import type { ReactNode } from "react";
import { tokens } from "../tokens";
import { Skeleton } from "./Skeleton";

export interface KpiCardProps {
  label: ReactNode;
  value: ReactNode;
  delta?: { value: string; positive: boolean };
  hint?: ReactNode;
  loading?: boolean;
}

export function KpiCard({ label, value, delta, hint, loading = false }: KpiCardProps) {
  return (
    <div
      style={{
        background: tokens.color.surface,
        border: `1px solid ${tokens.color.border}`,
        borderRadius: tokens.radius.lg,
        padding: tokens.space(4),
        display: "flex",
        flexDirection: "column",
        gap: tokens.space(2),
        minWidth: 0,
      }}
    >
      <span style={{ fontSize: 12, color: tokens.color.textMuted, textTransform: "uppercase", letterSpacing: "0.04em" }}>
        {label}
      </span>
      {loading ? (
        <Skeleton width={120} height={26} />
      ) : (
        <span style={{ fontSize: 24, fontWeight: 700, color: tokens.color.text }}>{value}</span>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: tokens.space(2) }}>
        {delta && !loading && (
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: delta.positive ? tokens.color.success : tokens.color.danger,
            }}
          >
            {delta.positive ? "▲" : "▼"} {delta.value}
          </span>
        )}
        {hint && <span style={{ fontSize: 12, color: tokens.color.textMuted }}>{hint}</span>}
      </div>
    </div>
  );
}
