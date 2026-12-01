import type { CatalogFilters, CatalogSort, Gender, StockStatus } from "@/types/models";

/** URL parameter names (French, SEO-friendly). */
export const PARAM = {
  q: "q",
  categories: "categorie",
  brands: "marque",
  shapes: "forme",
  colors: "couleur",
  genders: "genre",
  availability: "dispo",
  isNew: "nouveautes",
  minPrice: "prix_min",
  maxPrice: "prix_max",
  sort: "tri",
  page: "page",
} as const;

export const PAGE_SIZE = 12;

const GENDERS: Gender[] = ["homme", "femme", "enfant", "unisexe"];
const STOCK: StockStatus[] = ["in_stock", "low_stock", "out_of_stock", "on_order"];
const SORTS: CatalogSort[] = ["newest", "popular", "price_asc", "price_desc"];

type RawParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function list(v: string | string[] | undefined, max = 20) {
  const raw = Array.isArray(v) ? v.join(",") : (v ?? "");
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length <= 80),
    ),
  ).slice(0, max);
}

function price(v: string | string[] | undefined) {
  const n = Number(first(v));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

export function parseCatalogParams(params: RawParams, fixed?: Partial<CatalogFilters>): CatalogFilters {
  const sort = first(params[PARAM.sort]) as CatalogSort;
  const page = Math.min(Math.max(parseInt(first(params[PARAM.page]) ?? "1", 10) || 1, 1), 50);
  const filters: CatalogFilters = {
    q: (first(params[PARAM.q]) ?? "").trim().slice(0, 80),
    categories: list(params[PARAM.categories]),
    brands: list(params[PARAM.brands]),
    shapes: list(params[PARAM.shapes]),
    colors: list(params[PARAM.colors]),
    genders: list(params[PARAM.genders]).filter((g): g is Gender => GENDERS.includes(g as Gender)),
    availability: list(params[PARAM.availability]).filter((s): s is StockStatus => STOCK.includes(s as StockStatus)),
    isNew: first(params[PARAM.isNew]) === "1",
    minPrice: price(params[PARAM.minPrice]),
    maxPrice: price(params[PARAM.maxPrice]),
    sort: SORTS.includes(sort) ? sort : "newest",
    page,
  };
  return { ...filters, ...fixed };
}

/** Builds a query string from filters (used by the filter UI). */
export function serializeCatalogFilters(f: Partial<CatalogFilters>, omit: (keyof CatalogFilters)[] = []) {
  const sp = new URLSearchParams();
  const set = (key: string, value: string) => value && sp.set(key, value);
  if (!omit.includes("q") && f.q) set(PARAM.q, f.q);
  if (!omit.includes("categories") && f.categories?.length) set(PARAM.categories, f.categories.join(","));
  if (!omit.includes("brands") && f.brands?.length) set(PARAM.brands, f.brands.join(","));
  if (!omit.includes("shapes") && f.shapes?.length) set(PARAM.shapes, f.shapes.join(","));
  if (!omit.includes("colors") && f.colors?.length) set(PARAM.colors, f.colors.join(","));
  if (!omit.includes("genders") && f.genders?.length) set(PARAM.genders, f.genders.join(","));
  if (!omit.includes("availability") && f.availability?.length) set(PARAM.availability, f.availability.join(","));
  if (!omit.includes("isNew") && f.isNew) set(PARAM.isNew, "1");
  if (!omit.includes("minPrice") && f.minPrice != null) set(PARAM.minPrice, String(f.minPrice));
  if (!omit.includes("maxPrice") && f.maxPrice != null) set(PARAM.maxPrice, String(f.maxPrice));
  if (!omit.includes("sort") && f.sort && f.sort !== "newest") set(PARAM.sort, f.sort);
  if (!omit.includes("page") && f.page && f.page > 1) set(PARAM.page, String(f.page));
  return sp.toString();
}

export function countActiveFilters(f: CatalogFilters, fixed: (keyof CatalogFilters)[] = []) {
  let n = 0;
  const check = (k: keyof CatalogFilters, active: boolean) => {
    if (!fixed.includes(k) && active) n += 1;
  };
  check("q", !!f.q);
  check("categories", f.categories.length > 0);
  check("brands", f.brands.length > 0);
  check("shapes", f.shapes.length > 0);
  check("colors", f.colors.length > 0);
  check("genders", f.genders.length > 0);
  check("availability", f.availability.length > 0);
  check("isNew", f.isNew);
  check("minPrice", f.minPrice != null);
  check("maxPrice", f.maxPrice != null);
  return n;
}
