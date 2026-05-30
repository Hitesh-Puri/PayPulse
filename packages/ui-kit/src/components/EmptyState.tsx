import type { ReactNode } from "react";
import { tokens } from "../tokens";

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div
      role="status"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: tokens.space(2),
        padding: tokens.space(10),
        textAlign: "center",
        color: tokens.color.textMuted,
      }}
    >
      {icon && <div style={{ fontSize: 32, opacity: 0.8 }}>{icon}</div>}
      <div style={{ color: tokens.color.text, fontWeight: 600, fontSize: 15 }}>{title}</div>
      {description && <div style={{ maxWidth: 360, fontSize: 13 }}>{description}</div>}
      {action && <div style={{ marginTop: tokens.space(2) }}>{action}</div>}
    </div>
  );
}
