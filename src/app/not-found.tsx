"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileSearch, Home, ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/features/login/context/AuthContext";

export default function NotFound() {
  const router = useRouter();
  const { isAuthenticated, passwordChangeRequired, isRoleLoading } = useAuth();

  useEffect(() => {
    if (isRoleLoading) return;
    if (isAuthenticated && passwordChangeRequired) {
      router.replace("/change-password");
    }
  }, [isAuthenticated, passwordChangeRequired, isRoleLoading, router]);

  if (isAuthenticated && (isRoleLoading || passwordChangeRequired)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Redirigiendo…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="flex flex-col items-center gap-8 max-w-md text-center">
        <div className="relative select-none">
          <span className="text-[128px] font-black leading-none tracking-tighter text-muted/30 block">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 shadow-inner">
              <FileSearch className="h-8 w-8 text-primary" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Página no encontrada</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            La ruta que intentas acceder no existe o fue movida. Verifica la URL o regresa al
            dashboard.
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver
          </Button>
          <Button size="sm" asChild className="gap-2">
            <Link href="/">
              <Home className="h-3.5 w-3.5" />
              Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
