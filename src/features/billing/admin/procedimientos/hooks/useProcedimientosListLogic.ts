import { useCallback, useEffect, useState } from "react";
import { useProcedimientosStore } from "@/features/billing/admin/procedimientos/store/procedimientos.store";

const PAGE_SIZE = 8;
const defaultFilters = {
  search: "",
  servicio: "",
  entidad: "",
};

/**
 * List page hook for procedimientos
 * Manages fetching, filtering, and pagination of procedimientos
 */
export function useProcedimientosListLogic() {
  const procedimientos = useProcedimientosStore((s) => s.procedimientos);
  const isLoading = useProcedimientosStore((s) => s.procedimientosLoading);
  const error = useProcedimientosStore((s) => s.procedimientosError);

  const setProcedimientos = useProcedimientosStore((s) => s.setProcedimientos);
  const setListLoading = useProcedimientosStore((s) => s.setListLoading);
  const setListError = useProcedimientosStore((s) => s.setListError);

  // Filters and pagination state
  const [filters, setFilters] = useState(defaultFilters);
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tarifasDialogOpen, setTarifasDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"edit" | "detail">("edit");
  const [selectedProcedimiento, setSelectedProcedimiento] = useState<any>(null);

  // Mock servicios and entidades (TODO: fetch from service)
  const serviciosHabilitados = [
    { codigo: "1", descripcion: "Servicio 1" },
    { codigo: "2", descripcion: "Servicio 2" },
  ];
  const entidades = [
    { id: "1", razon_social: "Entidad 1" },
    { id: "2", razon_social: "Entidad 2" },
  ];

  /**
   * Fetch procedimientos from service
   * TODO: Call procedimientos.service.getProcedimientos()
   */
  const fetchProcedimientos = useCallback(async () => {
    setListLoading(true);
    setListError(null);

    try {
      // TODO: Implement actual service call
      // const data = await procedimientosService.getProcedimientos();
      // setProcedimientos(data);

      // Temporary: set empty array
      setProcedimientos([]);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error loading procedimientos";
      setListError(errorMessage);
      console.error("Error fetching procedimientos:", err);
    } finally {
      setListLoading(false);
    }
  }, [setProcedimientos, setListLoading, setListError]);

  /**
   * Load procedimientos on mount
   */
  useEffect(() => {
    if (procedimientos.length === 0 && !isLoading) {
      fetchProcedimientos();
    }
  }, []);

  /**
   * Refresh list
   */
  const refreshList = useCallback(() => {
    fetchProcedimientos();
  }, [fetchProcedimientos]);

  // Pagination calculations
  const totalFiltered = procedimientos.length;
  const pageCount = Math.ceil(totalFiltered / PAGE_SIZE);
  const startIdx = page * PAGE_SIZE;
  const endIdx = startIdx + PAGE_SIZE;
  const visibleProcedimientos = procedimientos.slice(startIdx, endIdx);

  // Reset page when filters change
  useEffect(() => {
    setPage(0);
  }, [filters]);

  return {
    // State
    procedimientos,
    isLoading,
    error,

    // Filters
    filters,
    setFilters,
    serviciosHabilitados,
    entidades,

    // Pagination
    page,
    setPage,
    pageCount,
    startIdx,
    endIdx,
    totalFiltered,
    visibleProcedimientos,

    // Dialog state
    dialogOpen,
    setDialogOpen,
    tarifasDialogOpen,
    setTarifasDialogOpen,
    dialogMode,
    setDialogMode,
    selectedProcedimiento,
    setSelectedProcedimiento,

    // Actions
    refreshList,
  };
}
