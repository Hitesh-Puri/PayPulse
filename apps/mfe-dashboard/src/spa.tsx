import React from "react";
import ReactDOMClient from "react-dom/client";
import singleSpaReact from "single-spa-react";
import { MfeRoot } from "@paypulse/shell";
import type { MfeProps } from "@paypulse/shell";
import { initObservability } from "@paypulse/observability";
import "@paypulse/ui-kit/styles.css";
import { DashboardApp } from "./DashboardApp";

initObservability({ dsn: import.meta.env.VITE_SENTRY_DSN, service: "mfe-dashboard" });

type LifecycleProps = MfeProps & { domElement?: HTMLElement };

const lifecycles = singleSpaReact({
  React,
  ReactDOMClient,
  rootComponent: (props: LifecycleProps) => (
    <MfeRoot {...props} name={props.name ?? "mfe-dashboard"}>
      <DashboardApp store={props.store} />
    </MfeRoot>
  ),
  errorBoundary: () => <div style={{ padding: 24 }}>Dashboard failed to render.</div>,
  domElementGetter: (props: LifecycleProps) =>
    props.domElement ?? document.getElementById("mfe-outlet") ?? document.body,
});

export const { bootstrap, mount, unmount } = lifecycles;
