import type { FilterBarField } from "@/components/shared/filter/FilterBar";
import { AttentionsFiltersBarProps } from "@/features/billing/medical-accounts/types/attentions.types";

export function useAttentionsFilters(props: AttentionsFiltersBarProps) {
  const {
    entidad,
    onEntidadChange,
    cedula,
    onCedulaChange,
    dateFrom,
    onDateFromChange,
    dateTo,
    onDateToChange,
    entidadOptions,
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
      key: "cedula",
      label: "Documento",
      type: "text",
      value: cedula,
      onChange: onCedulaChange,
    },
    {
      key: "entidad",
      label: "Entidad",
      type: "select",
      value: entidad,
      onChange: onEntidadChange,
      options: [
        { label: "Todas las entidades", value: "all" },
        ...entidadOptions.map((a) => ({ label: a, value: a })),
      ],
    },
  ];

  const chips: { label: string; onRemove: () => void }[] = [];
  if (entidad !== "all") chips.push({ label: `Entidad: ${entidad}`, onRemove: () => onEntidadChange("all") });
  if (cedula) chips.push({ label: `Doc: ${cedula}`, onRemove: () => onCedulaChange("") });
  if (dateFrom) chips.push({ label: `Desde: ${dateFrom.toLocaleDateString()}`, onRemove: () => onDateFromChange(undefined) });
  if (dateTo) chips.push({ label: `Hasta: ${dateTo.toLocaleDateString()}`, onRemove: () => onDateToChange(undefined) });

  return {
    fields,
    chips,
    onRefresh,
    onLimpiar,
  };
}
