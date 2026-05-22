import { useQuery } from "@tanstack/react-query";
import { procedimientosService } from "../service/procedimientos.service";
import { useOptions } from "@/shared/hooks/useOptions";
import type { ProcedimientoFilters } from "../types/procedimientos.types";

export function useProcedimientosList(
  filters: ProcedimientoFilters,
  page: number,
  pageSize = 8,
) {
  const procedimientosQuery = useQuery({
    queryKey: ["procedimientos", "list", filters, page, pageSize],
    queryFn: () => procedimientosService.getProcedimientos(filters, page, pageSize),
    staleTime: 30_000,
  });

  const serviciosQuery = useQuery({
    queryKey: ["procedimientos", "servicios-habilitados"],
    queryFn: () => procedimientosService.getServiciosHabilitados(),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const { entidades, loadingEntidades } = useOptions();

  return {
    procedimientos: procedimientosQuery.data?.items ?? [],
    visibleProcedimientos: procedimientosQuery.data?.items ?? [],
    totalFiltered: procedimientosQuery.data?.total ?? 0,
    pageCount: Math.max(1, Math.ceil((procedimientosQuery.data?.total ?? 0) / pageSize)),
    startIdx: page * pageSize,
    endIdx: Math.min((page + 1) * pageSize, procedimientosQuery.data?.total ?? 0),
    isLoading: procedimientosQuery.isLoading || serviciosQuery.isLoading || loadingEntidades,
    isFetching: procedimientosQuery.isFetching,
    isError: procedimientosQuery.isError || serviciosQuery.isError,
    serviciosHabilitados: serviciosQuery.data ?? [],
    entidades,
    refetch: procedimientosQuery.refetch,
  };
}
