import { NextResponse, type NextRequest } from "next/server";

/**
 * Edge security middleware:
 * 1. Blocks /admin and /api/admin fail-closed (no admin session configured).
 * 2. Enforces strict same-origin CORS on /api/* routes (blocks cross-origin mutations).
 * 3. Applies defense-in-depth security headers including strict CSP against XSS.
 */

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

function applySecurityHeaders(response: NextResponse, isHttps: boolean) {
  response.headers.set("Content-Security-Policy", CSP_HEADER);
  response.headers.set("X-Robots-Tag", "noindex, noai, noimageai");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  if (isHttps) {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isHttps = request.nextUrl.protocol === "https:";

  // 1. Fail-closed protection for all admin routes
  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin")) {
    const denied = NextResponse.json(
      { error: "Admin access is forbidden.", code: "FORBIDDEN" },
      { status: 403 }
    );
    return applySecurityHeaders(denied, isHttps);
  }

  // 2. Strict same-origin CORS enforcement on /api/*
  if (pathname.startsWith("/api/")) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    const allowedOrigin = process.env.ALLOWED_ORIGIN?.trim() || null;

    if (origin) {
      let originHost = "";
      try {
        originHost = new URL(origin).host;
      } catch {
        originHost = "";
      }

      const isSameOrigin = Boolean(host && originHost === host);
      const isExplicitAllowed = Boolean(allowedOrigin && origin === allowedOrigin);

      if (!isSameOrigin && !isExplicitAllowed) {
        const blocked = NextResponse.json(
          { error: "Cross-origin request blocked by CORS policy.", code: "CORS_FORBIDDEN" },
          { status: 403 }
        );
        blocked.headers.set("Vary", "Origin");
        return applySecurityHeaders(blocked, isHttps);
      }

      if (request.method === "OPTIONS") {
        const preflight = new NextResponse(null, { status: 204 });
        preflight.headers.set("Access-Control-Allow-Origin", origin);
        preflight.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
        preflight.headers.set("Access-Control-Allow-Headers", "Content-Type");
        preflight.headers.set("Vary", "Origin");
        return applySecurityHeaders(preflight, isHttps);
      }
    }
  }

  const response = NextResponse.next();
  return applySecurityHeaders(response, isHttps);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
