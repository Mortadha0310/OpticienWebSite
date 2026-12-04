import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number | null | undefined, currency = "TND", locale = "fr-FR") {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "";
  // Tunisian dinar: shops write "189 DT", not the ISO code Intl prints ("189 TND").
  if (currency.toUpperCase() === "TND") {
    const n = new Intl.NumberFormat(locale, {
      minimumFractionDigits: Number(value) % 1 === 0 ? 0 : 3,
      maximumFractionDigits: 3,
    }).format(Number(value));
    return `${n}\u00a0DT`;
  }
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: Number(value) % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(Number(value));
  } catch {
    return `${Number(value).toFixed(2)} ${currency}`;
  }
}

/** Filled-in opening hours, or none when nothing but closed days is set (a lone "Fermé" is not a timetable). */
export function openingHours(hours: { day: string; hours: string }[]) {
  const filled = hours.filter((h) => h.day && h.hours?.trim());
  return filled.some((h) => !/^ferm/i.test(h.hours.trim())) ? filled : [];
}

/** Human name of the shop's currency, for sentences ("exprimés en …"). */
export function currencyName(currency: string) {
  const c = currency.toUpperCase();
  if (c === "TND") return "dinars tunisiens (DT)";
  if (c === "EUR") return "euros (€)";
  return c;
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Lower-case + strip accents. Mirrors public.normalize_search() in SQL. */
export function normalizeSearch(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function absoluteUrl(path = "/") {
  return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Keeps digits only, suitable for wa.me and tel: links. */
export function phoneDigits(phone: string | null | undefined) {
  return (phone ?? "").replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
}

export function whatsappHref(number: string | null | undefined, message?: string) {
  const digits = phoneDigits(number).replace(/^\+/, "").replace(/^00/, "");
  if (!digits) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}

export function telHref(number: string | null | undefined) {
  const digits = phoneDigits(number);
  return digits ? `tel:${digits}` : null;
}

export function truncate(text: string | null | undefined, length = 160) {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > length ? `${clean.slice(0, length - 1).trimEnd()}…` : clean;
}

export function formatDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("fr-FR", options ?? { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function formatDateTime(value: string | Date) {
  return formatDate(value, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function pad(n: number, size = 2) {
  return String(n).padStart(size, "0");
}

export function isSafeHref(href: string | null | undefined) {
  if (!href) return false;
  return href.startsWith("/") || /^https?:\/\//i.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");
}

/** The optician's frame code printed inside a temple: lens □ bridge temple (mm). */
export function frameCode(p: { lens_width: number | null; bridge_width: number | null; temple_length: number | null }) {
  if (p.lens_width == null || p.bridge_width == null) return null;
  return `${p.lens_width}□${p.bridge_width}${p.temple_length != null ? ` ${p.temple_length}` : ""}`;
}
