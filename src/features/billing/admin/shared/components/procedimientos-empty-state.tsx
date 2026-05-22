"use client";

import { Button } from "@/components/ui";

type ProcedimientosEmptyStateProps = {
  title?: string;
  description?: string;
  onReset?: () => void;
};

export function ProcedimientosEmptyState({
  title = "Sin procedimientos",
  description = "No hay registros que coincidan con los filtros actuales.",
  onReset,
}: ProcedimientosEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-6 text-center">
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-500">{description}</p>
      {onReset ? (
        <Button type="button" variant="outline" className="mt-4" onClick={onReset}>
          Limpiar filtros
        </Button>
      ) : null}
    </div>
  );
}
