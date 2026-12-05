// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// Uses only the NEXT_PUBLIC_ URL and publishable key. Meant for the live board (Realtime).
import { createBrowserClient as createClient } from "@supabase/ssr";

export function createBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be set");
  return createClient(url, key);
}
