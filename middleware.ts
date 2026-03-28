import { type NextRequest, NextResponse } from "next/server";

/**
 * Middleware for authentication protection.
 *
 * TODO: Integrate with Supabase Auth to check session.
 * Currently passes all requests through.
 *
 * When implementing:
 *   1. Import createServerClient from @supabase/ssr
 *   2. Check supabase.auth.getUser()
 *   3. If no user and accessing protected route → redirect to /signup
 *   4. If user exists but no profile → redirect to /onboarding
 */

const publicPaths = ["/signup", "/login", "/onboarding"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for public paths, API routes, and static files
  if (
    publicPaths.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // TODO: Check Supabase session
  // const supabase = createServerClient(...)
  // const { data: { user } } = await supabase.auth.getUser()
  // if (!user) return NextResponse.redirect(new URL('/signup', request.url))

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
