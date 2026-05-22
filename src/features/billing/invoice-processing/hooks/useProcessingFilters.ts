import { ProcessingFiltersBarProps } from "@/features/billing/invoice-processing/types/invoice.types";
import { FilterBarField, FilterChip } from "@/components/shared/filter/FilterBar";
import { ENTIDAD_LIST } from "@/features/billing/invoice-processing/utils";
import { ROWS_PER_PAGE_OPTIONS, STATUS_OPTIONS } from "@/shared/lib/utils/constants";

export function useProcessingFilters(props: ProcessingFiltersBarProps) {
  const {
    invoiceId,
    onInvoiceIdChange,
    cedula,
    onCedulaChange,
    filterEntidad,
    onFilterEntidadChange,
    filterStatus,
    onFilterStatusChange,
    dateFrom,
    onDateFromChange,
    dateTo,
    onDateToChange,
    pageSize,
    onPageSizeChange,
    visibleCols,
    onToggleCol,
    onRefresh,
    onLimpiar,
  } = props;

  const fields: FilterBarField[] = [
    {
      key: "dateFrom",
      label: "Desde",
      type: "date",
      value: dateFrom ? dateFrom.toISOString().substring(0, 10) : "",
      onChange: (v: string) => onDateFromChange(v ? new Date(v) : undefined),
    },
    {
      key: "dateTo",
      label: "Hasta",
      type: "date",
      value: dateTo ? dateTo.toISOString().substring(0, 10) : "",
      onChange: (v: string) => onDateToChange(v ? new Date(v) : undefined),
    },
    {
      key: "invoiceId",
      label: "ID Factura",
      type: "text",
      value: invoiceId,
      onChange: onInvoiceIdChange,
    },
    {
      key: "cedula",
      label: "Documento",
      type: "text",
      value: cedula,
      onChange: onCedulaChange,
    },
    {
      key: "filterEntidad",
      label: "Entidad",
      type: "select",
      value: filterEntidad,
      onChange: onFilterEntidadChange,
      options: [
        { value: "all", label: "Todas las entidades" },
        ...ENTIDAD_LIST.map((e) => ({ value: e, label: e })),
      ],
    },
    {
      key: "filterStatus",
      label: "Estado",
      type: "select",
      value: filterStatus,
      onChange: onFilterStatusChange,
      options: [
        ...STATUS_OPTIONS.map(({ value, label }) => ({ value, label })),
      ],
    },
    {
      key: "pageSize",
      label: "Filas por página",
      type: "select",
      value: String(pageSize),
      onChange: (v: string) => onPageSizeChange(Number(v)),
      options: [
        ...ROWS_PER_PAGE_OPTIONS.map(({ value, label }) => ({ value, label })),
      ],
    },
  ];

  const chips: FilterChip[] = [];
  const searchQuery = (invoiceId || cedula || "").trim();
  if (searchQuery) {
    chips.push({
      label: `Search: ${searchQuery}`,
      onRemove: () => {
        onInvoiceIdChange("");
        onCedulaChange("");
      },
    });
  }
  if (filterEntidad !== "all") chips.push({ label: `Entidad: ${filterEntidad}`, onRemove: () => onFilterEntidadChange("all") });
  if (filterStatus !== "all") {
    const labels: Record<string, string> = {
      processing: "En proceso",
      completed: "Completadas",
      error: "Con errores",
      pending: "Pendiente",
    };
    chips.push({ label: `Estado: ${labels[filterStatus] ?? filterStatus}`, onRemove: () => onFilterStatusChange("all") });
  }
  if (dateFrom) chips.push({ label: `Desde: ${dateFrom.toLocaleDateString()}`, onRemove: () => onDateFromChange(undefined) });
  if (dateTo) chips.push({ label: `Hasta: ${dateTo.toLocaleDateString()}`, onRemove: () => onDateToChange(undefined) });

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
