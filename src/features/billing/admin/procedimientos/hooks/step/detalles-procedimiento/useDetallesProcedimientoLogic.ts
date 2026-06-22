import { useCallback } from "react";
import { useProcedimientosStore } from "@/features/billing/admin/procedimientos/store/procedimientos.store";

/**
 * Step 1: Detalles del Procedimiento
 * Manages código interno, nombre interno, y detalles
 */
export function useDetallesProcedimientoLogic() {
  const detallesProcedimiento = useProcedimientosStore(
    (s) => s.formData.detallesProcedimientoData
  );
  const setDetallesData = useProcedimientosStore(
    (s) => s.setDetallesProcedimientoData
  );

  /**
   * Update código interno
   */
  const setCodigoInterno = useCallback(
    (codigo: string) => {
      setDetallesData({ codigoInterno: codigo });
    },
    [setDetallesData]
  );

  /**
   * Update nombre interno
   */
  const setNombreInterno = useCallback(
    (nombre: string) => {
      setDetallesData({ nombreInterno: nombre });
    },
    [setDetallesData]
  );

  /**
   * Update detalles/descripción
   */
  const setDetalles = useCallback(
    (detalles: string) => {
      setDetallesData({ detalles });
    },
    [setDetallesData]
  );

  /**
   * Update tiene sesiones
   */
  const setTieneSesiones = useCallback(
    (tieneSesiones: boolean) => {
      setDetallesData({ tieneSesiones });
    },
    [setDetallesData]
  );

  const setRequiereConsentimiento = useCallback(
    (requiereConsentimiento: boolean) => {
      setDetallesData({ requiereConsentimiento });
    },
    [setDetallesData]
  );

  return {
    // State
    codigoInterno: detallesProcedimiento.codigoInterno,
    nombreInterno: detallesProcedimiento.nombreInterno,
    detalles: detallesProcedimiento.detalles,
    tieneSesiones: detallesProcedimiento.tieneSesiones,
    requiereConsentimiento: detallesProcedimiento.requiereConsentimiento,

    // Actions
    setCodigoInterno,
    setNombreInterno,
    setDetalles,
    setTieneSesiones,
    setRequiereConsentimiento,
  };
}
