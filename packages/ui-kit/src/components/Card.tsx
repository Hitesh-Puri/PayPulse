import type { HTMLAttributes, ReactNode } from "react";
import { tokens } from "../tokens";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  actions?: ReactNode;
  padded?: boolean;
}

export function Card({ title, actions, padded = true, children, style, ...rest }: CardProps) {
  return (
    <div
      style={{
        background: tokens.color.surface,
        border: `1px solid ${tokens.color.border}`,
        borderRadius: tokens.radius.lg,
        boxShadow: tokens.shadow.md,
        overflow: "hidden",
        ...style,
      }}
      {...rest}
    >
      {(title || actions) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `${tokens.space(3)} ${tokens.space(4)}`,
            borderBottom: `1px solid ${tokens.color.border}`,
          }}
        >
          <div style={{ fontWeight: 600, color: tokens.color.text }}>{title}</div>
          {actions}
        </div>
      )}
      <div style={{ padding: padded ? tokens.space(4) : 0 }}>{children}</div>
    </div>
  );
}
