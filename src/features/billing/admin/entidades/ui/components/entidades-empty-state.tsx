"use client";

import { Building2 } from "lucide-react";

export function EntidadesLoadingState() {
  return (
    <div className="flex min-h-96 items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Cargando entidades...</p>
      </div>
    </div>
  );
}

export function EntidadesEmptyState() {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/10">
      <Building2 className="h-12 w-12 text-muted-foreground/40 mb-3" />
      <p className="text-sm font-medium text-muted-foreground">
        No hay entidades aún
      </p>
      <p className="text-xs text-muted-foreground/70 mt-1">
        Crea la primera entidad para empezar
      </p>
    </div>
  );
}
