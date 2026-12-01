"use server";

import { z } from "zod";
import { adminAction, dbErrorMessage, zodFieldErrors, type ActionResult } from "@/lib/admin/action";
import { requestStatusSchema, settingsSchema } from "@/lib/validation/admin";
import { homepageSchemas, isHomepageKey } from "@/lib/validation/homepage";
import { TAGS } from "@/lib/data/tags";

export async function saveHomepageSection(
  key: string,
  input: { content: unknown; is_active: boolean; sort_order: number },
): Promise<ActionResult> {
  return adminAction([TAGS.homepage], async ({ supabase }) => {
    if (!isHomepageKey(key)) return { ok: false, error: "Section inconnue." };
    const parsed = homepageSchemas[key].safeParse(input.content);
    if (!parsed.success) return { ok: false, error: "Merci de corriger la section.", fieldErrors: zodFieldErrors(parsed.error) };
    const meta = z.object({ is_active: z.boolean(), sort_order: z.number().int().min(0).max(1000) }).safeParse(input);
    if (!meta.success) return { ok: false, error: "Paramètres invalides." };
    const { error } = await supabase
      .from("homepage_sections")
      .update({ content: parsed.data, is_active: meta.data.is_active, sort_order: meta.data.sort_order })
      .eq("key", key);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, message: "Section enregistrée." };
  });
}

export async function saveSettings(input: unknown): Promise<ActionResult> {
  return adminAction([TAGS.settings], async ({ supabase }) => {
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Merci de corriger les champs signalés.", fieldErrors: zodFieldErrors(parsed.error) };
    const data = parsed.data;
    const socials = Object.fromEntries(Object.entries(data.socials).filter(([, v]) => !!v));
    // Only colours that differ from the design's palette are stored, so the
    // defaults keep following the design system.
    const DESIGN_DEFAULTS: Record<string, string> = {
      background: "#F1F2EE",
      surface: "#E2E6E1",
      text: "#121513",
      muted: "#56615B",
      accent: "#B98A3E",
      border: "#CFD6D1",
    };
    const theme = Object.fromEntries(
      Object.entries(data.theme).filter(([k, v]) => !!v && String(v).toUpperCase() !== DESIGN_DEFAULTS[k]),
    );
    const { error } = await supabase
      .from("site_settings")
      .update({ ...data, socials, theme, opening_hours: data.opening_hours.filter((h) => h.day) })
      .eq("id", 1);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, message: "Paramètres enregistrés." };
  });
}

export async function updateRequestStatus(id: string, status: string): Promise<ActionResult> {
  return adminAction([], async ({ supabase }) => {
    const parsed = requestStatusSchema.safeParse(status);
    if (!parsed.success) return { ok: false, error: "Statut invalide." };
    const now = new Date().toISOString();
    const patch: Record<string, unknown> = { status: parsed.data };
    if (parsed.data === "contacted") patch.contacted_at = now;
    if (parsed.data === "completed") patch.completed_at = now;
    const { error } = await supabase.from("contact_requests").update(patch).eq("id", id);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true };
  });
}

export async function updateRequestNotes(id: string, notes: string): Promise<ActionResult> {
  return adminAction([], async ({ supabase }) => {
    const value = z.string().max(4000).safeParse(notes);
    if (!value.success) return { ok: false, error: "Note trop longue." };
    const { error } = await supabase.from("contact_requests").update({ admin_notes: value.data || null }).eq("id", id);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, message: "Note enregistrée." };
  });
}

export async function deleteRequest(id: string): Promise<ActionResult> {
  return adminAction([], async ({ supabase }) => {
    const { error } = await supabase.from("contact_requests").delete().eq("id", id);
    if (error) return { ok: false, error: dbErrorMessage(error) };
    return { ok: true, message: "Demande supprimée." };
  });
}
