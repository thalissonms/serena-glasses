/**
 * Proxy: proxy — ponto único de interceptação HTTP no Next.js 16.
 *
 * Injeta nonce/CSP, aplica rate limits Upstash, protege rotas `/admin` e `/api/admin` e aplica modo manutenção.
 *
 * Usado em: Next.js runtime global (substitui middleware.ts).
 */
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Ratelimit } from "@upstash/ratelimit";
import { isAdminEmail } from "@shared/lib/auth/admin";
import { isMaintenanceEnabled } from "@shared/lib/maintenance";
import {
  checkoutLimiter,
  couponLimiter,
  orderStatusLimiter,
  reviewSubmitLimiter,
  searchLimiter,
  shippingQuoteLimiter,
  trackLimiter,
  wishlistLimiter,
} from "@shared/lib/ratelimit";
import { buildCspHeader } from "@shared/lib/security/csp";
import type { Database } from "@shared/lib/supabase/database.types";

const PUBLIC_ADMIN_PATHS = new Set(["/admin/login"]);
const STATIC_EXT = /\.(ico|png|jpg|jpeg|gif|webp|svg|css|js|woff2?|ttf|eot|map)$/i;
const isProd = process.env.NODE_ENV === "production";

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "anonymous"
  );
}

function tooManyRequests(reset: number): NextResponse {
  const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
  return NextResponse.json(
    { error: "Too many requests. Try again later." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

function getLimiterForRequest(pathname: string, verb: string): Ratelimit | null {
  if (pathname === "/api/checkout" && verb === "POST") return checkoutLimiter;
  if (pathname === "/api/checkout/coupon/validate" && verb === "POST") return couponLimiter;
  if (pathname === "/api/checkout/shipping/quote" && verb === "POST") return shippingQuoteLimiter;
  if (pathname === "/order/track") return trackLimiter;
  if ((pathname === "/api/search" || pathname === "/api/search/facets") && verb === "GET") return searchLimiter;
  if (pathname === "/api/review/submit" && verb === "POST") return reviewSubmitLimiter;
  if (pathname === "/api/wishlist") return wishlistLimiter;
  if (/^\/api\/orders\/[^/]+\/status$/.test(pathname) && verb === "GET") return orderStatusLimiter;
  return null;
}

async function hasAdminSession(request: NextRequest, response?: NextResponse): Promise<boolean> {
  const hasSbCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!hasSbCookie) return false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return false;

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        if (!response) return;
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  return isAdminEmail(user?.email);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const verb = request.method;

  if (
    verb === "POST" &&
    (/^\/api\/admin\/products\/[^/]+\/video$/.test(pathname) || pathname === "/api/admin/home-stories/upload")
  ) {
    return NextResponse.next();
  }

  const nonce = btoa(crypto.randomUUID());
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set("x-nonce", nonce);

  const limiter = getLimiterForRequest(pathname, verb);
  if (limiter) {
    try {
      const { success, reset } = await limiter.limit(getIp(request));
      if (!success) return tooManyRequests(reset);
    } catch {
      console.error("[ratelimit] Redis error, failing open");
    }
  }

  const csp = buildCspHeader(nonce, isProd);
  requestHeaders.set("Content-Security-Policy", csp);
  const withCsp = (res: NextResponse) => {
    res.headers.set("Content-Security-Policy", csp);
    return res;
  };

  const isAdminPath = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (isAdminPath || isAdminApi) {
    if (PUBLIC_ADMIN_PATHS.has(pathname)) {
      const response = NextResponse.next({ request: { headers: requestHeaders } });
      if (await hasAdminSession(request, response)) {
        const adminUrl = request.nextUrl.clone();
        adminUrl.pathname = "/admin";
        adminUrl.search = "";
        return NextResponse.redirect(adminUrl);
      }
      return withCsp(response);
    }
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    if (!(await hasAdminSession(request, response))) {
      if (isAdminApi) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      const sbCookies = request.cookies.getAll().filter((c) => c.name.startsWith("sb-"));
      if (sbCookies.length > 0) loginUrl.searchParams.set("error", "unauthorized");
      const redirectRes = NextResponse.redirect(loginUrl);
      sbCookies.forEach((c) => redirectRes.cookies.delete(c.name));
      return redirectRes;
    }
    return withCsp(response);
  }

  const isPublicPage =
    !pathname.startsWith("/api/") &&
    pathname !== "/manutencao" &&
    pathname !== "/robots.txt" &&
    pathname !== "/sitemap.xml" &&
    !STATIC_EXT.test(pathname);
  if (isPublicPage && (await isMaintenanceEnabled()) && !(await hasAdminSession(request))) {
    return withCsp(
      NextResponse.rewrite(new URL("/manutencao", request.url), { request: { headers: requestHeaders } }),
    );
  }

  return withCsp(NextResponse.next({ request: { headers: requestHeaders } }));
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/checkout",
    "/api/checkout/coupon/validate",
    "/api/checkout/shipping/quote",
    "/order/track",
    "/((?!_next/static|_next/image|favicon\\.ico).*)",
  ],
};
