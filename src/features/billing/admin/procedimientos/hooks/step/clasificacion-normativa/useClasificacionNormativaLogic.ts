import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCupsSearch } from "@/features/billing/admin/shared/hooks/useCupsSearch";
import { useProcedimientosStore } from "@/features/billing/admin/procedimientos/store/procedimientos.store";
import { procedimientosService } from "@/features/billing/admin/shared/service/procedimientos.service";
import type { CupsResult } from "@/features/billing/admin/shared/types/cups.types";

/**
 * Step 0: Clasificación Normativa
 * Manages CUPS search and selection
 */
export function useClasificacionNormativaLogic() {
  const cupsSearch = useCupsSearch();
  const cupsSeleccionado = useProcedimientosStore(
    (s) => s.formData.clasificacionNormativaData.cupsSeleccionado
  );
  const selectedServicio = useProcedimientosStore(
    (s) => s.formData.clasificacionNormativaData.cod_servicio
  );
  const setClasificacionData = useProcedimientosStore(
    (s) => s.setClasificacionNormativaData
  );
  const setDetallesData = useProcedimientosStore(
    (s) => s.setDetallesProcedimientoData
  );

  const serviciosQuery = useQuery({
    queryKey: ["procedimientos", "servicios-habilitados"],
    queryFn: () => procedimientosService.getServiciosHabilitados(),
    staleTime: 5 * 60_000, // cache for 5 minutes to avoid refetching on modal/page mounts
  });

  /**
   * Handle CUPS selection and store update
   */
  const handleSelectCups = useCallback(
    (cups: CupsResult) => {
      cupsSearch.selectCups(cups);
      setClasificacionData({ cupsSeleccionado: cups });
      setDetallesData({
        codigoInterno: cups.cups,
        nombreInterno: cups.descripcion,
      });
    },
    [cupsSearch, setClasificacionData, setDetallesData]
  );

  /**
   * Clear CUPS selection
   */
  const handleClearCups = useCallback(() => {
    cupsSearch.clearSearch();
    setClasificacionData({ cupsSeleccionado: null });
  }, [cupsSearch, setClasificacionData]);

  const handleSelectServicio = useCallback(
    (cod: string) => {
      // Map the sentinel 'none' back to empty string in the store
      const value = cod === "none" ? "" : cod;
      setClasificacionData({ cod_servicio: value });
    },
    [setClasificacionData]
  );

  return {
    // Search state
    searchTerm: cupsSearch.searchTerm,
    results: cupsSearch.results,
    isLoading: cupsSearch.isLoading,

    // Selected CUPS
    cupsSeleccionado,
    // Servicio habilitado
    servicios: serviciosQuery.data ?? [],
    isServiciosLoading: serviciosQuery.isLoading,
    selectedServicio,

    // Actions
    setSearchTerm: cupsSearch.setSearchTerm,
    selectCups: handleSelectCups,
    clearCups: handleClearCups,
    selectServicio: handleSelectServicio,
  };
}
