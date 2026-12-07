// FEATURE: language | OWNER: Herminio | STATUS: built
// Gives Server Components a translate function.
import { translate, type DictionaryKey } from "./dictionary";

export type T = (key: DictionaryKey, vars?: Record<string, string | number>) => string;

export async function getT(): Promise<{ t: T }> {
  return { t: translate };
}
