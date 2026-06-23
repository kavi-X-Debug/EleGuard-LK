import { NextResponse } from "next/server";

export function middleware(req) {
    const { pathname } = req.nextUrl;

    const token = req.cookies.get("access_token")?.value;
    const role  = req.cookies.get("role")?.value; // "USER" | "ADMIN"

    const isAuthenticated = !!token;
    const isAdmin = role === "ADMIN";

    // ── Helper: build the role-specific dashboard URL ────────────────────────
    const roleDashboard = isAdmin ? "/admin/dashboard" : "/user/dashboard";

    // ── Block authenticated users from accessing login / register ─────────────
    if ((pathname === "/login" || pathname === "/register") && isAuthenticated) {
        return NextResponse.redirect(new URL(roleDashboard, req.url));
    }

    // ── Protect /user/dashboard — must be authenticated ──────────────────────
    if (pathname.startsWith("/user/dashboard")) {
        if (!isAuthenticated) {
            const loginUrl = new URL("/login", req.url);
            loginUrl.searchParams.set("from", pathname);
            return NextResponse.redirect(loginUrl);
        }
        // Admins accessing /user/dashboard → send to their own dashboard
        if (isAdmin) {
            return NextResponse.redirect(new URL("/admin/dashboard", req.url));
        }
    }

    // ── Protect /admin/dashboard — must be authenticated AND ADMIN ───────────
    if (pathname.startsWith("/admin/dashboard")) {
        if (!isAuthenticated) {
            const loginUrl = new URL("/login", req.url);
            loginUrl.searchParams.set("from", pathname);
            return NextResponse.redirect(loginUrl);
        }
        if (!isAdmin) {
            // Non-admin trying to access admin area → redirect to user dashboard
            return NextResponse.redirect(new URL("/user/dashboard", req.url));
        }
    }

    // ── Legacy /dashboard redirect — send to role-appropriate dashboard ───────
    if (pathname.startsWith("/dashboard")) {
        if (!isAuthenticated) {
            const loginUrl = new URL("/login", req.url);
            loginUrl.searchParams.set("from", pathname);
            return NextResponse.redirect(loginUrl);
        }
        return NextResponse.redirect(new URL(roleDashboard, req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/user/dashboard/:path*",
        "/admin/dashboard/:path*",
        "/login",
        "/register",
    ],
};
