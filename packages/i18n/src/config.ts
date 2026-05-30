export type Language = "en" | "ja" | "hi";

export interface LanguageMeta {
  code: Language;
  label: string;
  /** BCP-47 locale used for Intl formatting. */
  locale: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: "en", label: "English", locale: "en-US" },
  { code: "ja", label: "日本語", locale: "ja-JP" },
  { code: "hi", label: "हिन्दी", locale: "hi-IN" },
];

export const DEFAULT_LANGUAGE: Language = "en";
export const STORAGE_KEY = "paypulse.lang";

export function localeForLanguage(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.locale ?? "en-US";
}
