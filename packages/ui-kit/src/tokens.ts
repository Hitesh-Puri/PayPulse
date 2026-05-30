/**
 * Design tokens for the PayPulse design system.
 * Exposed both as a typed TS object (for inline styles) and as CSS variables
 * (see styles/tokens.css) so consumers can theme via CSS or use values directly.
 */
export const tokens = {
  color: {
    bg: "var(--pp-color-bg, #0b0f17)",
    surface: "var(--pp-color-surface, #141a24)",
    surfaceAlt: "var(--pp-color-surface-alt, #1c2430)",
    border: "var(--pp-color-border, #28313f)",
    text: "var(--pp-color-text, #e8edf4)",
    textMuted: "var(--pp-color-text-muted, #97a3b6)",
    primary: "var(--pp-color-primary, #ff3b5b)",
    primaryText: "var(--pp-color-primary-text, #ffffff)",
    success: "var(--pp-color-success, #2dd4a7)",
    warning: "var(--pp-color-warning, #f5b740)",
    danger: "var(--pp-color-danger, #ff5d5d)",
    info: "var(--pp-color-info, #4aa3ff)",
  },
  radius: {
    sm: "6px",
    md: "10px",
    lg: "16px",
    pill: "999px",
  },
  space: (n: number) => `${n * 4}px`,
  font: {
    family:
      "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  shadow: {
    md: "0 4px 16px rgba(0,0,0,0.35)",
  },
} as const;

export type Tokens = typeof tokens;
