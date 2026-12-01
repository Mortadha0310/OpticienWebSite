"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getClientIp, hashIp, isSameOrigin, rateLimit } from "@/lib/security";

const loginSchema = z.object({
  email: z.email("Adresse e-mail invalide.").max(200),
  password: z.string().min(6, "Mot de passe trop court.").max(200),
  next: z.string().max(200).optional(),
});

export async function signIn(input: unknown): Promise<{ ok: false; error: string } | void> {
  const h = await headers();
  if (!isSameOrigin(h)) return { ok: false, error: "Requête refusée." };
  if (!rateLimit(`login:${hashIp(getClientIp(h))}`, 8, 15 * 60_000).ok) {
    return { ok: false, error: "Trop de tentatives. Réessayez dans quelques minutes." };
  }
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Formulaire invalide." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error || !data.user) return { ok: false, error: "Identifiants incorrects." };

  const { data: admin } = await supabase.from("admin_users").select("id").eq("id", data.user.id).maybeSingle();
  if (!admin) {
    await supabase.auth.signOut();
    return { ok: false, error: "Ce compte n’a pas accès à l’administration." };
  }

  const next = parsed.data.next && /^\/admin(\/[\w\-/]*)?$/.test(parsed.data.next) ? parsed.data.next : "/admin";
  redirect(next);
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
