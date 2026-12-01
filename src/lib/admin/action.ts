import "server-only";
import { updateTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";
import { assertAdmin, UnauthorizedError, type AdminUser } from "./auth";
import type { CacheTag } from "@/lib/data/tags";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Maps Postgres / PostgREST errors to French messages for the admin. */
export function dbErrorMessage(error: { code?: string; message?: string; details?: string } | null | undefined) {
  if (!error) return "Erreur inconnue.";
  if (error.code === "23505") {
    if (/slug/i.test(error.message ?? "") || /slug/i.test(error.details ?? "")) return "Ce slug (URL) est déjà utilisé.";
    if (/reference/i.test(error.message ?? "") || /reference/i.test(error.details ?? "")) return "Cette référence existe déjà.";
    if (/sku/i.test(error.message ?? "") || /sku/i.test(error.details ?? "")) return "Ce SKU est déjà utilisé.";
    return "Cette valeur existe déjà.";
  }
  if (error.code === "23514") return "Une valeur ne respecte pas les contraintes (vérifiez prix, dimensions, slug…).";
  if (error.code === "23503") return "Élément lié introuvable ou encore utilisé.";
  if (error.code === "42501" || /row-level security/i.test(error.message ?? "")) return "Action non autorisée.";
  return error.message || "Erreur de base de données.";
}

export function zodFieldErrors(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

/**
 * Wraps an admin server action: authorises the caller, runs the handler and
 * refreshes the given cache tags so the public website reflects the change.
 */
export async function adminAction<T>(
  tags: CacheTag[],
  handler: (ctx: { supabase: SupabaseClient; admin: AdminUser }) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  try {
    const ctx = await assertAdmin();
    const result = await handler(ctx);
    if (result.ok) for (const tag of tags) updateTag(tag);
    return result;
  } catch (error) {
    if (error instanceof UnauthorizedError) return { ok: false, error: error.message };
    console.error("[admin action]", error);
    return { ok: false, error: "Une erreur inattendue est survenue." };
  }
}
