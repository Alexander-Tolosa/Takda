// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// Server only. Three clients, each with the least power its job needs (BUILD-GUIDE.md, D1).
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

// Fails loudly instead of sending requests to "undefined".
function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const url = () => env("NEXT_PUBLIC_SUPABASE_URL");
// Supabase's new "publishable" key replaces the old anon key. Both are safe in the browser.
const publishableKey = () => env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

// Acts as the signed-in staff member, so the database functions see auth.uid().
export async function createSessionClient() {
  const store = await cookies();
  return createServerClient(url(), publishableKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch (error) {
          // Server Components may not set cookies; proxy.ts refreshes the session instead, so
          // that one failure is expected. Anything else is a real error.
          if (!(error instanceof Error)) throw error;
        }
      },
    },
  });
}

// Anonymous reads of the public views and barangays. No cookies involved.
export function createPublicClient() {
  return createClient(url(), publishableKey(), { auth: { persistSession: false } });
}

// Service role: skips row level security. Only for filing reports, uploading photos, /me,
// "Still broken", moving hidden photos, managing staff accounts and seeding.
// Never import this from a file with "use client".
export function createAdminClient() {
  return createClient(url(), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
}
