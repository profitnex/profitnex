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

  const role = token.role || "user";

  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL(ROLE_FALLBACK[role] || "/dashboard", request.url));
  }

  if (pathname.startsWith("/manager") && !["admin", "manager"].includes(role)) {
    return NextResponse.redirect(new URL(ROLE_FALLBACK[role] || "/dashboard", request.url));
  }

  if (pathname.startsWith("/dashboard")) {
    if (!["admin", "manager", "user"].includes(role)) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (role !== "user") {
      return NextResponse.redirect(new URL(ROLE_FALLBACK[role] || "/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/manager/:path*"],
};
