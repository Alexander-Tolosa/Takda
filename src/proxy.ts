// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// Next.js 16 renamed middleware to proxy. It keeps the staff login alive: an expired access token
// is swapped for a fresh one on each staff visit, because a Server Component cannot set cookies.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  // Without the settings there is no session to refresh; the pages report the missing setting.
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        // Write refreshed cookies to the request (for this render) and the response (for the browser).
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  // Must run before anything else reads the session.
  await supabase.auth.getUser();
  return response;
}

// Only staff pages need a session. Public pages stay fast and cookie-free.
export const config = { matcher: ["/staff/:path*"] };
