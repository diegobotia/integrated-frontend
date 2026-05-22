"use client";

import { useCupsSearch } from "@/features/billing/admin/shared/hooks/useCupsSearch";
import { CupsComboboxSection } from "./CupsCombobox.section";
import type { CupsResult } from "@/features/billing/admin/shared/types/cups.types";

interface CupsComboboxDisplayProps {
  onSelectCups?: (cups: CupsResult) => void;
}

/**
 * Container component for CUPS Combobox
 * Handles search logic and state
 */
export function CupsComboboxDisplay({ onSelectCups }: CupsComboboxDisplayProps) {
  const cupsSearch = useCupsSearch();

  const handleSelectCups = (cups: CupsResult) => {
    cupsSearch.selectCups(cups);
    onSelectCups?.(cups);
  };

  return (
    <CupsComboboxSection
      searchTerm={cupsSearch.searchTerm}
      onSearchTermChange={cupsSearch.setSearchTerm}
      results={cupsSearch.results}
      isLoading={cupsSearch.isLoading}
      selectedCups={cupsSearch.selectedCups}
      onSelectCups={handleSelectCups}
      onClear={cupsSearch.clearSearch}
    />
  );
}
