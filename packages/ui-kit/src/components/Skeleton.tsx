import type { CSSProperties } from "react";
import { tokens } from "../tokens";

export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: string;
  style?: CSSProperties;
}

export function Skeleton({ width = "100%", height = 14, radius = tokens.radius.sm, style }: SkeletonProps) {
  return (
    <span
      aria-hidden
      style={{
        display: "inline-block",
        width,
        height,
        borderRadius: radius,
        background: `linear-gradient(90deg, ${tokens.color.surfaceAlt} 25%, ${tokens.color.border} 37%, ${tokens.color.surfaceAlt} 63%)`,
        backgroundSize: "400px 100%",
        animation: "pp-shimmer 1.4s ease infinite",
        ...style,
      }}
    />
  );
}

export interface SkeletonRowsProps {
  rows?: number;
  height?: number;
}

export function SkeletonRows({ rows = 8, height = 40 }: SkeletonRowsProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space(2) }}>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height={height} radius={tokens.radius.md} />
      ))}
    </div>
  );
}
