import { useMemo } from "react";
import { FilterChip } from "@/components/shared/filter/FilterChips";

/**
 * Utility hook that creates a list of filter chips from a set of generator functions.
 * Each generator should return either a `FilterChip` or `null`/`undefined` when the
 * associated filter is inactive.  The hook also exposes a boolean indicating whether
 * any filters are active.
 */
export function useFilterChips(generators: Array<() => FilterChip | null | undefined>) {
  const chips: FilterChip[] = useMemo(() => {
    return generators
      .map((gen) => gen())
      .filter((c): c is FilterChip => !!c);
  }, [generators]);

  const hasFilters = chips.length > 0;

  return { chips, hasFilters };
}
