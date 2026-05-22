import { useCallback, useEffect, useRef, useState } from "react";
import { adminService } from "@/features/billing/admin/shared/service/adminService";
import type { CupsResult } from "@/features/billing/admin/shared/types/cups.types";

/**
 * Hook for CUPS search with debounce
 * - Manages search term + results
 * - Debounces query by 300ms to reduce API calls
 * - Returns selected CUPS result
 */
export function useCupsSearch() {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<CupsResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCups, setSelectedCups] = useState<CupsResult | null>(null);

  // Debounce timeout ref
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout>>();

  /**
   * Perform the actual search
   */
  const performSearch = useCallback(async (query: string) => {
    if (!query || query.trim().length === 0) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const searchResults = await adminService.searchCups(query);
    setResults(searchResults);
    setIsLoading(false);
  }, []);

  /**
   * Handle search term change with debounce
   */
  const handleSearchTermChange = useCallback(
    (term: string) => {
      setSearchTerm(term);

      // Clear previous debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new debounce timer (300ms)
      debounceTimerRef.current = setTimeout(() => {
        performSearch(term);
      }, 300);
    },
    [performSearch]
  );

  /**
   * Handle CUPS selection
   */
  const handleSelectCups = useCallback((cups: CupsResult) => {
    setSelectedCups(cups);
    // Keep searchTerm and results unchanged - just select the CUPS
  }, []);

  /**
   * Clear search
   */
  const clearSearch = useCallback(() => {
    setSearchTerm("");
    setResults([]);
    setSelectedCups(null);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    // State
    searchTerm,
    results,
    isLoading,
    selectedCups,

    // Actions
    setSearchTerm: handleSearchTermChange,
    selectCups: handleSelectCups,
    clearSearch,
  };
}
