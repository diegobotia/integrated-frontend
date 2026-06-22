import { ProcessingFiltersBarProps } from "@/features/billing/invoice-processing/types/invoice.types";
import { FilterBarField, FilterChip } from "@/components/shared/filter/FilterBar";
import { ROWS_PER_PAGE_OPTIONS } from "@/shared/lib/utils/constants";

export function useProcessingFilters(props: ProcessingFiltersBarProps) {
  const {
    invoiceId,
    onInvoiceIdChange,
    adquirenteSearch,
    onAdquirenteSearchChange,
    filterStatus,
    onFilterStatusChange,
    estadoOptions,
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
      label: "Nro Factura",
      type: "text",
      value: invoiceId,
      onChange: onInvoiceIdChange,
    },
    {
      key: "adquirenteSearch",
      label: "Adquirente",
      type: "text",
      value: adquirenteSearch,
      onChange: onAdquirenteSearchChange,
    },
    {
      key: "filterStatus",
      label: "Estado",
      type: "select",
      value: filterStatus,
      onChange: onFilterStatusChange,
      options: [
        { value: "all", label: "Todos los estados" },
        ...estadoOptions,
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
  const searchQuery = (invoiceId || "").trim();
  if (searchQuery) {
    chips.push({
      label: `Buscar: ${searchQuery}`,
      onRemove: () => {
        onInvoiceIdChange("");
      },
    });
  }
  const adquirenteQuery = (adquirenteSearch || "").trim();
  if (adquirenteQuery) {
    chips.push({
      label: `Adquirente: ${adquirenteQuery}`,
      onRemove: () => {
        onAdquirenteSearchChange("");
      },
    });
  }
  if (filterStatus !== "all") {
    const found = estadoOptions.find((o) => o.value === filterStatus);
    chips.push({ label: `Estado: ${found?.label ?? filterStatus}`, onRemove: () => onFilterStatusChange("all") });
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
