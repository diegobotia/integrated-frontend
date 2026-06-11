import { axiosClient, ApiError } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import type {
  Entidad,
  EntidadListResponse,
  ResponsabilidadTributaria,
} from "../types/entidades.types";

interface SpringPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export const entidadesService = {

  async getResponsabilidadesTributarias(): Promise<ResponsabilidadTributaria[]> {
    try {
      const { data } = await axiosClient.get<ResponsabilidadTributaria[]>(
        ENDPOINTS.catalogos.responsabilidadesTributarias,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching responsabilidades tributarias:", error);
      return [];
    }
  },

  async getEntidades(page: number, pageSize: number): Promise<EntidadListResponse> {
    try {
      const { data } = await axiosClient.get<SpringPage<Entidad>>(
        ENDPOINTS.entidades.list,
        { params: { page, size: pageSize } },
      );
      return {
        content: data.content ?? [],
        totalElements: data.totalElements ?? 0,
      };
    } catch (error) {
      console.error("Error fetching entidades:", error);
      return { content: [], totalElements: 0 };
    }
  },

  async getEntidadById(entidadId: string): Promise<Entidad | null> {
    try {
      const { data } = await axiosClient.get<Entidad>(ENDPOINTS.entidades.get(entidadId));
      return data;
    } catch (error) {
      console.error("Error fetching entidad by id:", error);
      return null;
    }
  },

  async createEntidad(values: {
    num_identificacion: string;
    digito_verificacion?: string;
    razon_social: string;
    id_tipo_usuario?: string;
    cod_responsabilidad_tributaria?: string;
    tipo_facturacion: "POR_SESION" | "ACUMULADO";
    cod_municipio?: string;
    cod_zona_territorial?: string;
    detalle?: string;
    barrio?: string;
    email?: string;
    telefono?: string;
  }): Promise<string> {
    try {
      const payload: Record<string, unknown> = {
        numIdentificacion: values.num_identificacion.trim(),
        razonSocial: values.razon_social.trim(),
        tipoFacturacion: values.tipo_facturacion,
      };

      if (values.digito_verificacion?.trim()) payload.digitoVerificacion = values.digito_verificacion.trim();
      if (values.id_tipo_usuario) payload.idTipoUsuario = values.id_tipo_usuario;
      if (values.cod_responsabilidad_tributaria) payload.codResponsabilidadTributaria = values.cod_responsabilidad_tributaria;
      if (values.cod_municipio) payload.codMunicipio = values.cod_municipio;
      if (values.cod_zona_territorial) payload.codZonaTerritorial = values.cod_zona_territorial;
      if (values.detalle?.trim()) payload.direccionDetalle = values.detalle.trim();
      if (values.barrio?.trim()) payload.barrio = values.barrio.trim();
      if (values.email?.trim()) payload.email = values.email.trim();
      if (values.telefono?.trim()) payload.telefono = values.telefono.trim();

      const { data } = await axiosClient.post<Entidad>(ENDPOINTS.entidades.create, payload);
      return data.id;
    } catch (error: any) {
      if (error instanceof ApiError && error.validationErrors?.length) {
        const fields = error.validationErrors.map((e) => e.field).join(", ");
        throw new ApiError(error.status, `Campos requeridos faltantes: ${fields}`);
      }
      const message = error?.message ?? "Error al crear entidad";
      const status = error instanceof ApiError ? error.status : (error?.response?.status ?? 500);
      throw new ApiError(status, message);
    }
  },

  async updateEntidad(
    entidadId: string,
    values: {
      num_identificacion?: string;
      digito_verificacion?: string;
      razon_social?: string;
      id_tipo_usuario?: string;
      cod_responsabilidad_tributaria?: string;
      tipo_facturacion?: "POR_SESION" | "ACUMULADO";
      cod_municipio?: string;
      cod_zona_territorial?: string;
      detalle?: string;
      barrio?: string;
      email?: string;
      telefono?: string;
    },
  ): Promise<void> {
    try {
      const setIf = (key: string, value: string | undefined, transform?: (v: string) => string) => {
        const v = (value ?? "").trim();
        if (v) payload[key] = transform ? transform(v) : v;
      };

      const payload: Record<string, unknown> = {};

      setIf("numIdentificacion", values.num_identificacion);
      setIf("digitoVerificacion", values.digito_verificacion);
      setIf("razonSocial", values.razon_social);
      setIf("tipoFacturacion", values.tipo_facturacion);
      setIf("idTipoUsuario", values.id_tipo_usuario);
      setIf("codResponsabilidadTributaria", values.cod_responsabilidad_tributaria);
      setIf("codMunicipio", values.cod_municipio);
      setIf("codZonaTerritorial", values.cod_zona_territorial);
      setIf("direccionDetalle", values.detalle);
      setIf("barrio", values.barrio);
      setIf("email", values.email);
      setIf("telefono", values.telefono);

      await axiosClient.put(ENDPOINTS.entidades.update(entidadId), payload);
    } catch (error: any) {
      if (error instanceof ApiError && error.validationErrors?.length) {
        const fields = error.validationErrors.map((e) => e.field).join(", ");
        throw new ApiError(error.status, `Campos requeridos faltantes: ${fields}`);
      }
      const message = error?.message ?? "Error al actualizar entidad";
      const status = error instanceof ApiError ? error.status : (error?.response?.status ?? 500);
      throw new ApiError(status, message);
    }
  },

  async toggleEntidadActivo(entidadId: string): Promise<void> {
    try {
      await axiosClient.put(ENDPOINTS.entidades.toggleActivo(entidadId));
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? "Error al cambiar estado de la entidad";
      throw new ApiError(error?.response?.status ?? 500, message);
    }
  },
};
