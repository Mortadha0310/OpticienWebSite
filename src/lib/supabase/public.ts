import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

let client: SupabaseClient | null = null;

/**
 * Cookie-less client using the anon key. Safe to call inside `"use cache"`
 * scopes: it only reads data that RLS exposes to anonymous visitors.
 */
export function getPublicClient(): SupabaseClient | null {
  const env = getSupabaseEnv();
  if (!env) return null;
  if (!client) {
    client = createClient(env.url, env.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return client;
}
