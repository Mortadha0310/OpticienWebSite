import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "@/lib/supabase/public";
import { TAGS } from "./tags";
import { DEFAULT_SETTINGS, mapBrand, mapCategory, mapCollection, mapSettings } from "./mappers";
import { isHomepageKey, parseHomepageContent, type HomepageSection } from "@/lib/validation/homepage";
import type { Brand, Category, Collection, SiteSettings } from "@/types/models";

function onError(scope: string, error: unknown) {
  console.error(`[data:${scope}]`, error);
  // Do not keep a failed read in cache for long.
  cacheLife("seconds");
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  const sb = getPublicClient();
  if (!sb) return DEFAULT_SETTINGS;
  const { data, error } = await sb.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) {
    onError("settings", error);
    return DEFAULT_SETTINGS;
  }
  return mapSettings(data);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(TAGS.categories);
  cacheLife("days");
  const sb = getPublicClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  if (error) {
    onError("categories", error);
    return [];
  }
  return (data ?? []).map(mapCategory);
}

export async function getBrands(): Promise<Brand[]> {
  "use cache";
  cacheTag(TAGS.brands);
  cacheLife("days");
  const sb = getPublicClient();
  if (!sb) return [];
  const { data, error } = await sb.from("brands").select("*").eq("is_active", true).order("sort_order").order("name");
  if (error) {
    onError("brands", error);
    return [];
  }
  return (data ?? []).map(mapBrand);
}

export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheTag(TAGS.collections);
  cacheLife("days");
  const sb = getPublicClient();
  if (!sb) return [];
  const { data, error } = await sb.from("collections").select("*").eq("is_active", true).order("sort_order").order("name");
  if (error) {
    onError("collections", error);
    return [];
  }
  return (data ?? []).map(mapCollection);
}

export async function getHomepageSections(): Promise<HomepageSection[]> {
  "use cache";
  cacheTag(TAGS.homepage);
  cacheLife("days");
  const sb = getPublicClient();
  if (!sb) return [];
  const { data, error } = await sb.from("homepage_sections").select("*").eq("is_active", true).order("sort_order");
  if (error) {
    onError("homepage", error);
    return [];
  }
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
