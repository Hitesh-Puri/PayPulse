import type { ReactNode } from "react";
import type { UiError } from "../types";
import { SkeletonRows } from "./Skeleton";
import { ErrorState } from "./ErrorState";
import { EmptyState } from "./EmptyState";

export interface AsyncBoundaryProps {
  isLoading: boolean;
  error?: UiError | null;
  isEmpty?: boolean;
  /** Custom loading node; defaults to skeleton rows. */
  loading?: ReactNode;
  /** Custom error renderer; receives the error. Defaults to ErrorState. */
  error_fallback?: (error: UiError) => ReactNode;
  /** Custom empty node; defaults to a generic EmptyState. */
  empty?: ReactNode;
  onRetry?: () => void;
  children: ReactNode;
}

/**
 * Declarative wrapper that renders the correct UI for the four async states:
 * loading -> error -> empty -> success. Keeps every data view consistent.
 */
export function AsyncBoundary({
  isLoading,
  error,
  isEmpty = false,
  loading,
  error_fallback,
  empty,
  onRetry,
  children,
}: AsyncBoundaryProps) {
  if (isLoading) return <>{loading ?? <SkeletonRows />}</>;

  if (error) {
    if (error_fallback) return <>{error_fallback(error)}</>;
    return <ErrorState message={error.message} onRetry={onRetry} />;
  }

  if (isEmpty) {
    return <>{empty ?? <EmptyState title="Nothing here yet" description="No data to display." />}</>;
  }

  return <>{children}</>;
}
