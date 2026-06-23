"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import DashboardLayout from "@/app/dashboard/layout";

/**
 * Layout wrapper for /user/dashboard.
 * Guards the route: unauthenticated users → /login
 * Admins accidentally landing here → /admin/dashboard
 */
export default function UserDashboardLayout({ children }) {
    const { isAuthenticated, isLoading, role } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;
        if (!isAuthenticated) {
            router.replace("/login");
            return;
        }
        if (role === "ADMIN") {
            router.replace("/admin/dashboard");
        }
    }, [isAuthenticated, isLoading, role, router]);

    if (isLoading || !isAuthenticated) return null;

    return <DashboardLayout>{children}</DashboardLayout>;
}
