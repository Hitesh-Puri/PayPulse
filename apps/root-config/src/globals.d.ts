/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BFF_URL?: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_STATEMENT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
