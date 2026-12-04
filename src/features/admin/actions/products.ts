"use server";

import { adminAction, dbErrorMessage, zodFieldErrors, type ActionResult } from "@/lib/admin/action";
import { productSchema } from "@/lib/validation/admin";
import { getServiceClient } from "@/lib/supabase/service";
import { TAGS } from "@/lib/data/tags";
import { slugify } from "@/lib/utils";

async function removeStorageFiles(paths: (string | null | undefined)[]) {
  const clean = paths.filter((p): p is string => !!p);
  if (!clean.length) return;
  const sb = getServiceClient();
  if (!sb) return;
  const { error } = await sb.storage.from("media").remove(clean);
  if (error) console.error("[storage] remove failed", error.message);
}

export async function saveProduct(productId: string | null, input: unknown): Promise<ActionResult<{ id: string; slug: string }>> {
  return adminAction([TAGS.products, TAGS.collections], async ({ supabase }) => {
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Merci de corriger les champs signalés.", fieldErrors: zodFieldErrors(parsed.error) };
    }
    const v = parsed.data;
    const row = {
      name: v.name,
      slug: v.slug,
      reference: v.reference,
      brand_id: v.brand_id,
      category_id: v.category_id,
      description: v.description,
      price: v.price,
      discount_price: v.discount_price,
      gender: v.gender,
      frame_shape: v.frame_shape,
      frame_material: v.frame_material,
      frame_color: v.frame_color,
      lens_type: v.lens_type,
      frame_width: v.frame_width,
      lens_width: v.lens_width,
      bridge_width: v.bridge_width,
      temple_length: v.temple_length,
      tryon_image_url: v.tryon_image_url,
      stock_status: v.stock_status,
      is_published: v.is_published,
      is_featured: v.is_featured,
      is_new: v.is_new,
      is_bestseller: v.is_bestseller,
      seo_title: v.seo_title,
      seo_description: v.seo_description,
    };

    let id = productId;
    if (id) {
      const { error } = await supabase.from("products").update(row).eq("id", id);
      if (error) return { ok: false, error: dbErrorMessage(error) };
    } else {
      const { data, error } = await supabase.from("products").insert(row).select("id").single();
      if (error || !data) return { ok: false, error: dbErrorMessage(error) };
      id = String(data.id);
    }

    // --- Images: delete removed ones, then upsert in display order (first = main image).
    const { data: existingImages, error: imgErr } = await supabase.from("product_images").select("id,storage_path").eq("product_id", id);
    if (imgErr) return { ok: false, error: dbErrorMessage(imgErr) };
    const keep = new Set(v.images.map((i) => i.id).filter(Boolean));
    const removed = (existingImages ?? []).filter((img) => !keep.has(String(img.id)));
    if (removed.length) {
      const { error } = await supabase.from("product_images").delete().in("id", removed.map((r) => String(r.id)));
      if (error) return { ok: false, error: dbErrorMessage(error) };
      await removeStorageFiles(removed.map((r) => r.storage_path as string | null));
    }
    if (v.images.length) {
      const { error } = await supabase.from("product_images").update({ is_primary: false }).eq("product_id", id);
      if (error) return { ok: false, error: dbErrorMessage(error) };
    }
    const imageIds: string[] = [];
    for (const [index, image] of v.images.entries()) {
      const payload = {
        product_id: id,
        url: image.url,
        storage_path: image.storage_path ?? null,
        alt: image.alt,
        width: image.width ?? null,
        height: image.height ?? null,
        sort_order: index,
        is_primary: index === 0,
      };
      if (image.id && (existingImages ?? []).some((e) => String(e.id) === image.id)) {
        const { error } = await supabase.from("product_images").update(payload).eq("id", image.id);
        if (error) return { ok: false, error: dbErrorMessage(error) };
        imageIds.push(image.id);
      } else {
        const { data, error } = await supabase.from("product_images").insert(payload).select("id").single();
        if (error || !data) return { ok: false, error: dbErrorMessage(error) };
        imageIds.push(String(data.id));
      }
    }

    // --- Variants
    const { data: existingVariants } = await supabase.from("product_variants").select("id").eq("product_id", id);
    const keepVariants = new Set(v.variants.map((x) => x.id).filter(Boolean));
    const removedVariants = (existingVariants ?? []).filter((x) => !keepVariants.has(String(x.id))).map((x) => String(x.id));
    if (removedVariants.length) {
      const { error } = await supabase.from("product_variants").delete().in("id", removedVariants);
      if (error) return { ok: false, error: dbErrorMessage(error) };
    }
    for (const [index, variant] of v.variants.entries()) {
      const payload = {
        product_id: id,
        color_name: variant.color_name,
        color_hex: variant.color_hex,
        sku: variant.sku,
        stock_status: variant.stock_status,
        price_override: variant.price_override,
        image_id: variant.image_index != null ? (imageIds[variant.image_index] ?? null) : null,
        sort_order: index,
      };
      const exists = variant.id && (existingVariants ?? []).some((e) => String(e.id) === variant.id);
      const { error } = exists
        ? await supabase.from("product_variants").update(payload).eq("id", variant.id!)
        : await supabase.from("product_variants").insert(payload);
      if (error) return { ok: false, error: dbErrorMessage(error) };
    }

    // --- Collections
    const { data: links } = await supabase.from("collection_products").select("collection_id").eq("product_id", id);
    const current = new Set((links ?? []).map((l) => String(l.collection_id)));
    const wanted = new Set(v.collection_ids);
    const toRemove = [...current].filter((c) => !wanted.has(c));
    const toAdd = [...wanted].filter((c) => !current.has(c));
    if (toRemove.length) {
      const { error } = await supabase.from("collection_products").delete().eq("product_id", id).in("collection_id", toRemove);
      if (error) return { ok: false, error: dbErrorMessage(error) };
    }
    if (toAdd.length) {
      const { error } = await supabase.from("collection_products").insert(toAdd.map((c) => ({ collection_id: c, product_id: id })));
      if (error) return { ok: false, error: dbErrorMessage(error) };
    }

    return { ok: true, data: { id, slug: v.slug }, message: productId ? "Produit enregistré." : "Produit créé." };
  });
}

export async function deleteProduct(productId: string): Promise<ActionResult> {
  return adminAction([TAGS.products, TAGS.collections], async ({ supabase }) => {
    const { data: images } = await supabase.from("product_images").select("storage_path").eq("product_id", productId);
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    await removeStorageFiles((images ?? []).map((i) => i.storage_path as string | null));
    return { ok: true, message: "Produit supprimé." };
  });
}

const FLAGS = ["is_published", "is_featured", "is_new", "is_bestseller"] as const;
export type ProductFlag = (typeof FLAGS)[number];

export async function setProductFlag(productId: string, flag: ProductFlag, value: boolean): Promise<ActionResult> {
  return adminAction([TAGS.products], async ({ supabase }) => {
    if (!FLAGS.includes(flag)) return { ok: false, error: "Champ invalide." };
    const { error } = await supabase.from("products").update({ [flag]: value }).eq("id", productId);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true };
  });
}

export async function setProductStock(productId: string, status: string): Promise<ActionResult> {
  return adminAction([TAGS.products], async ({ supabase }) => {
    if (!["in_stock", "low_stock", "out_of_stock", "on_order"].includes(status)) return { ok: false, error: "Statut invalide." };
    const { error } = await supabase.from("products").update({ stock_status: status }).eq("id", productId);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true };
  });
}

/** Creates an unpublished copy of a product (without images) to speed up data entry. */
export async function duplicateProduct(productId: string): Promise<ActionResult<{ id: string }>> {
  return adminAction([TAGS.products], async ({ supabase }) => {
    const { data: p, error } = await supabase.from("products").select("*").eq("id", productId).single();
    if (error || !p) return { ok: false, error: dbErrorMessage(error) };
    const suffix = Math.random().toString(36).slice(2, 6);
    const copy = { ...p } as Record<string, unknown>;
    for (const key of ["id", "created_at", "updated_at", "published_at", "effective_price", "search_text", "view_count", "contact_count"]) {
      delete copy[key];
    }
    copy.name = `${p.name} (copie)`;
    copy.slug = slugify(`${p.slug}-copie-${suffix}`);
    copy.reference = `${p.reference}-${suffix.toUpperCase()}`;
    copy.is_published = false;
    const { data, error: insErr } = await supabase.from("products").insert(copy).select("id").single();
    if (insErr || !data) return { ok: false, error: dbErrorMessage(insErr) };
    return { ok: true, data: { id: String(data.id) }, message: "Copie créée (non publiée)." };
  });
}
