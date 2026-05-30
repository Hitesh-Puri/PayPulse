import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { Column } from "../types";
import { tokens } from "../tokens";

export interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  /** Fired when the user scrolls near the end - drives pagination. */
  onEndReached?: () => void;
  /** Distance in px from the bottom at which onEndReached fires. */
  endReachedThreshold?: number;
  /** Estimated row height for virtualization. */
  estimatedRowHeight?: number;
  /** Rendered as a footer row while the next page loads. */
  isFetchingNextPage?: boolean;
  height?: number | string;
  emptyState?: ReactNode;
  onRowClick?: (row: T) => void;
}

const HEADER_HEIGHT = 40;

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  onEndReached,
  endReachedThreshold = 320,
  estimatedRowHeight = 52,
  isFetchingNextPage = false,
  height = 560,
  emptyState,
  onRowClick,
}: DataTableProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimatedRowHeight,
    overscan: 12,
  });

  useEffect(() => {
    const el = parentRef.current;
    if (!el || !onEndReached) return;
    const handle = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      if (scrollHeight - scrollTop - clientHeight < endReachedThreshold) {
        onEndReached();
      }
    };
    el.addEventListener("scroll", handle, { passive: true });
    return () => el.removeEventListener("scroll", handle);
  }, [onEndReached, endReachedThreshold]);

  const gridTemplate = columns.map((c) => (c.width ? `${c.width}px` : "1fr")).join(" ");

  return (
    <div
      style={{
        border: `1px solid ${tokens.color.border}`,
        borderRadius: tokens.radius.lg,
        overflow: "hidden",
        background: tokens.color.surface,
      }}
    >
      <div
        role="row"
        style={{
          display: "grid",
          gridTemplateColumns: gridTemplate,
          height: HEADER_HEIGHT,
          alignItems: "center",
          padding: `0 ${tokens.space(4)}`,
          gap: tokens.space(3),
          background: tokens.color.surfaceAlt,
          borderBottom: `1px solid ${tokens.color.border}`,
          fontSize: 12,
          fontWeight: 600,
          color: tokens.color.textMuted,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
        }}
      >
        {columns.map((col) => (
          <div key={col.key} style={{ textAlign: col.align ?? "left" }}>
            {col.header}
          </div>
        ))}
      </div>

      {rows.length === 0 && emptyState ? (
        emptyState
      ) : (
        <div ref={parentRef} style={{ height, overflowY: "auto" }}>
          <div style={{ height: virtualizer.getTotalSize(), position: "relative", width: "100%" }}>
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index];
              return (
                <div
                  key={rowKey(row)}
                  role="row"
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    transform: `translateY(${virtualRow.start}px)`,
                    height: virtualRow.size,
                    display: "grid",
                    gridTemplateColumns: gridTemplate,
                    alignItems: "center",
                    gap: tokens.space(3),
                    padding: `0 ${tokens.space(4)}`,
                    borderBottom: `1px solid ${tokens.color.border}`,
                    fontSize: 13,
                    color: tokens.color.text,
                    cursor: onRowClick ? "pointer" : "default",
                  }}
                >
                  {columns.map((col) => (
                    <div
                      key={col.key}
                      style={{
                        textAlign: col.align ?? "left",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {col.render(row)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          {isFetchingNextPage && (
            <div
              style={{
                padding: tokens.space(3),
                textAlign: "center",
                fontSize: 12,
                color: tokens.color.textMuted,
              }}
            >
              Loading more...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
