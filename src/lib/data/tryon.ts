import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "@/lib/supabase/public";
import { frameCode } from "@/lib/utils";
import { SHAPE_LABELS, specFromProduct, type TryOnFrame } from "@/features/tryon/frame-spec";
import { sortImages } from "./mappers";
import { TAGS } from "./tags";

type Row = Record<string, unknown>;
const one = (v: unknown) => (Array.isArray(v) ? (v[0] as Row | undefined) : (v as Row | null)) ?? null;

/** Published frames with what the try-on needs to draw or overlay them. */
export async function getTryOnCatalog(): Promise<TryOnFrame[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");
  const sb = getPublicClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("products")
    .select(
      "id,slug,name,gender,effective_price,frame_shape,frame_color,frame_material,lens_type,lens_width,bridge_width,temple_length,tryon_image_url,view_count,brand:brands(name),category:categories(slug),images:product_images(url,sort_order,is_primary),variants:product_variants(color_hex,sort_order)",
    )
    .eq("is_published", true)
    .order("view_count", { ascending: false })
    .limit(200);
  if (error) {
    console.error("[data:tryon]", error);
    cacheLife("seconds");
    return [];
  }
  return (data ?? []).map((r: Row) => {
    const variants = (Array.isArray(r.variants) ? (r.variants as Row[]) : []).sort((a, b) => Number(a.sort_order) - Number(b.sort_order));
    const images = sortImages((Array.isArray(r.images) ? (r.images as { url: string; sort_order: number; is_primary: boolean }[]) : []));
    const spec = specFromProduct({
      frame_shape: (r.frame_shape as string) ?? null,
      frame_color: (r.frame_color as string) ?? null,
      frame_material: (r.frame_material as string) ?? null,
      lens_type: (r.lens_type as string) ?? null,
      category_slug: (one(r.category)?.slug as string) ?? null,
      variant_hex: (variants[0]?.color_hex as string) ?? null,
    });
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      brand: (one(r.brand)?.name as string) ?? null,
      price: Number(r.effective_price ?? 0),
      image: images[0]?.url ?? null,
      tryonImage: (r.tryon_image_url as string) || null,
      code: frameCode({
        lens_width: r.lens_width == null ? null : Number(r.lens_width),
        bridge_width: r.bridge_width == null ? null : Number(r.bridge_width),
        temple_length: r.temple_length == null ? null : Number(r.temple_length),
      }),
      spec,
      shapeLabel: SHAPE_LABELS[spec.shape],
      gender: (r.gender as TryOnFrame["gender"]) ?? null,
    };
  });
}

export interface CollectionPick {
  slug: string;
  name: string;
  price: number;
  code: string | null;
  image: string;
}

/** Up to four published frames per collection (by collection id), with their front packshot. */
export async function getCollectionPicks(): Promise<Record<string, CollectionPick[]>> {
  "use cache";
  cacheTag(TAGS.products, TAGS.collections);
  cacheLife("hours");
  const sb = getPublicClient();
  if (!sb) return {};
  const { data, error } = await sb
    .from("collection_products")
    .select(
      "collection_id,sort_order,product:products!inner(slug,name,effective_price,lens_width,bridge_width,temple_length,is_published,view_count,images:product_images(url,sort_order,is_primary))",
    )
    .eq("product.is_published", true)
    .order("sort_order");
  if (error) {
    console.error("[data:collection-picks]", error);
    cacheLife("seconds");
    return {};
  }
  const out: Record<string, CollectionPick[]> = {};
  for (const r of (data ?? []) as Row[]) {
    const p = one(r.product);
    if (!p) continue;
    const images = sortImages(Array.isArray(p.images) ? (p.images as { url: string; sort_order: number; is_primary: boolean }[]) : []);
    if (!images[0]) continue;
    const list = (out[String(r.collection_id)] ??= []);
    if (list.length >= 4) continue;
    list.push({
      slug: String(p.slug),
      name: String(p.name),
      price: Number(p.effective_price ?? 0),
      code: frameCode({
        lens_width: p.lens_width == null ? null : Number(p.lens_width),
        bridge_width: p.bridge_width == null ? null : Number(p.bridge_width),
        temple_length: p.temple_length == null ? null : Number(p.temple_length),
      }),
      image: images[0].url,
    });
  }
  return out;
}
