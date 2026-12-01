"use server";

import { adminAction, dbErrorMessage, zodFieldErrors, type ActionResult } from "@/lib/admin/action";
import { brandSchema, categorySchema, collectionSchema } from "@/lib/validation/admin";
import { TAGS } from "@/lib/data/tags";

export async function saveCategory(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return adminAction([TAGS.categories, TAGS.products], async ({ supabase }) => {
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Merci de corriger le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const row = parsed.data;
    if (id && row.parent_id === id) return { ok: false, error: "Une catégorie ne peut pas être son propre parent." };
    const query = id
      ? supabase.from("categories").update(row).eq("id", id).select("id").single()
      : supabase.from("categories").insert(row).select("id").single();
    const { data, error } = await query;
    if (error || !data) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, data: { id: String(data.id) }, message: id ? "Catégorie enregistrée." : "Catégorie créée." };
  });
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  return adminAction([TAGS.categories, TAGS.products], async ({ supabase }) => {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, message: "Catégorie supprimée. Les produits liés sont conservés sans catégorie." };
  });
}

export async function saveBrand(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return adminAction([TAGS.brands, TAGS.products], async ({ supabase }) => {
    const parsed = brandSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Merci de corriger le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const query = id
      ? supabase.from("brands").update(parsed.data).eq("id", id).select("id").single()
      : supabase.from("brands").insert(parsed.data).select("id").single();
    const { data, error } = await query;
    if (error || !data) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, data: { id: String(data.id) }, message: id ? "Marque enregistrée." : "Marque créée." };
  });
}

export async function deleteBrand(id: string): Promise<ActionResult> {
  return adminAction([TAGS.brands, TAGS.products], async ({ supabase }) => {
    const { error } = await supabase.from("brands").delete().eq("id", id);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, message: "Marque supprimée. Les produits liés sont conservés sans marque." };
  });
}

export async function saveCollection(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return adminAction([TAGS.collections, TAGS.products], async ({ supabase }) => {
    const parsed = collectionSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Merci de corriger le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const { product_ids, ...row } = parsed.data;
    const query = id
      ? supabase.from("collections").update(row).eq("id", id).select("id").single()
      : supabase.from("collections").insert(row).select("id").single();
    const { data, error } = await query;
    if (error || !data) return { ok: false, error: dbErrorMessage(error) };
    const collectionId = String(data.id);

    // Replace memberships while keeping the chosen order.
    const { error: delErr } = await supabase.from("collection_products").delete().eq("collection_id", collectionId);
    if (delErr) return { ok: false, error: dbErrorMessage(delErr) };
    if (product_ids.length) {
      const { error: insErr } = await supabase
        .from("collection_products")
        .insert(product_ids.map((productId, i) => ({ collection_id: collectionId, product_id: productId, sort_order: i })));
      if (insErr) return { ok: false, error: dbErrorMessage(insErr) };
    }
    return { ok: true, data: { id: collectionId }, message: id ? "Collection enregistrée." : "Collection créée." };
  });
}

export async function deleteCollection(id: string): Promise<ActionResult> {
  return adminAction([TAGS.collections, TAGS.homepage], async ({ supabase }) => {
    const { error } = await supabase.from("collections").delete().eq("id", id);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, message: "Collection supprimée." };
  });
}
