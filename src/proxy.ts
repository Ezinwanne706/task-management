import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtDecode } from "jwt-decode";

const ACCESS_COOKIE = "accessToken";

function isAccessTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const decoded = jwtDecode<{ exp?: number }>(token);
    if (decoded.exp == null) return false;
    return decoded.exp * 1000 >= Date.now();
  } catch {
    return false;
  }
}

function clearAccessTokenCookie(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax",
  });
}

export default function proxy(request: NextRequest) {
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  const tokenValid = isAccessTokenValid(token);

  const isAuthPage =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/complete-setup");

  const isProtectedRoute = request.nextUrl.pathname.startsWith("/dashboard");

  if (token && !tokenValid) {
    if (isProtectedRoute) {
      const res = NextResponse.redirect(new URL("/login", request.url));
      clearAccessTokenCookie(res);
      return res;
    }
    const res = NextResponse.next();
    clearAccessTokenCookie(res);
    return res;
  }

  if (!tokenValid && isProtectedRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (tokenValid && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {

  matcher: ["/dashboard/:path*", "/login", "/complete-setup"],
};