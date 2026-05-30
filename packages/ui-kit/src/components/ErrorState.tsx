import type { ReactNode } from "react";
import { tokens } from "../tokens";
import { Button } from "./Button";

export interface ErrorStateProps {
  title?: ReactNode;
  message?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Retry",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: tokens.space(2),
        padding: tokens.space(10),
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 28 }} aria-hidden>
        !
      </div>
      <div style={{ color: tokens.color.text, fontWeight: 600 }}>{title}</div>
      {message && (
        <div style={{ color: tokens.color.textMuted, fontSize: 13, maxWidth: 380 }}>{message}</div>
      )}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} style={{ marginTop: tokens.space(2) }}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
