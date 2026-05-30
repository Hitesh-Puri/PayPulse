import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { ErrorState } from "./ErrorState";

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Optional fallback renderer. */
  fallback?: (error: Error, reset: () => void) => ReactNode;
  /** Called on capture - wire this to Sentry. */
  onError?: (error: Error, info: ErrorInfo) => void;
  /** Label used in the default fallback (e.g. the MFE name). */
  name?: string;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Class error boundary used to isolate micro-frontend crashes so one failing
 * MFE cannot take down the whole shell. Reports to the injected `onError`.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  reset = (): void => this.setState({ error: null });

  override render(): ReactNode {
    const { error } = this.state;
    if (error) {
      if (this.props.fallback) return this.props.fallback(error, this.reset);
      return (
        <ErrorState
          title={this.props.name ? `${this.props.name} failed to load` : "This section failed to load"}
          message={error.message}
          onRetry={this.reset}
        />
      );
    }
    return this.props.children;
  }
}
