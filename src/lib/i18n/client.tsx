"use client";
// FEATURE: language | OWNER: Herminio | STATUS: built
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { DictionaryKey } from "./dictionary";

type Messages = Record<DictionaryKey, string>;
type Translate = (key: DictionaryKey, vars?: Record<string, string | number>) => string;

const I18nContext = createContext<{ t: Translate } | null>(null);

export function I18nProvider({ messages, children }: { messages: Messages; children: ReactNode }) {
  const value = useMemo(() => {
    const t: Translate = (key, vars = {}) =>
      messages[key].replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
    return { t };
  }, [messages]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT(): Translate {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useT must be used inside I18nProvider");
  return context.t;
}
