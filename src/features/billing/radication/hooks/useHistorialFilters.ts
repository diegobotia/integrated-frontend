import type { HistorialFiltersBarProps } from "@/features/billing/radication/types/radication.types";
import type { FilterBarField, FilterChip } from "@/components/shared";

function toLocalDateInput(date?: Date): string {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromLocalDateInput(value: string): Date | undefined {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  const parsed = new Date(year, month - 1, day);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function normalizeDateValue(value: unknown): Date | undefined {
  if (!value) return undefined;
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  if (typeof value === "string") return fromLocalDateInput(value);
  return undefined;
}

export function useHistorialFilters(props: HistorialFiltersBarProps) {
  const {
    filtroLoteId,
    filtroLoteIdTag,
    loteDesde,
    loteHasta,
    pageSize,
    visibleCols,
    onToggleCol,
    onFiltroLoteIdChange,
    onLoteDesdeChange,
    onLoteHastaChange,
    onPageSizeChange,
    onLimpiar,
    onRefresh,
  } = props;

  const fields: FilterBarField[] = [
    {
      key: "dateFrom",
      label: "Desde",
      type: "date",
      value: toLocalDateInput(loteDesde),
      onChange: (v: unknown) => onLoteDesdeChange(normalizeDateValue(v)),
    },
    {
      key: "dateTo",
      label: "Hasta",
      type: "date",
      value: toLocalDateInput(loteHasta),
      onChange: (v: unknown) => onLoteHastaChange(normalizeDateValue(v)),
    },
    {
      key: "filtroLoteId",
      label: "ID Lote",
      type: "text",
      value: filtroLoteId,
      onChange: onFiltroLoteIdChange,
    },
    {
      key: "pageSize",
      label: "Filas por página",
      type: "select",
      value: String(pageSize),
      onChange: (v: string) => onPageSizeChange(Number(v)),
      options: [
        { value: "5", label: "5 filas" },
        { value: "10", label: "10 filas" },
        { value: "20", label: "20 filas" },
        { value: "50", label: "50 filas" },
        { value: "100", label: "100 filas" },
      ],
    },
  ];

  const chips: FilterChip[] = [];
  if (filtroLoteIdTag) chips.push({ label: filtroLoteIdTag, onRemove: () => onFiltroLoteIdChange("") });
  if (loteDesde) chips.push({ label: `Desde: ${loteDesde.toLocaleDateString()}`, onRemove: () => onLoteDesdeChange(undefined) });
  if (loteHasta) chips.push({ label: `Hasta: ${loteHasta.toLocaleDateString()}`, onRemove: () => onLoteHastaChange(undefined) });

  return {
    fields,
    chips,
    visibleCols,
    onToggleCol,
    onRefresh,
    onLimpiar,
    pageSize,
  };
}
