"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { tokenTtl } from "@/shared/lib/auth/jwt";
import { authService } from "@/shared/services/authService";
import {
  useAuth,
  ROLE_DEFAULT_ROUTE,
  getAllowedPrefixes,
} from "@/features/login/context/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const isAllowedPathForRole = (role: string, path: string) => {
  const prefixes = getAllowedPrefixes(role);
  return prefixes.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
};

/**
 * ProtectedRoute — wraps any page that requires authentication.
 *
 * What it does:
 * 1. Checks if user is authenticated (from auth context).
 * 2. If not authenticated → redirects to /login.
 * 3. If authenticated → schedules auto-logout when token expires.
 * 4. Shows loading only during very initial auth check.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const { isAuthenticated, token, logout, role, isRoleLoading, passwordChangeRequired } = useAuth();
  const expiryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const redirectedRef = useRef(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    // Wait until initial role/auth check finishes before redirecting.
    if (isRoleLoading) return;

    if (!isAuthenticated && !redirectedRef.current) {
      redirectedRef.current = true;
      router.replace("/login");
    }
  }, [isAuthenticated, isRoleLoading, router]);

  // If user must change password, force them to the change page and prevent access elsewhere
  useEffect(() => {
    if (isRoleLoading) return;

    if (passwordChangeRequired) {
      if (pathname !== "/change-password") {
        router.replace("/change-password");
      }
      return;
    }

    // If they are on the change-password page but the flag is cleared, send them to their default route
    if (!passwordChangeRequired && pathname === "/change-password" && role) {
      router.replace(ROLE_DEFAULT_ROUTE[role] ?? "/billing");
    }
  }, [passwordChangeRequired, isRoleLoading, pathname, role]);

  useEffect(() => {
    if (!isAuthenticated || isRoleLoading || !role) {
      return;
    }

    if (!isAllowedPathForRole(role, pathname)) {
      router.replace(ROLE_DEFAULT_ROUTE[role] ?? "/billing");
    }
  }, [isAuthenticated, isRoleLoading, role, pathname]);

  // Schedule proactive token refresh or auto-logout when token is near expiry
  useEffect(() => {
    if (!isAuthenticated || !token) {
      return;
    }

    const ttl = tokenTtl(token);
    
    // Don't schedule refresh if token is essentially forever (testing with year 2033)
    if (ttl > 86400 * 365) {
      return;
    }
    
    // Refresh 60 seconds before token expires. If it's already less than 60s, refresh in 1s.
    const refreshBuffer = 60;
    const delayMs = Math.max(1000, (ttl - refreshBuffer) * 1000);

    expiryTimer.current = setTimeout(() => {
      authService.refreshSession().catch(() => {
        logout();
      });
    }, delayMs);

    return () => {
      if (expiryTimer.current) {
        clearTimeout(expiryTimer.current);
      }
    };
  }, [token, isAuthenticated, logout]);

  // Only render children if authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            {isRoleLoading ? "Verificando sesión…" : "Redirigiendo al login…"}
          </p>
        </div>
      </div>
    );
  }

  if (isRoleLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Verificando permisos…</p>
        </div>
      </div>
    );
  }

  // Prevent flicker: if password change is required, block rendering of protected content
  if (passwordChangeRequired && pathname !== "/change-password") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Redirigiendo para cambiar contraseña…</p>
        </div>
      </div>
    );
  }

  if (role && !isAllowedPathForRole(role, pathname)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Redirigiendo a tu inicio…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
