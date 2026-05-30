import { tokens } from "../tokens";

export type BadgeStatus =
  | "pending"
  | "succeeded"
  | "failed"
  | "refunded"
  | "disputed"
  | "processing"
  | "paid";

export interface StatusBadgeProps {
  status: BadgeStatus;
  label?: string;
}

const palette: Record<BadgeStatus, { fg: string; bg: string }> = {
  succeeded: { fg: tokens.color.success, bg: "rgba(45,212,167,0.14)" },
  paid: { fg: tokens.color.success, bg: "rgba(45,212,167,0.14)" },
  pending: { fg: tokens.color.warning, bg: "rgba(245,183,64,0.14)" },
  processing: { fg: tokens.color.info, bg: "rgba(74,163,255,0.14)" },
  failed: { fg: tokens.color.danger, bg: "rgba(255,93,93,0.14)" },
  disputed: { fg: tokens.color.danger, bg: "rgba(255,93,93,0.14)" },
  refunded: { fg: tokens.color.textMuted, bg: "rgba(151,163,182,0.16)" },
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const c = palette[status];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "3px 9px",
        borderRadius: tokens.radius.pill,
        fontSize: 12,
        fontWeight: 600,
        color: c.fg,
        background: c.bg,
        textTransform: "capitalize",
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: c.fg }} aria-hidden />
      {label ?? status}
    </span>
  );
}
