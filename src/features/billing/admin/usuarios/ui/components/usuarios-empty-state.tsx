"use client";

import { Users } from "lucide-react";

export function UsuariosLoadingState() {
  return (
    <div className="flex min-h-96 items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Cargando usuarios...</p>
      </div>
    </div>
  );
}

export function UsuariosEmptyState() {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/10">
      <Users className="h-12 w-12 text-muted-foreground/40 mb-3" />
      <p className="text-sm font-medium text-muted-foreground">
        No hay usuarios aún
      </p>
      <p className="text-xs text-muted-foreground/70 mt-1">
        Crea el primer usuario para empezar
      </p>
    </div>
  );
}
