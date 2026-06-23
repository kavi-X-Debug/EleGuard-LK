"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import DashboardLayout from "@/app/dashboard/layout";

/**
 * Layout wrapper for /admin/dashboard.
 * Guards the route:
 *   - Unauthenticated → /login
 *   - Authenticated but NOT ADMIN → /user/dashboard
 */
export default function AdminDashboardLayout({ children }) {
    const { isAuthenticated, isLoading, role } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;
        if (!isAuthenticated) {
            router.replace("/login");
            return;
        }
        if (role !== "ADMIN") {
            router.replace("/user/dashboard");
        }
    }, [isAuthenticated, isLoading, role, router]);

    if (isLoading || !isAuthenticated || role !== "ADMIN") return null;

    return <DashboardLayout>{children}</DashboardLayout>;
}
