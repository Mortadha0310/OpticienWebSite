#!/usr/bin/env node
/**
 * Creates (or promotes) an administrator account.
 *
 *   node --env-file=.env.local scripts/create-admin.mjs <email> <password> ["Full name"]
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * If the user already exists in Supabase Auth, it is simply added to admin_users.
 */
import { createClient } from "@supabase/supabase-js";

const [email, password, fullName = null] = process.argv.slice(2);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!email || !password) {
  console.error('Usage: node --env-file=.env.local scripts/create-admin.mjs <email> <password> ["Full name"]');
  process.exit(1);
}
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
if (password.length < 10) {
  console.error("Use a password of at least 10 characters.");
  process.exit(1);
}

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let userId;
const { data: created, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true });
if (error) {
  // Already registered: look the user up instead.
  const { data: list, error: listError } = await sb.auth.admin.listUsers({ perPage: 1000 });
  if (listError) throw listError;
  const existing = list.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!existing) {
    console.error("Could not create the user:", error.message);
    process.exit(1);
  }
  userId = existing.id;
  console.log("User already exists, granting admin access.");
} else {
  userId = created.user.id;
  console.log("User created.");
}

const { error: adminError } = await sb
  .from("admin_users")
  .upsert({ id: userId, email, full_name: fullName, role: "owner" }, { onConflict: "id" });
if (adminError) {
  console.error("Could not grant admin access:", adminError.message);
  process.exit(1);
}
console.log(`✔ ${email} can now sign in at /admin/login`);
