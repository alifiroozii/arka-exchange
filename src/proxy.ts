import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BLOCKED_METHODS = new Set(["TRACE", "TRACK", "CONNECT"]);
const REDIRECT_PARAMS = ["redirect", "next", "returnTo", "callbackUrl"];
const TRAVERSAL_RE = /(\.\.|%2e%2e|%00|\0)/i;
const PAIR_PARAM_RE = /^[A-Z0-9]{2,10}-[A-Z0-9]{2,10}$/i;
const USER_ID_PARAM_RE = /^[A-Za-z0-9_-]{2,32}$/;

function isSafeRelativeRedirect(value: string): boolean {
  if (!value.startsWith("/")) return false;
  if (value.startsWith("//") || value.startsWith("/\\")) return false;
  if (value.includes("://")) return false;
  return true;
}

export function proxy(request: NextRequest) {
  const { method, nextUrl } = request;
  const pathname = nextUrl.pathname;
  const requestId = crypto.randomUUID();

  // 1. Block dangerous HTTP methods
  if (BLOCKED_METHODS.has(method.toUpperCase())) {
    return new NextResponse("Method Not Allowed", {
      status: 405,
      headers: {
        Allow: "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS",
        "X-Request-Id": requestId,
      },
    });
  }

  // 2. Block path traversal & null-byte injection in pathname or raw query
  const rawUrl = request.url;
  if (TRAVERSAL_RE.test(pathname) || TRAVERSAL_RE.test(nextUrl.search) || TRAVERSAL_RE.test(rawUrl)) {
    return new NextResponse("Bad Request", {
      status: 400,
      headers: { "X-Request-Id": requestId },
    });
  }

  // 3. Enforce same-origin CSRF check on state-changing API requests
  if (
    pathname.startsWith("/api/") &&
    !["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase())
  ) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return new NextResponse("Forbidden: Cross-Origin Request Blocked", {
            status: 403,
            headers: { "X-Request-Id": requestId },
          });
        }
      } catch {
        return new NextResponse("Forbidden: Invalid Origin", {
          status: 403,
          headers: { "X-Request-Id": requestId },
        });
      }
    }
  }

  // 4. Prevent open redirects via query params
  let mutatedUrl: URL | null = null;
  for (const key of REDIRECT_PARAMS) {
    const val = nextUrl.searchParams.get(key);
    if (val && !isSafeRelativeRedirect(val)) {
      if (!mutatedUrl) {
        mutatedUrl = nextUrl.clone();
      }
      mutatedUrl.searchParams.delete(key);
    }
  }
  if (mutatedUrl) {
    const res = NextResponse.redirect(mutatedUrl);
    res.headers.set("X-Request-Id", requestId);
    return res;
  }

  // 5. Strict boundary validation for dynamic route params
  if (pathname.startsWith("/panel/trade/")) {
    const segments = pathname.split("/").filter(Boolean);
    const pair = segments[2];
    if (segments.length > 3 || (pair && !PAIR_PARAM_RE.test(pair))) {
      const target = new URL("/panel/trade/BTC-USDT", request.url);
      const res = NextResponse.redirect(target);
      res.headers.set("X-Request-Id", requestId);
      return res;
    }
  }

  if (pathname.startsWith("/admin/users/")) {
    const segments = pathname.split("/").filter(Boolean);
    const userId = segments[2];
    if (segments.length > 3 || (userId && !USER_ID_PARAM_RE.test(userId))) {
      const target = new URL("/admin/users", request.url);
      const res = NextResponse.redirect(target);
      res.headers.set("X-Request-Id", requestId);
      return res;
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-Request-Id", requestId);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|icon\\.svg|images/).*)",
  ],
};
