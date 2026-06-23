"use client";
import React, { createContext, useContext, useState, useEffect } from "react";

/**
 * Decode role from a JWT payload.
 * Falls back to "USER" if the token is malformed or the claim is absent.
 */
const decodeRoleFromToken = (token) => {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const raw = payload.role || payload.user_role || payload.authorities?.[0];
        return raw === "ADMIN" ? "ADMIN" : "USER";
    } catch {
        return "USER";
    }
};

/**
 * Write a cookie readable by Next.js middleware (no HttpOnly so we can also
 * read it client-side if needed, but middleware is the primary consumer).
 */
const setCookie = (name, value, days = 7) => {
    if (typeof document === "undefined") return;
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
};

const deleteCookie = (name) => {
    if (typeof document === "undefined") return;
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
    const [user, setUser]       = useState(null);
    const [token, setToken]     = useState("");
    const [role, setRole]       = useState("USER");
    const [isLoading, setIsLoading] = useState(true);

    // Hydrate from localStorage on first render
    useEffect(() => {
        const storedToken = localStorage.getItem("access_token");
        const storedUser  = localStorage.getItem("user");
        const storedRole  = localStorage.getItem("role");

        if (storedToken) {
            setToken(storedToken);
            const resolvedRole = storedRole ?? decodeRoleFromToken(storedToken);
            setRole(resolvedRole);

            try {
                setUser(
                    storedUser
                        ? JSON.parse(storedUser)
                        : { token: storedToken, name: "Farm Manager", role: resolvedRole }
                );
            } catch {
                setUser({ token: storedToken, name: "Farm Manager", role: resolvedRole });
            }
        }
        setIsLoading(false);
    }, []);

    /**
     * login(tokenValue, userData)
     *
     * userData should include:
     *   - id, name (optional)
     *   - role: "USER" | "ADMIN"  (from backend response)
     */
    const login = (tokenValue, userData) => {
        const resolvedRole = userData?.role === "ADMIN" ? "ADMIN" : "USER";

        const authenticatedUser = {
            ...userData,
            role: resolvedRole,
        };

        // Persist to localStorage (client-side reads)
        localStorage.setItem("access_token", tokenValue);
        localStorage.setItem("role", resolvedRole);
        localStorage.setItem("user", JSON.stringify(authenticatedUser));

        // Persist to cookie (Next.js middleware reads)
        setCookie("access_token", tokenValue);
        setCookie("role", resolvedRole);

        setToken(tokenValue);
        setRole(resolvedRole);
        setUser(authenticatedUser);
    };

    const logout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");

        deleteCookie("access_token");
        deleteCookie("role");

        setToken("");
        setRole("USER");
        setUser(null);
    };

    const value = {
        user,
        token,
        role,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be wrapped explicitly inside an <AuthProvider>");
    }
    return context;
};
