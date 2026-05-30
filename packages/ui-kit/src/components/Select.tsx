import type { SelectHTMLAttributes } from "react";
import { tokens } from "../tokens";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  options: SelectOption[];
  label?: string;
}

export function Select({ options, label, style, id, ...rest }: SelectProps) {
  return (
    <label style={{ display: "inline-flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <span style={{ fontSize: 11, color: tokens.color.textMuted, textTransform: "uppercase" }}>
          {label}
        </span>
      )}
      <select
        id={id}
        style={{
          background: tokens.color.surfaceAlt,
          color: tokens.color.text,
          border: `1px solid ${tokens.color.border}`,
          borderRadius: tokens.radius.md,
          padding: "8px 10px",
          fontSize: 13,
          fontFamily: tokens.font.family,
          ...style,
        }}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
