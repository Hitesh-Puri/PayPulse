import { useEffect, useState } from "react";
import { navigateToUrl } from "single-spa";
import { useTranslation } from "@paypulse/i18n";
import { LANGUAGES, type Language } from "@paypulse/i18n";
import { Select, tokens } from "@paypulse/ui-kit";
import { useSharedState } from "@paypulse/shell";
import type { CurrencyCode } from "@paypulse/api-client";
import { i18n, store } from "./singletons";

const NAV = [
  { href: "/dashboard", key: "nav.dashboard" },
  { href: "/transactions", key: "nav.transactions" },
  { href: "/payouts", key: "nav.payouts" },
];

const CURRENCIES: CurrencyCode[] = ["USD", "JPY", "INR", "EUR"];
const STATEMENT_URL = import.meta.env.VITE_STATEMENT_URL ?? "http://localhost:3001";

export function Chrome() {
  const { t } = useTranslation();
  const { currency, language } = useSharedState(store);
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onNav = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onNav);
    window.addEventListener("single-spa:routing-event", onNav);
    return () => {
      window.removeEventListener("popstate", onNav);
      window.removeEventListener("single-spa:routing-event", onNav);
    };
  }, []);

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: tokens.space(6),
        padding: `${tokens.space(3)} ${tokens.space(6)}`,
        borderBottom: `1px solid ${tokens.color.border}`,
        background: tokens.color.surface,
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}
    >
      <a
        href="/dashboard"
        onClick={(e) => {
          e.preventDefault();
          navigateToUrl("/dashboard");
        }}
        style={{
          fontWeight: 800,
          fontSize: 18,
          color: tokens.color.text,
          textDecoration: "none",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ color: tokens.color.primary }}>●</span> {t("common.appName")}
      </a>

      <nav style={{ display: "flex", gap: tokens.space(1), flex: 1 }}>
        {NAV.map((item) => {
          const active = path.startsWith(item.href);
          return (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                navigateToUrl(item.href);
              }}
              style={{
                padding: "8px 12px",
                borderRadius: tokens.radius.md,
                fontSize: 14,
                fontWeight: 600,
                textDecoration: "none",
                color: active ? tokens.color.text : tokens.color.textMuted,
                background: active ? tokens.color.surfaceAlt : "transparent",
              }}
            >
              {t(item.key)}
            </a>
          );
        })}
        <a
          href={STATEMENT_URL}
          target="_blank"
          rel="noreferrer"
          style={{
            padding: "8px 12px",
            borderRadius: tokens.radius.md,
            fontSize: 14,
            fontWeight: 600,
            textDecoration: "none",
            color: tokens.color.textMuted,
          }}
        >
          {t("nav.statement")} ↗
        </a>
      </nav>

      <Select
        aria-label={t("common.currency")}
        value={currency}
        onChange={(e) => store.setCurrency(e.target.value as CurrencyCode)}
        options={CURRENCIES.map((c) => ({ value: c, label: c }))}
      />
      <Select
        aria-label={t("common.language")}
        value={language}
        onChange={(e) => {
          const lng = e.target.value as Language;
          store.setLanguage(lng);
          void i18n.changeLanguage(lng);
        }}
        options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
      />
    </header>
  );
}
