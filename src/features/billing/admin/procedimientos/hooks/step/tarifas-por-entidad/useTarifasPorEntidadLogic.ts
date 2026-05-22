import { useCallback } from "react";
import { useProcedimientosStore } from "@/features/billing/admin/procedimientos/store/procedimientos.store";
import type { TarifaItem } from "@/features/billing/admin/procedimientos/types/form.types";

/**
 * Step 2: Tarifas por Entidad
 * Manages tarifas for different entities
 */
export function useTarifasPorEntidadLogic() {
  const tarifas = useProcedimientosStore(
    (s) => s.formData.tarifasPorEntidadData.tarifas
  );
  const setTarifasData = useProcedimientosStore(
    (s) => s.setTarifasPorEntidadData
  );

  /**
   * Add a new tarifa
   */
  const addTarifa = useCallback(
    (tarifa: TarifaItem) => {
      setTarifasData({
        tarifas: [...tarifas, tarifa],
      });
    },
    [tarifas, setTarifasData]
  );

  /**
   * Update an existing tarifa
   */
  const updateTarifa = useCallback(
    (index: number, updatedTarifa: Partial<TarifaItem>) => {
      const newTarifas = tarifas.map((t, i) =>
        i === index ? { ...t, ...updatedTarifa } : t
      );
      setTarifasData({
        tarifas: newTarifas,
      });
    },
    [tarifas, setTarifasData]
  );

  /**
   * Remove a tarifa
   */
  const removeTarifa = useCallback(
    (index: number) => {
      setTarifasData({
        tarifas: tarifas.filter((_, i) => i !== index),
      });
    },
    [tarifas, setTarifasData]
  );

  /**
   * Check if entidad already has a tarifa
   */
  const hasTarifaForEntidad = useCallback(
    (entidadId: string): boolean => {
      return tarifas.some((t) => t.entidadId === entidadId);
    },
    [tarifas]
  );

  return {
    // State
    tarifas,

    // Actions
    addTarifa,
    updateTarifa,
    removeTarifa,
    hasTarifaForEntidad,
  };
}
