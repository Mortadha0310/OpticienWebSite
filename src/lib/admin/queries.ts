import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { mapBrand, mapCategory, mapCollection, mapImage, mapSettings, mapVariant, sortImages } from "@/lib/data/mappers";
import { isHomepageKey, parseHomepageContent, type HomepageSection } from "@/lib/validation/homepage";
import { normalizeSearch } from "@/lib/utils";
import type { ContactRequest, RequestStatus, StockStatus } from "@/types/models";

export const ADMIN_PAGE_SIZE = 20;

function likeTerm(q: string) {
  return normalizeSearch(q).replace(/[%_*\\,()"]/g, " ").trim();
}

export async function getDashboardData(sb: SupabaseClient) {
  const head = { count: "exact" as const, head: true };
  const [total, available, unavailable, published, requests, newRequests, recent, viewed, contacted, daily] = await Promise.all([
    sb.from("products").select("id", head),
    sb.from("products").select("id", head).in("stock_status", ["in_stock", "low_stock"]),
    sb.from("products").select("id", head).in("stock_status", ["out_of_stock", "on_order"]),
    sb.from("products").select("id", head).eq("is_published", true),
    sb.from("contact_requests").select("id", head),
    sb.from("contact_requests").select("id", head).eq("status", "new"),
    sb.from("contact_requests").select("id,full_name,subject,status,created_at,product_name").order("created_at", { ascending: false }).limit(6),
    sb.from("products").select("id,name,reference,view_count,images:product_images(url,sort_order,is_primary)").gt("view_count", 0).order("view_count", { ascending: false }).limit(5),
    sb.from("products").select("id,name,reference,contact_count,images:product_images(url,sort_order,is_primary)").gt("contact_count", 0).order("contact_count", { ascending: false }).limit(5),
    sb.rpc("analytics_daily", { p_days: 14 }),
  ]);

  const firstImage = (row: Record<string, unknown>) => {
    const imgs = Array.isArray(row.images) ? (row.images as { url: string; sort_order: number; is_primary: boolean }[]) : [];
    return sortImages(imgs)[0]?.url ?? null;
  };

  return {
    counts: {
      products: total.count ?? 0,
      available: available.count ?? 0,
      unavailable: unavailable.count ?? 0,
      published: published.count ?? 0,
      requests: requests.count ?? 0,
      newRequests: newRequests.count ?? 0,
    },
    recentRequests: (recent.data ?? []) as Pick<ContactRequest, "id" | "full_name" | "subject" | "status" | "created_at" | "product_name">[],
    mostViewed: (viewed.data ?? []).map((r) => ({ id: String(r.id), name: String(r.name), reference: String(r.reference), value: Number(r.view_count), image: firstImage(r) })),
    mostContacted: (contacted.data ?? []).map((r) => ({ id: String(r.id), name: String(r.name), reference: String(r.reference), value: Number(r.contact_count), image: firstImage(r) })),
    daily: ((daily.data ?? []) as { day: string; page_views: number; product_views: number; contacts: number }[]).map((d) => ({
      day: String(d.day),
      pageViews: Number(d.page_views),
      productViews: Number(d.product_views),
      contacts: Number(d.contacts),
    })),
  };
}

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  reference: string;
  price: number;
  discount_price: number | null;
  stock_status: StockStatus;
  is_published: boolean;
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  view_count: number;
  updated_at: string;
  brand: string | null;
  category: string | null;
  image: string | null;
}

export async function listProducts(
  sb: SupabaseClient,
  params: { q?: string; status?: string; category?: string; brand?: string; stock?: string; page?: number },
) {
  const page = Math.max(1, params.page ?? 1);
  let query = sb
    .from("products")
    .select(
      "id,name,slug,reference,price,discount_price,stock_status,is_published,is_featured,is_new,is_bestseller,view_count,updated_at,brand:brands(name),category:categories(name),images:product_images(url,sort_order,is_primary)",
      { count: "exact" },
    );
  if (params.q) {
    const term = likeTerm(params.q);
    if (term) query = query.ilike("search_text", `%${term}%`);
  }
  if (params.status === "published") query = query.eq("is_published", true);
  if (params.status === "draft") query = query.eq("is_published", false);
  if (params.status === "featured") query = query.eq("is_featured", true);
  if (params.category) query = query.eq("category_id", params.category);
  if (params.brand) query = query.eq("brand_id", params.brand);
  if (params.stock) query = query.eq("stock_status", params.stock);
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const { data, count, error } = await query.order("updated_at", { ascending: false }).range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  const rows: AdminProductRow[] = (data ?? []).map((r) => {
    const rec = r as Record<string, unknown>;
    const brand = rec.brand as { name?: string } | null;
    const category = rec.category as { name?: string } | null;
    const imgs = Array.isArray(rec.images) ? (rec.images as { url: string; sort_order: number; is_primary: boolean }[]) : [];
    return {
      id: String(rec.id),
      name: String(rec.name),
      slug: String(rec.slug),
      reference: String(rec.reference),
      price: Number(rec.price),
      discount_price: rec.discount_price == null ? null : Number(rec.discount_price),
      stock_status: rec.stock_status as StockStatus,
      is_published: rec.is_published === true,
      is_featured: rec.is_featured === true,
      is_new: rec.is_new === true,
      is_bestseller: rec.is_bestseller === true,
      view_count: Number(rec.view_count ?? 0),
      updated_at: String(rec.updated_at),
      brand: brand?.name ?? null,
      category: category?.name ?? null,
      image: sortImages(imgs)[0]?.url ?? null,
    };
  });
  return { rows, total: count ?? 0, page, pageSize: ADMIN_PAGE_SIZE };
}

export async function getProductForEdit(sb: SupabaseClient, id: string) {
  const { data, error } = await sb
    .from("products")
    .select("*,images:product_images(*),variants:product_variants(*),links:collection_products(collection_id)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const images = sortImages(((data.images ?? []) as Record<string, unknown>[]).map(mapImage));
  const variants = ((data.variants ?? []) as Record<string, unknown>[]).map(mapVariant).sort((a, b) => a.sort_order - b.sort_order);
  return {
    ...data,
    images,
    variants,
    collection_ids: ((data.links ?? []) as { collection_id: string }[]).map((l) => String(l.collection_id)),
  } as Record<string, unknown> & {
    id: string;
    images: ReturnType<typeof mapImage>[];
    variants: ReturnType<typeof mapVariant>[];
    collection_ids: string[];
  };
}

export async function listTaxonomy(sb: SupabaseClient) {
  const [categories, brands, collections] = await Promise.all([
    sb.from("categories").select("*").order("sort_order").order("name"),
    sb.from("brands").select("*").order("sort_order").order("name"),
    sb.from("collections").select("*").order("sort_order").order("name"),
  ]);
  return {
    categories: (categories.data ?? []).map(mapCategory),
    brands: (brands.data ?? []).map(mapBrand),
    collections: (collections.data ?? []).map(mapCollection),
  };
}

export async function countProductsBy(sb: SupabaseClient, column: "category_id" | "brand_id") {
  const { data } = await sb.from("products").select(column);
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    const key = (row as Record<string, unknown>)[column];
    if (key) counts[String(key)] = (counts[String(key)] ?? 0) + 1;
  }
  return counts;
}

export async function listCollectionLinks(sb: SupabaseClient) {
  const { data } = await sb.from("collection_products").select("collection_id,product_id,sort_order").order("sort_order");
  const byCollection: Record<string, string[]> = {};
  for (const row of data ?? []) {
    const key = String(row.collection_id);
    (byCollection[key] ??= []).push(String(row.product_id));
  }
  return byCollection;
}

export interface ProductOption {
  id: string;
  name: string;
  reference: string;
  image: string | null;
  is_published: boolean;
}

export async function listProductOptions(sb: SupabaseClient): Promise<ProductOption[]> {
  const { data } = await sb
    .from("products")
    .select("id,name,reference,is_published,images:product_images(url,sort_order,is_primary)")
    .order("name")
    .limit(2000);
  return (data ?? []).map((r) => {
    const imgs = Array.isArray(r.images) ? (r.images as { url: string; sort_order: number; is_primary: boolean }[]) : [];
    return {
      id: String(r.id),
      name: String(r.name),
      reference: String(r.reference),
      image: sortImages(imgs)[0]?.url ?? null,
      is_published: r.is_published === true,
    };
  });
}

export async function listHomepageSectionsAdmin(sb: SupabaseClient): Promise<HomepageSection[]> {
  const { data } = await sb.from("homepage_sections").select("*").order("sort_order");
  return (data ?? [])
    .filter((row) => isHomepageKey(String(row.key)))
    .map((row) => {
      const key = String(row.key) as HomepageSection["key"];
      return {
        id: String(row.id),
        key,
        label: String(row.label ?? key),
        content: parseHomepageContent(key, row.content),
        is_active: row.is_active === true,
        sort_order: Number(row.sort_order ?? 0),
      } as HomepageSection;
    });
}

export async function listRequests(
  sb: SupabaseClient,
  params: { q?: string; status?: string; from?: string; to?: string; page?: number },
) {
  const page = Math.max(1, params.page ?? 1);
  let query = sb.from("contact_requests").select("*", { count: "exact" });
  if (params.status && ["new", "contacted", "completed"].includes(params.status)) query = query.eq("status", params.status as RequestStatus);
  if (params.from && /^\d{4}-\d{2}-\d{2}$/.test(params.from)) query = query.gte("created_at", `${params.from}T00:00:00`);
  if (params.to && /^\d{4}-\d{2}-\d{2}$/.test(params.to)) query = query.lte("created_at", `${params.to}T23:59:59.999`);
  if (params.q) {
    const term = params.q.replace(/[%_*\\,()"]/g, " ").trim();
    if (term) query = query.or(`full_name.ilike.*${term}*,phone.ilike.*${term}*,email.ilike.*${term}*,subject.ilike.*${term}*,product_name.ilike.*${term}*`);
  }
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const { data, count, error } = await query.order("created_at", { ascending: false }).range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as ContactRequest[], total: count ?? 0, page, pageSize: ADMIN_PAGE_SIZE };
}

export async function getSettingsAdmin(sb: SupabaseClient) {
  const { data } = await sb.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return mapSettings(data);
}
