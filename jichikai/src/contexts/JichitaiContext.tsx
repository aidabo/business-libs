"use client";

import { createContext, useContext, type ReactNode } from "react";

/** 言葉の差し替え（key, 既定の日本語）。渡さなければ既定をそのまま使う。 */
export type JichitaiTranslate = (key: string, fallback: string) => string;

const DEFAULT_TRANSLATE: JichitaiTranslate = (_key, fallback) => fallback;

const JichitaiContext = createContext<JichitaiTranslate>(DEFAULT_TRANSLATE);

export function JichitaiProvider({ t = DEFAULT_TRANSLATE, children }: { t?: JichitaiTranslate; children: ReactNode }) {
  return <JichitaiContext.Provider value={t}>{children}</JichitaiContext.Provider>;
}

export const useJichitaiT = (): JichitaiTranslate => useContext(JichitaiContext);
