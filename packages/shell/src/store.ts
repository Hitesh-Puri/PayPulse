import { useSyncExternalStore } from "react";
import type { CurrencyCode } from "@paypulse/api-client";
import type { Language } from "@paypulse/i18n";

export interface SharedState {
  currency: CurrencyCode;
  language: Language;
}

export interface SharedStore {
  getState: () => SharedState;
  setCurrency: (currency: CurrencyCode) => void;
  setLanguage: (language: Language) => void;
  subscribe: (listener: () => void) => () => void;
}

/**
 * Tiny observable store for cross-MFE app state (selected currency/language).
 * Created once in the root-config and shared with every MFE via single-spa
 * custom props, so the whole app stays in sync without a heavy global lib.
 */
export function createSharedStore(initial: SharedState): SharedStore {
  let state = initial;
  const listeners = new Set<() => void>();

  const emit = () => listeners.forEach((l) => l());

  return {
    getState: () => state,
    setCurrency: (currency) => {
      if (currency === state.currency) return;
      state = { ...state, currency };
      emit();
    },
    setLanguage: (language) => {
      if (language === state.language) return;
      state = { ...state, language };
      emit();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Subscribe a React component to the shared store. */
export function useSharedState(store: SharedStore): SharedState {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
