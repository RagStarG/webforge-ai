import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a singleton browser Supabase client if Supabase environment
 * variables are configured, or null otherwise.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!env.isSupabaseConfigured) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createBrowserClient(env.supabaseUrl, env.supabaseAnonKey);
  }
  return cachedClient;
}

/**
 * Retrieves the current user's Supabase access token (JWT) if signed in.
 */
export async function getSupabaseAccessToken(): Promise<string | null> {
  const client = getSupabaseBrowserClient();
  if (!client) {
    return null;
  }
  const { data, error } = await client.auth.getSession();
  if (error || !data.session) {
    return null;
  }
  return data.session.access_token;
}
