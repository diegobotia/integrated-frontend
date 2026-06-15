import { axiosClient } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";

export interface DianResolution {
  numResolucion: number;
  prefijo: string;
  fechaDesde: string;
  fechaHasta: string;
  rangoDesde: number;
  rangoHasta: number;
  registrada: boolean;
  idSedeAsociada: number | null;
}

export interface LocalResolution {
  numResolucion: number;
  prefijo: string;
  fechaDesde: string;
  fechaHasta: string;
  rangoDesde: number;
  rangoHasta: number;
  activo: boolean;
  idSede: number;
  documentosEmitidos: number;
  foliosTotales: number;
  foliosRestantes: number;
  siguienteNumero: number;
}

export interface AssociateResolutionPayload {
  numResolucion: number;
  prefijo: string;
  fechaDesde: string;
  fechaHasta: string;
  rangoDesde: number;
  rangoHasta: number;
  idSede: number;
  activo: boolean;
}

export interface UpdateResolutionPayload {
  idSede: number;
  activo: boolean;
}

export const resolucionesService = {
  /**
   * GET /api/v1/resoluciones/dian
   * Consults DIAN in real-time and compares with the local DB to check for new resolutions.
   */
  async getDianResolutions(): Promise<DianResolution[]> {
    const { data } = await axiosClient.get<DianResolution[]>(ENDPOINTS.resoluciones.dian);
    return data ?? [];
  },

  /**
   * GET /api/v1/resoluciones
   * Fetches resolutions registered in the local database, containing usage metrics.
   */
  async getLocalResolutions(): Promise<LocalResolution[]> {
    const { data } = await axiosClient.get<LocalResolution[]>(ENDPOINTS.resoluciones.list);
    return data ?? [];
  },

  /**
   * POST /api/v1/resoluciones
   * Registers a resolution from the DIAN list locally and associates it with a Sede.
   */
  async associateResolution(payload: AssociateResolutionPayload): Promise<LocalResolution> {
    const { data } = await axiosClient.post<LocalResolution>(
      ENDPOINTS.resoluciones.create,
      payload
    );
    return data;
  },

  /**
   * PUT /api/v1/resoluciones/{numResolucion}
   * Updates Sede association or active switch for a resolution.
   */
  async updateResolution(
    numResolucion: number | string,
    payload: UpdateResolutionPayload
  ): Promise<LocalResolution> {
    const { data } = await axiosClient.put<LocalResolution>(
      ENDPOINTS.resoluciones.update(numResolucion),
      payload
    );
    return data;
  },
};
