"use client";

import { useProcessingFilters } from "@/features/billing/invoice-processing/hooks/useProcessingFilters";
import { FilterBar } from "@/components/shared/filter/FilterBar";
import { ProcessingFiltersBarProps, HideableKey } from "@/features/billing/invoice-processing/types/invoice.types";
import { HIDEABLE_COLS } from "@/features/billing/invoice-processing/utils/constants";

export function ProcessingFiltersBar(props: ProcessingFiltersBarProps) {
  const {
    fields,
    chips,
    visibleCols,
    onToggleCol,
    onRefresh,
    onLimpiar,
  } = useProcessingFilters(props);

  return (
    <FilterBar
      fields={fields}
      chips={chips}
      onClear={onLimpiar}
      onRefresh={onRefresh}
      columnToggles={{
        columns: HIDEABLE_COLS.map(({ key: any, label: string }) => ({ key: any, label: string })),
        visible: new Set(Array.from(visibleCols) as string[]),
        onToggle: (key: string) => onToggleCol(key as HideableKey),
      }}
    />
  );
}
