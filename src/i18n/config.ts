/**
 * Internationalisation configuration.
 *
 * French is the default (and currently only enabled) language. Arabic is
 * declared with its RTL direction so that adding it later only requires
 * enabling it here, adding `dictionaries/ar.ts` and routing by locale.
 * The UI already uses logical CSS properties (ps-/pe-/ms-/me-/start/end)
 * so the layout mirrors automatically when `dir="rtl"`.
 */
export const locales = {
  fr: { code: "fr", label: "Français", dir: "ltr", intl: "fr-FR", enabled: true },
  ar: { code: "ar", label: "العربية", dir: "rtl", intl: "ar-TN", enabled: false },
} as const;

export type Locale = keyof typeof locales;

export const defaultLocale: Locale = "fr";

export function getLocaleConfig(locale: Locale = defaultLocale) {
  return locales[locale] ?? locales[defaultLocale];
}
