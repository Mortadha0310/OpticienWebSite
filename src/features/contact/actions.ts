"use server";

import { headers } from "next/headers";
import { contactSchema, type ContactResult, type ContactValues } from "@/lib/validation/contact";
import { getServiceClient } from "@/lib/supabase/service";
import { getClientIp, hashIp, isSameOrigin, rateLimit } from "@/lib/security";
import { t } from "@/i18n";

const MIN_FILL_MS = 2500;
const DB_WINDOW_MINUTES = 15;
const DB_MAX_PER_WINDOW = 4;

export async function submitContactRequest(input: unknown): Promise<ContactResult> {
  const h = await headers();
  if (!isSameOrigin(h)) return { ok: false, error: t.contact.error };

  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContactValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContactValues;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    // A filled honeypot means a bot: pretend success without storing anything.
    if (fieldErrors.website) return { ok: true };
    return { ok: false, error: "Merci de vérifier les champs du formulaire.", fieldErrors };
  }
  const data = parsed.data;

  // Bots submit instantly; humans need a few seconds to fill the form.
  if (data.startedAt && Date.now() - data.startedAt < MIN_FILL_MS) return { ok: true };

  const ipHash = hashIp(getClientIp(h));
  if (!rateLimit(`contact:${ipHash}`, 3, 10 * 60_000).ok) {
    return { ok: false, error: t.contact.rateLimited };
  }

  const sb = getServiceClient();
  if (!sb) {
    console.error("[contact] SUPABASE_SERVICE_ROLE_KEY is not configured");
    return { ok: false, error: t.contact.error };
  }

  // Cross-instance rate limit based on stored requests.
  const since = new Date(Date.now() - DB_WINDOW_MINUTES * 60_000).toISOString();
  const { count } = await sb
    .from("contact_requests")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if ((count ?? 0) >= DB_MAX_PER_WINDOW) return { ok: false, error: t.contact.rateLimited };

  let productName: string | null = null;
  let productRef: string | null = null;
  let productId: string | null = null;
  if (data.productId) {
    const { data: product } = await sb
      .from("products")
      .select("id,name,reference")
      .eq("id", data.productId)
      .eq("is_published", true)
      .maybeSingle();
    if (product) {
      productId = String(product.id);
      productName = String(product.name);
      productRef = String(product.reference);
    }
  }

  const { error } = await sb.from("contact_requests").insert({
    full_name: data.fullName,
    phone: data.phone,
    email: data.email || null,
    subject: data.subject,
    message: data.message,
    product_id: productId,
    product_name: productName,
    product_ref: productRef,
    source: productId ? "product_page" : "contact_page",
    ip_hash: ipHash,
    user_agent: (h.get("user-agent") ?? "").slice(0, 300),
  });
  if (error) {
    console.error("[contact] insert failed", error.message);
    return { ok: false, error: t.contact.error };
  }

  await sb.rpc("record_event", { p_event_type: "contact_submit", p_product_id: productId, p_path: "/contact" });
  return { ok: true };
}
