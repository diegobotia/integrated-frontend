import { axiosClient, ApiError } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import type { Paciente, PacienteFormValues, PacienteListResponse } from "../types/pacientes.types";

interface SpringPage<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
  page?: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export const pacientesService = {
  async getPacientes(filters: {
    idEntidad?: string;
    page?: number;
    size?: number;
    sort?: string;
  }): Promise<PacienteListResponse> {
    try {
      const { data } = await axiosClient.get<SpringPage<Paciente>>(
        ENDPOINTS.pacientes.list,
        {
          params: {
            idEntidad: filters.idEntidad || undefined,
            page: filters.page ?? 0,
            size: filters.size ?? 20,
            sort: filters.sort || undefined,
          },
        },
      );
      const totalElements = data.page?.totalElements ?? data.totalElements ?? 0;
      const totalPages = data.page?.totalPages ?? data.totalPages ?? 0;
      return {
        content: data.content ?? [],
        totalElements,
        totalPages,
      };
    } catch (error) {
      console.error("Error fetching pacientes:", error);
      return { content: [], totalElements: 0, totalPages: 0 };
    }
  },

  async getPacienteById(id: string): Promise<Paciente | null> {
    try {
      const { data } = await axiosClient.get<Paciente>(ENDPOINTS.pacientes.get(id));
      return data;
    } catch (error) {
      console.error("Error fetching paciente by id:", error);
      return null;
    }
  },

  async buscarPacientePorDocumento(
    documento: string,
    tipoDoc: string,
  ): Promise<Paciente | null> {
    try {
      const { data } = await axiosClient.get<Paciente>(ENDPOINTS.pacientes.buscar, {
        params: { documento, tipoDoc },
      });
      return data;
    } catch (error: any) {
      // 404 is a common case when patient doesn't exist
      if (error?.response?.status === 404) {
        return null;
      }
      console.error("Error searching paciente by document:", error);
      throw error;
    }
  },

  async createPaciente(payload: PacienteFormValues): Promise<Paciente> {
    try {
      const { data } = await axiosClient.post<Paciente>(
        ENDPOINTS.pacientes.create,
        payload,
      );
      return data;
    } catch (error: any) {
      if (error instanceof ApiError && error.validationErrors?.length) {
        const fields = error.validationErrors.map((e) => e.field).join(", ");
        throw new ApiError(error.status, `Campos requeridos faltantes: ${fields}`);
      }
      const message = error?.response?.data?.message ?? error?.message ?? "Error al crear paciente";
      const status = error instanceof ApiError ? error.status : (error?.response?.status ?? 500);
      throw new ApiError(status, message);
    }
  },

  async updatePaciente(id: string, payload: PacienteFormValues): Promise<void> {
    try {
      await axiosClient.put(ENDPOINTS.pacientes.update(id), payload);
    } catch (error: any) {
      if (error instanceof ApiError && error.validationErrors?.length) {
        const fields = error.validationErrors.map((e) => e.field).join(", ");
        throw new ApiError(error.status, `Campos requeridos faltantes: ${fields}`);
      }
      const message = error?.response?.data?.message ?? error?.message ?? "Error al actualizar paciente";
      const status = error instanceof ApiError ? error.status : (error?.response?.status ?? 500);
      throw new ApiError(status, message);
    }
  },
};
