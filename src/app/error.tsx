"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App Error]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="flex flex-col items-center gap-7 max-w-sm text-center">
        {/* Icon */}
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 border border-destructive/20">
          <AlertTriangle className="h-7 w-7 text-destructive" />
        </div>

        {/* Copy */}
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-bold text-foreground tracking-tight">Algo salió mal</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Ocurrió un error inesperado. Notifica al equipo de soporte si el problema persiste.
          </p>
          {error.digest && (
            <p className="mt-1 text-sm font-mono text-muted-foreground/50 bg-muted rounded-md px-2.5 py-1.5 border border-border/40">
              Ref: {error.digest}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="outline" size="sm" onClick={reset} className="gap-2">
            <RefreshCw className="h-3.5 w-3.5" />
            Reintentar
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
