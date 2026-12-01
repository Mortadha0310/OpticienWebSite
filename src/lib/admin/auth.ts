import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminRole } from "@/types/models";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string | null;
  role: AdminRole;
}

/**
 * Returns the logged-in administrator, or null. `auth.getUser()` validates the
 * JWT with Supabase (never trust the cookie alone), then the admin_users table
 * is checked. Memoised per request.
 */
export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    return null;
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("admin_users").select("id,email,full_name,role").eq("id", user.id).maybeSingle();
  if (!data) return null;
  return {
    id: String(data.id),
    email: String(data.email ?? user.email ?? ""),
    fullName: (data.full_name as string | null) ?? null,
    role: (data.role as AdminRole) ?? "admin",
  };
});

/** For pages and layouts: redirects to the login page when not authorised. */
export async function requireAdmin() {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  const supabase = await createSupabaseServerClient();
  return { admin, supabase };
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Accès non autorisé.");
  }
}

/** For server actions / route handlers: throws instead of redirecting. */
export async function assertAdmin() {
  const admin = await getAdminUser();
  if (!admin) throw new UnauthorizedError();
  const supabase = await createSupabaseServerClient();
  return { admin, supabase };
}
