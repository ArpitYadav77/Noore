import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

let client: SupabaseClient | null = null;
/** Server-side client. The service key never reaches the browser. Returns null when Supabase is not configured. */
export function getSupabase(): SupabaseClient | null {
  if (!env.supabase) return null;
  return (client ??= createClient(env.supabase.url, env.supabase.key, { auth: { persistSession: false } }));
}
