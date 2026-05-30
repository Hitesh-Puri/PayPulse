import { forwardRef } from "react";
import type { ButtonHTMLAttributes, CSSProperties } from "react";
import { tokens } from "../tokens";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const base: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: tokens.space(2),
  border: "1px solid transparent",
  borderRadius: tokens.radius.md,
  fontFamily: tokens.font.family,
  fontWeight: 600,
  cursor: "pointer",
  transition: "filter 120ms ease, opacity 120ms ease",
  whiteSpace: "nowrap",
};

const sizes: Record<ButtonSize, CSSProperties> = {
  sm: { padding: "6px 12px", fontSize: 13 },
  md: { padding: "9px 16px", fontSize: 14 },
};

const variants: Record<ButtonVariant, CSSProperties> = {
  primary: { background: tokens.color.primary, color: tokens.color.primaryText },
  secondary: {
    background: tokens.color.surfaceAlt,
    color: tokens.color.text,
    borderColor: tokens.color.border,
  },
  ghost: { background: "transparent", color: tokens.color.text },
  danger: { background: tokens.color.danger, color: "#fff" },
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, disabled, children, style, ...rest },
  ref,
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      style={{
        ...base,
        ...sizes[size],
        ...variants[variant],
        opacity: isDisabled ? 0.55 : 1,
        cursor: isDisabled ? "not-allowed" : "pointer",
        ...style,
      }}
      {...rest}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
});

function Spinner() {
  return (
    <span
      aria-hidden
      style={{
        width: 14,
        height: 14,
        borderRadius: "50%",
        border: "2px solid rgba(255,255,255,0.4)",
        borderTopColor: "#fff",
        animation: "pp-spin 0.7s linear infinite",
      }}
    />
  );
}
