import { NextRequest, NextResponse } from "next/server";
import {
  verifySessionToken,
  SESSION_COOKIE_NAME,
} from "@/shared/lib/session";

// Admin routes that require authentication
const PROTECTED_PREFIXES = ["/admin/dashboard", "/admin/orders", "/admin/games"];

function isProtectedRoute(pathname: string): boolean {
  if (pathname === "/admin") return true;
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Protected admin routes → redirect to login if no session
  if (isProtectedRoute(pathname)) {
    if (!session) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Login page → redirect to dashboard if already authenticated
  if (pathname === "/admin/login" && session) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/login", "/admin/dashboard/:path*", "/admin/orders/:path*", "/admin/games/:path*"],
};
