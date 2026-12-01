import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "@/lib/supabase/public";
import { normalizeSearch } from "@/lib/utils";
import { PAGE_SIZE } from "@/features/catalog/params";
import { TAGS } from "./tags";
import { PRODUCT_CARD_SELECT, PRODUCT_DETAIL_SELECT, mapCollection, mapProductCard, mapProductDetail } from "./mappers";
import { getBrands, getCategories } from "./site";
import type {
  CatalogFacets,
  CatalogFilters,
  CatalogResult,
  Collection,
  ProductCard,
  ProductDetail,
} from "@/types/models";

function failed(scope: string, error: unknown) {
  console.error(`[data:${scope}]`, error);
  cacheLife("seconds");
}

/** Escapes characters that have a meaning in PostgREST/LIKE patterns. */
function likeTerm(input: string) {
  return normalizeSearch(input).replace(/[%_*\\,()"]/g, " ").replace(/\s+/g, " ").trim();
}

export async function getCatalog(filters: CatalogFilters, collectionId?: string): Promise<CatalogResult> {
  "use cache";
  cacheTag(TAGS.products, TAGS.collections);
  cacheLife("hours");

  const empty: CatalogResult = { products: [], total: 0, pageSize: PAGE_SIZE, page: filters.page };
  const sb = getPublicClient();
  if (!sb) return empty;

  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);

  let query = sb.from("products").select(PRODUCT_CARD_SELECT, { count: "exact" }).eq("is_published", true);

  if (collectionId) {
    const { data: links, error } = await sb
      .from("collection_products")
      .select("product_id")
      .eq("collection_id", collectionId);
    if (error) {
      failed("catalog:collection", error);
      return empty;
    }
    const ids = (links ?? []).map((l) => String(l.product_id));
    if (ids.length === 0) return empty;
    query = query.in("id", ids);
  }

  if (filters.categories.length) {
    const ids = categories.filter((c) => filters.categories.includes(c.slug)).map((c) => c.id);
    if (ids.length === 0) return empty;
    query = query.in("category_id", ids);
  }
  if (filters.brands.length) {
    const ids = brands.filter((b) => filters.brands.includes(b.slug)).map((b) => b.id);
    if (ids.length === 0) return empty;
    query = query.in("brand_id", ids);
  }
  if (filters.shapes.length) query = query.in("frame_shape", filters.shapes);
  if (filters.colors.length) query = query.in("frame_color", filters.colors);
  if (filters.genders.length) query = query.in("gender", filters.genders);
  if (filters.availability.length) query = query.in("stock_status", filters.availability);
  if (filters.isNew) query = query.eq("is_new", true);
  if (filters.minPrice != null) query = query.gte("effective_price", filters.minPrice);
  if (filters.maxPrice != null) query = query.lte("effective_price", filters.maxPrice);
  if (filters.q) {
    const term = likeTerm(filters.q);
    if (term) query = query.ilike("search_text", `%${term}%`);
  }

  switch (filters.sort) {
    case "price_asc":
      query = query.order("effective_price", { ascending: true }).order("created_at", { ascending: false });
      break;
    case "price_desc":
      query = query.order("effective_price", { ascending: false }).order("created_at", { ascending: false });
      break;
    case "popular":
      query = query.order("view_count", { ascending: false }).order("contact_count", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }
  query = query.order("id");

  // Progressive loading: page N shows the first N * PAGE_SIZE products.
  const { data, error, count } = await query.range(0, filters.page * PAGE_SIZE - 1);
  if (error) {
    failed("catalog", error);
    return empty;
  }
  return {
    products: (data ?? []).map(mapProductCard),
    total: count ?? 0,
    pageSize: PAGE_SIZE,
    page: filters.page,
  };
}

export async function getCatalogFacets(): Promise<CatalogFacets> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");
  const fallback: CatalogFacets = { shapes: [], colors: [], materials: [], min_price: 0, max_price: 0 };
  const sb = getPublicClient();
  if (!sb) return fallback;
  const { data, error } = await sb.rpc("catalog_facets");
  if (error || !data) {
    if (error) failed("facets", error);
    return fallback;
  }
  const d = data as Record<string, unknown>;
  const arr = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
  return {
    shapes: arr(d.shapes),
    colors: arr(d.colors),
    materials: arr(d.materials),
    min_price: Math.floor(Number(d.min_price) || 0),
    max_price: Math.ceil(Number(d.max_price) || 0),
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheTag(TAGS.products, `product:${slug}`);
  cacheLife("hours");
  const sb = getPublicClient();
  if (!sb) return null;
  const { data, error } = await sb
    .from("products")
    .select(PRODUCT_DETAIL_SELECT)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) {
    failed("product", error);
    return null;
  }
  return data ? mapProductDetail(data) : null;
}

export async function getRelatedProducts(product: { id: string; categoryId: string | null; brandSlug: string | null }) {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");
  const sb = getPublicClient();
  if (!sb) return [];
  let query = sb
    .from("products")
    .select(PRODUCT_CARD_SELECT)
    .eq("is_published", true)
    .neq("id", product.id)
    .order("view_count", { ascending: false })
    .limit(8);
  if (product.categoryId) query = query.eq("category_id", product.categoryId);
  const { data, error } = await query;
  if (error) {
    failed("related", error);
    return [];
  }
  const items = (data ?? []).map(mapProductCard);
  // Same brand first.
  return items.sort((a, b) => Number(b.brand?.slug === product.brandSlug) - Number(a.brand?.slug === product.brandSlug));
}

export type HighlightMode = "bestsellers" | "featured" | "new" | "manual";

export async function getHighlightedProducts(mode: HighlightMode, ids: string[] = [], limit = 10): Promise<ProductCard[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");
  const sb = getPublicClient();
  if (!sb) return [];
  let query = sb.from("products").select(PRODUCT_CARD_SELECT).eq("is_published", true);
  if (mode === "manual") {
    if (ids.length === 0) return [];
    query = query.in("id", ids);
  } else if (mode === "featured") query = query.eq("is_featured", true);
  else if (mode === "new") query = query.eq("is_new", true);
  else query = query.eq("is_bestseller", true);
  const { data, error } = await query.order("view_count", { ascending: false }).order("created_at", { ascending: false }).limit(limit);
  if (error) {
    failed("highlight", error);
    return [];
  }
  let products = (data ?? []).map(mapProductCard);
  if (mode === "manual") products = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is ProductCard => !!p);
  // Fall back to the most recent products so the section never stays empty.
  if (products.length === 0 && mode !== "manual") {
    const { data: latest } = await sb
      .from("products")
      .select(PRODUCT_CARD_SELECT)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    products = (latest ?? []).map(mapProductCard);
  }
  return products;
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  "use cache";
  cacheTag(TAGS.collections);
  cacheLife("days");
  const sb = getPublicClient();
  if (!sb) return null;
  const { data, error } = await sb.from("collections").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (error) {
    failed("collection", error);
    return null;
  }
  return data ? mapCollection(data) : null;
}

/** Number of published products per collection / brand (for listing pages). */
export async function getProductCounts(): Promise<{ byBrand: Record<string, number>; byCollection: Record<string, number> }> {
  "use cache";
  cacheTag(TAGS.products, TAGS.collections);
  cacheLife("hours");
  const sb = getPublicClient();
  const result = { byBrand: {} as Record<string, number>, byCollection: {} as Record<string, number> };
  if (!sb) return result;
  const [{ data: products }, { data: links }] = await Promise.all([
    sb.from("products").select("id,brand_id").eq("is_published", true),
    sb.from("collection_products").select("collection_id,product_id"),
  ]);
  const published = new Set((products ?? []).map((p) => String(p.id)));
  for (const p of products ?? []) {
    if (p.brand_id) result.byBrand[String(p.brand_id)] = (result.byBrand[String(p.brand_id)] ?? 0) + 1;
  }
  for (const l of links ?? []) {
    if (published.has(String(l.product_id))) {
      result.byCollection[String(l.collection_id)] = (result.byCollection[String(l.collection_id)] ?? 0) + 1;
    }
  }
  return result;
}

/** Slugs for the sitemap. */
export async function getAllProductSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");
  const sb = getPublicClient();
  if (!sb) return [];
  const { data } = await sb.from("products").select("slug,updated_at").eq("is_published", true).limit(5000);
  return (data ?? []).map((r) => ({ slug: String(r.slug), updated_at: String(r.updated_at) }));
}
