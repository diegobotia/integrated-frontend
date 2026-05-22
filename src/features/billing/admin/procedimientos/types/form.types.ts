import type { CupsResult } from "@/features/billing/admin/shared/types/cups.types";

/**
 * Step 0: Clasificación Normativa
 */
export type FormularioClasificacionNormativa = {
  cupsSeleccionado: CupsResult | null;
  // Selected servicio habilitado code (empty when not chosen)
  cod_servicio?: string;
};

/**
 * Step 1: Detalles del Procedimiento
 */
export type FormularioDetallesProcedimiento = {
  codigoInterno: string; // unique
  nombreInterno: string; // unique
  detalles: string; // description/notes
  tieneSesiones: boolean; // se agenda en varias sesiones
};

/**
 * Step 2: Tarifas por Entidad
 * Each tarifa item: { entidadId, precio, nota? }
 */
export type TarifaItem = {
  entidadId: string; // uuid
  descEntidad: string; // for display
  precio: number;
  nota?: string;
};

export type FormularioTarifasPorEntidad = {
  tarifas: TarifaItem[];
};
