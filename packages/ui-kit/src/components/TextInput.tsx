import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { tokens } from "../tokens";

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { label, style, id, ...rest },
  ref,
) {
  return (
    <label style={{ display: "inline-flex", flexDirection: "column", gap: 4, width: "100%" }}>
      {label && (
        <span style={{ fontSize: 11, color: tokens.color.textMuted, textTransform: "uppercase" }}>
          {label}
        </span>
      )}
      <input
        ref={ref}
        id={id}
        style={{
          background: tokens.color.surfaceAlt,
          color: tokens.color.text,
          border: `1px solid ${tokens.color.border}`,
          borderRadius: tokens.radius.md,
          padding: "8px 10px",
          fontSize: 13,
          fontFamily: tokens.font.family,
          width: "100%",
          ...style,
        }}
        {...rest}
      />
    </label>
  );
});
