import { axiosClient, ApiError } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import { getEntidadSigla } from "../utils/formatters";
import type {
  CupsOption,
  CategoriaRips,
  EntidadOption,
  ProcedimientoFilters,
  ProcedimientoFormValues,
  ProcedimientoListResponse,
  ProcedimientoRecord,
  ServicioHabilitado,
  TarifaDraft,
} from "../types/procedimientos.types";

interface PageResponse<T> {
  content: T[];
  totalElements?: number;
  page?: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export const procedimientosService = {

  async getProcedimientoById(id: string): Promise<ProcedimientoRecord | null> {
    try {
      const { data } = await axiosClient.get<ProcedimientoRecord>(
        ENDPOINTS.serviciosSalud.procedimientos.get(id),
      );
      return data;
    } catch (error) {
      console.error("Error fetching procedimiento by id:", error);
      return null;
    }
  },

  async getProcedimientos(
    filters: ProcedimientoFilters,
    page: number,
    pageSize: number,
  ): Promise<ProcedimientoListResponse> {
    try {
      const params: Record<string, unknown> = { page, size: pageSize, sort: "nombreInterno,asc" };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.servicio && filters.servicio !== "__all__") params.servicio = filters.servicio;
      if (filters.entidad && filters.entidad !== "__all__") params.entidad = filters.entidad;

      const { data } = await axiosClient.get<PageResponse<ProcedimientoRecord>>(
        ENDPOINTS.serviciosSalud.procedimientos.list,
        { params },
      );
      const totalElements = data.page?.totalElements ?? data.totalElements ?? 0;
      return {
        content: data.content ?? [],
        totalElements,
      };
    } catch (error) {
      console.error("Error fetching procedimientos:", error);
      return { content: [], totalElements: 0 };
    }
  },

  async getServiciosHabilitados(): Promise<ServicioHabilitado[]> {
    try {
      const { data } = await axiosClient.get<ServicioHabilitado[]>(
        ENDPOINTS.serviciosSalud.catalogos.serviciosHabilitados,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching servicios habilitados:", error);
      return [];
    }
  },

  async getCupsSearch(query?: string): Promise<CupsOption[]> {
    try {
      const { data } = await axiosClient.get<CupsOption[]>(
        ENDPOINTS.serviciosSalud.catalogos.cups,
        { params: { q: query || "" } },
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching cups:", error);
      return [];
    }
  },

  async getCategoriasRips(): Promise<CategoriaRips[]> {
    try {
      const { data } = await axiosClient.get<CategoriaRips[]>(
        ENDPOINTS.serviciosSalud.catalogos.categoriasRips,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching categorias rips:", error);
      return [];
    }
  },

  async getEntidades(): Promise<EntidadOption[]> {
    try {
      const { data } = await axiosClient.get<any>(
        ENDPOINTS.entidades.list,
      );
      const list = Array.isArray(data) ? data : (data?.content ?? []);

      const { data: coberturas } = await axiosClient
        .get<Array<{ cod: string; descripcion: string }>>(ENDPOINTS.catalogos.coberturasSalud)
        .catch(() => ({ data: [] as Array<{ cod: string; descripcion: string }> }));

      const coberturaMap = new Map<string, string>(
        (coberturas ?? []).map((c) => [c.cod, c.descripcion]),
      );

      return list.map((entidad: any) => ({
        id: entidad.id,
        razon_social: entidad.razonSocial || entidad.razon_social,
        sigla: getEntidadSigla(String((entidad.razonSocial || entidad.razon_social) ?? "ENTIDAD")),
        cobertura: entidad.codCobertura || entidad.cod_cobertura
          ? { descripcion: coberturaMap.get(entidad.codCobertura || entidad.cod_cobertura) ?? (entidad.codCobertura || entidad.cod_cobertura) }
          : null,
      }));
    } catch (error) {
      console.error("Error fetching entidades for procedimientos:", error);
      return [];
    }
  },

  async saveProcedimiento(
    values: ProcedimientoFormValues,
    procedimientoId?: string,
  ): Promise<string> {
    try {
      const payload: Record<string, unknown> = {
        nombreInterno: values.nombre_interno.trim(),
        codigoInterno: values.codigo_interno.trim(),
        detalle: values.detalle?.trim() || null,
        codServicio: values.cod_servicio,
        cups: values.cups,
        tieneSesiones: values.tiene_sesiones ?? false,
        requiereConsentimiento: values.requiere_consentimiento ?? false,
        tarifas: (values.tarifas ?? []).map((t) => ({
          entidadId: t.entidadId,
          precio: t.precio,
          nota: t.nota?.trim() || null,
        })),
      };

      if (procedimientoId) {
        const { data } = await axiosClient.put<ProcedimientoRecord>(
          ENDPOINTS.serviciosSalud.procedimientos.update(procedimientoId),
          payload,
        );
        return data.id;
      }

      const { data } = await axiosClient.post<ProcedimientoRecord>(
        ENDPOINTS.serviciosSalud.procedimientos.create,
        payload,
      );
      return data.id;
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? "Error al guardar procedimiento";
      throw new ApiError(error?.response?.status ?? 500, message);
    }
  },

  async toggleProcedimientoActivo(procedimientoId: string): Promise<void> {
    try {
      await axiosClient.put(ENDPOINTS.serviciosSalud.procedimientos.toggleActivo(procedimientoId));
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? "Error al cambiar estado del procedimiento";
      throw new ApiError(error?.response?.status ?? 500, message);
    }
  },

  async syncTarifas(
    procedimientoId: string,
    tarifas: TarifaDraft[],
    procedimiento: ProcedimientoRecord,
  ): Promise<void> {
    try {
      const payload: Record<string, unknown> = {
        nombreInterno: procedimiento.nombreInterno,
        codigoInterno: procedimiento.codigoInterno,
        detalle: procedimiento.detalle,
        codServicio: procedimiento.servicioHabilitado?.codigo ?? "",
        cups: procedimiento.cups?.cups ? String(procedimiento.cups.cups) : "",
        tieneSesiones: procedimiento.tieneSesiones ?? false,
        requiereConsentimiento: procedimiento.requiereConsentimiento ?? false,
        tarifas: tarifas.map((t) => ({
          entidadId: t.entidadId,
          precio: t.precio,
          nota: t.nota?.trim() || null,
        })),
      };

      await axiosClient.put(
        ENDPOINTS.serviciosSalud.procedimientos.update(procedimientoId),
        payload,
      );
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? "Error al sincronizar tarifas";
      throw new ApiError(error?.response?.status ?? 500, message);
    }
  },
};
