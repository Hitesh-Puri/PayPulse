import { createRoot } from "react-dom/client";
import { registerApplication, start, type LifeCycles } from "single-spa";
import { I18nextProvider } from "@paypulse/i18n";
import "@paypulse/ui-kit/styles.css";
import { Chrome } from "./Chrome";
import { i18n, mfeProps } from "./singletons";

// 1. Render the persistent chrome (nav + currency/language switchers).
const chromeEl = document.getElementById("pp-chrome")!;
createRoot(chromeEl).render(
  <I18nextProvider i18n={i18n}>
    <Chrome />
  </I18nextProvider>,
);

// 2. Register MFEs by route. Each receives the shared singletons as customProps.
const outlet = () => document.getElementById("mfe-outlet")!;
// Import map (injected by vite-plugin-single-spa) resolves bare specifiers to each MFE dev server.
const loadMfe = (name: string) => () => import(/* @vite-ignore */ name) as Promise<LifeCycles>;

registerApplication({
  name: "@paypulse/mfe-dashboard",
  app: loadMfe("@paypulse/mfe-dashboard"),
  activeWhen: (location) => location.pathname === "/" || location.pathname.startsWith("/dashboard"),
  customProps: () => ({ ...mfeProps(), domElement: outlet() }),
});

registerApplication({
  name: "@paypulse/mfe-transactions",
  app: loadMfe("@paypulse/mfe-transactions"),
  activeWhen: (location) => location.pathname.startsWith("/transactions"),
  customProps: () => ({ ...mfeProps(), domElement: outlet() }),
});

registerApplication({
  name: "@paypulse/mfe-payouts",
  app: loadMfe("@paypulse/mfe-payouts"),
  activeWhen: (location) => location.pathname.startsWith("/payouts"),
  customProps: () => ({ ...mfeProps(), domElement: outlet() }),
});

// 3. Default route -> dashboard.
if (window.location.pathname === "/") {
  window.history.replaceState(null, "", "/dashboard");
}

start({ urlRerouteOnly: true });
