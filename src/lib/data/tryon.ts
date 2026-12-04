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
