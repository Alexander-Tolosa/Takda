// FEATURE: language | OWNER: Herminio | STATUS: built (English only, Hiligaynon pending review)
// Server only: reads the language cookie and gives Server Components a translate function.
import { cookies } from "next/headers";
import { dictionary, isLanguage, translate, type DictionaryKey, type Language } from "./dictionary";

export const LANGUAGE_COOKIE = "takda_lang";

export type T = (key: DictionaryKey, vars?: Record<string, string | number>) => string;

export async function getLanguage(): Promise<Language> {
  const value = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  return isLanguage(value) ? value : "en";
}

export async function getT(): Promise<{ lang: Language; t: T }> {
  const lang = await getLanguage();
  return { lang, t: (key, vars) => translate(lang, key, vars) };
}

// The whole dictionary for one language, English filling any gap, to hand to client components.
export function messagesFor(lang: Language): Record<DictionaryKey, string> {
  return { ...dictionary.en, ...dictionary[lang] } as Record<DictionaryKey, string>;
}
