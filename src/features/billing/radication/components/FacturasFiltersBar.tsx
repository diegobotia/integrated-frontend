"use client";

import { useFacturasFilters } from "@/features/billing/radication/hooks/useFacturasFilters";
import { FilterBar } from "@/components/shared";
import { EstadoFilter, TipoCedulaFilter, HideableKeyFacturas } from "@/features/billing/radication/types/radication.types";
import { HIDEABLE_COLS_FACTURAS } from "@/features/billing/radication/utils";

export function FacturasFiltersBar(props: {
  dateFrom?: Date;
  dateTo?: Date;
  tipoCedula: TipoCedulaFilter;
  cedula: string;
  idFactura: string;
  filtroCufe: EstadoFilter;
  filtroCuv: EstadoFilter;
  pageSize: number;
  filterChips?: { label: string; onRemove: () => void }[];
  visibleCols: Set<HideableKeyFacturas>;
  onToggleCol: (key: HideableKeyFacturas) => void;
  onDateFromChange: (d: Date | undefined) => void;
  onDateToChange: (d: Date | undefined) => void;
  onTipoCedulaChange: (v: TipoCedulaFilter) => void;
  onCedulaChange: (v: string) => void;
  onIdFacturaChange: (v: string) => void;
  onFiltroCufeChange: (v: EstadoFilter) => void;
  onFiltroCuvChange: (v: EstadoFilter) => void;
  onPageSizeChange: (n: number) => void;
  onLimpiar: () => void;
  onRefresh: () => void;
}) {
  const { 
    fields, 
    chips,
    visibleCols,
    onToggleCol,
    onRefresh,
    onLimpiar,
   } = useFacturasFilters(props);

  return (
    <FilterBar
      fields={fields}
      chips={chips}
      onClear={onLimpiar}
      onRefresh={onRefresh}
      columnToggles={{
        columns: HIDEABLE_COLS_FACTURAS.map((c) => ({ key: c.key, label: c.label })),
        visible: new Set(visibleCols),
        onToggle: (key: string) => onToggleCol(key as HideableKeyFacturas),
      }}
    />
  );
}
