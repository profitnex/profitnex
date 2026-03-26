import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const ROLE_PATHS = {
  admin: ["/admin"],
  manager: ["/manager"],
  user: ["/dashboard"],
};

const ROLE_FALLBACK = {
  admin: "/admin",
  manager: "/manager",
  user: "/dashboard",
};

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = await getToken({ req: request });

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Normalize role casing because some users may be stored as "User"/"Admin" etc.
  const role = (token.role || "user").toLowerCase();

  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL(ROLE_FALLBACK[role] || "/dashboard", request.url));
  }

  if (pathname.startsWith("/manager") && !["admin", "manager"].includes(role)) {
    return NextResponse.redirect(new URL(ROLE_FALLBACK[role] || "/dashboard", request.url));
  }

  if (pathname.startsWith("/dashboard")) {
    if (!["admin", "manager", "user"].includes(role)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "user") {
      return NextResponse.redirect(new URL(ROLE_FALLBACK[role] || "/dashboard", request.url));
    }

    // Optional: short session behavior unless user explicitly chose "Keep me logged in".
    // This helps match your expected UI behavior.
    const remember = token.remember === true || token.remember === "true";
    const issuedAt = typeof token.iat === "number" ? token.iat : Number(token.iat);
    const now = Math.floor(Date.now() / 1000);
    const maxAgeSeconds = remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30d vs 1d
    if (Number.isFinite(issuedAt) && now - issuedAt > maxAgeSeconds) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/manager/:path*"],
};
