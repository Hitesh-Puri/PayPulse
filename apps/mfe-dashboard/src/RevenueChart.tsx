import { memo, useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { tokens } from "@paypulse/ui-kit";
import { useFormatters } from "@paypulse/i18n";
import type { KpiSummary } from "@paypulse/api-client";

interface RevenueChartProps {
  series: KpiSummary["series"];
  currency: string;
}

/** Memoized so it only re-renders when the series or currency change. */
export const RevenueChart = memo(function RevenueChart({ series, currency }: RevenueChartProps) {
  const fmt = useFormatters();

  const data = useMemo(
    () =>
      series.map((point) => ({
        date: point.date.slice(5),
        gross: point.grossMinor,
        net: point.netMinor,
      })),
    [series],
  );

  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="grossFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={tokens.color.primary} stopOpacity={0.5} />
              <stop offset="100%" stopColor={tokens.color.primary} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey="date" tick={{ fill: tokens.color.textMuted, fontSize: 11 }} />
          <YAxis
            width={64}
            tick={{ fill: tokens.color.textMuted, fontSize: 11 }}
            tickFormatter={(v: number) => fmt.money({ amountMinor: v, currency })}
          />
          <Tooltip
            formatter={(v: number) => fmt.money({ amountMinor: v, currency })}
            contentStyle={{
              background: tokens.color.surfaceAlt,
              border: `1px solid ${tokens.color.border}`,
              borderRadius: 8,
              color: tokens.color.text,
            }}
          />
          <Area
            type="monotone"
            dataKey="gross"
            stroke={tokens.color.primary}
            strokeWidth={2}
            fill="url(#grossFill)"
          />
          <Area type="monotone" dataKey="net" stroke={tokens.color.info} strokeWidth={2} fill="transparent" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});
