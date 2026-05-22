"use client";

import { FilterBar } from "@/components/shared";
import { useAttentionsFilters } from "@/features/billing/medical-accounts/hooks/useAttentionsFilters";
import { AttentionsFiltersBarProps } from "@/features/billing/medical-accounts/types/attentions.types";

export function AttentionsFiltersBar(props: AttentionsFiltersBarProps) {
  const {
    fields,
    chips,
    onRefresh,
    onLimpiar,
  } = useAttentionsFilters(props);

  return (
    <FilterBar
      fields={fields}
      chips={chips}
      onClear={onLimpiar}
      onRefresh={onRefresh}
    />
  );
}