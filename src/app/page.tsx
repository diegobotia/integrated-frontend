"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, getDefaultRoute } from "@/features/login/context/AuthContext";

export default function RootPage() {
  const router = useRouter();
  const { isAuthenticated, isRoleLoading, role } = useAuth();

  useEffect(() => {
    if (isRoleLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    const defaultRoute = role ? getDefaultRoute(role) : "/billing";
    router.replace(defaultRoute);
  }, [isAuthenticated, isRoleLoading, role, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Cargando...</p>
      </div>
    </div>
  );
}

