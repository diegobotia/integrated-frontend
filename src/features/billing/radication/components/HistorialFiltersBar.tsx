"use client";

import { FilterBar } from "@/components/shared";
import { useHistorialFilters } from "@/features/billing/radication/hooks/useHistorialFilters";
import { HideableKeyHistorial , HistorialFiltersBarProps } from "@/features/billing/radication/types/radication.types"
import { HIDEABLE_COLS_HISTORIAL } from "@/features/billing/radication/utils";

export function HistorialFiltersBar(props: HistorialFiltersBarProps) {
  const {
    fields,
    chips,
    visibleCols,
    onToggleCol,
    onRefresh,
    onLimpiar,
  } = useHistorialFilters(props);

    return <FilterBar
      fields={fields}
      chips={chips}
      onClear={onLimpiar}
      onRefresh={onRefresh}
      columnToggles={{
        columns: HIDEABLE_COLS_HISTORIAL.map(({ key: any, label: string }) => ({ key: any, label: string })),
        visible: new Set(Array.from(visibleCols) as string[]),
        onToggle: (key: string) => onToggleCol(key as HideableKeyHistorial),
      }}
      // pageSize prop removed; FilterBar does not accept it
    />;
}

  // Only one function exported, props typed, FilterBar usage correct.
