import { defaultLocale, type Locale } from "./config";
import { fr, type Dictionary } from "./dictionaries/fr";

const dictionaries: Record<Locale, Dictionary> = {
  fr,
  // Arabic will get its own dictionary; French is used as a fallback until then.
  ar: fr,
};

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale] ?? fr;
}

/** Shortcut for the default locale, usable in server and client components. */
export const t = getDictionary(defaultLocale);

export type { Dictionary, Locale };
