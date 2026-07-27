import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "dragon-up-dev-secret-key-change-in-production"
);

// Central Role Permission Mapping
const ROLE_ALLOWED_PATHS: Record<string, string[]> = {
  SUPER_ADMIN: [
    "/admin/dashboard",
    "/admin/dashboard/content",
    "/admin/dashboard/guild",
    "/admin/dashboard/team",
    "/admin/dashboard/enquiries",
    "/admin/dashboard/settings",
    "/admin/dashboard/youtube",
    "/admin/dashboard/staff",
  ],
  CONTENT_MANAGER: [
    "/admin/dashboard",
    "/admin/dashboard/content",
  ],
  GUILD_MANAGER: [
    "/admin/dashboard",
    "/admin/dashboard/guild",
  ],
};

const ROLE_DEFAULT_REDIRECT: Record<string, string> = {
  SUPER_ADMIN: "/admin/dashboard",
  CONTENT_MANAGER: "/admin/dashboard/content",
  GUILD_MANAGER: "/admin/dashboard/guild",
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect admin dashboard routes
  if (pathname.startsWith("/admin/dashboard")) {
    const token = req.cookies.get("dragon-up-session")?.value;
    if (!token) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    try {
      const { payload } = await jwtVerify(token, SECRET);
      const userRole = (payload.role as string) || "CONTENT_MANAGER";
      const allowedPaths = ROLE_ALLOWED_PATHS[userRole] || ROLE_ALLOWED_PATHS.CONTENT_MANAGER;

      // Check if current path matches any allowed path prefix
      const isAllowed = allowedPaths.some(
        (allowedPath) =>
          pathname === allowedPath || pathname.startsWith(`${allowedPath}/`)
      );

      if (!isAllowed) {
        const fallbackPath = ROLE_DEFAULT_REDIRECT[userRole] || "/admin/dashboard";
        return NextResponse.redirect(new URL(fallbackPath, req.url));
      }

      return NextResponse.next();
    } catch {
      const response = NextResponse.redirect(new URL("/admin/login", req.url));
      response.cookies.delete("dragon-up-session");
      return response;
    }
  }

  // Redirect logged-in users away from login page to their role dashboard
  if (pathname === "/admin/login") {
    const token = req.cookies.get("dragon-up-session")?.value;
    if (token) {
      try {
        const { payload } = await jwtVerify(token, SECRET);
        const userRole = (payload.role as string) || "SUPER_ADMIN";
        const redirectPath = ROLE_DEFAULT_REDIRECT[userRole] || "/admin/dashboard";
        return NextResponse.redirect(new URL(redirectPath, req.url));
      } catch {
        // Token invalid — let them through to login
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
