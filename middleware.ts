import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { propertyPath } from "@/lib/property-url";

// Old Latin property addresses go to the Hebrew one (Amir 2026-12-23). The page itself also redirects, but it is
// cached and would drop the query string: here the utm / ad tags on links already sent are kept. Runs only on
// Latin addresses (see matcher), so normal visits never pay for the lookup.
async function oldPropertyAddress(request: NextRequest) {
  try {
    const slug = request.nextUrl.pathname.split("/")[2];
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/properties?select=slug,url_slug&slug=eq.${slug}&limit=1`,
      { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! }, signal: AbortSignal.timeout(2500) });
    const row = res.ok ? (await res.json())[0] : null;
    if (row?.url_slug && row.url_slug !== slug) {
      const to = new URL(propertyPath(row), request.nextUrl.origin);
      to.search = request.nextUrl.search;
      return NextResponse.redirect(to, 308);
    }
  } catch { /* the page redirects on its own */ }
  return NextResponse.next();
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/properties/")) return oldPropertyAddress(request);

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet: { name: string; value: string; options: CookieOptions }[]) => {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  // Same allow-list as the admin layout and API routes (lib/admin-auth.ts):
  // Amir + agents (Dor). Was hardcoded to Amir only, so agents bounced to "/".
  if (!isAdmin(user.email)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/properties/:slug([a-z0-9-]+)"],
};
