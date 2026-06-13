import { axiosClient } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import { toTitleCaseEs } from "@/shared/lib/utils/string";
import {
  DepartamentoConMunicipios,
  Municipio,
  TipoIdentificacion,
  Escolaridad,
  Genero,
  EstadoCivil,
  Ocupacion,
  GrupoSanguineo,
  Pais,
  TipoUsuario,
  ZonaTerritorial,
  TipoRecaudo,
} from "@/shared/types/global.types";

// ─── Backend response shapes ───────────────────────────────────────────────────

interface BackendDepartamento {
  codigo: string;
  nombre: string;
  municipios: Array<{ cod: string; nombre: string; codDepartamento: string }>;
}

interface CoberturaSalud {
  cod: string;
  descripcion: string;
}

interface EntidadBackend {
  id: string;
  razonSocial: string;
  codCobertura: string | null;
  estaActivo: boolean;
}

interface EntidadPageResponse {
  content: EntidadBackend[];
  totalElements: number;
  totalPages: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizeDepartamentosFromApi(
  rows: BackendDepartamento[],
): DepartamentoConMunicipios[] {
  const normalized = rows.map((dep) => {
    const municipios: Municipio[] = (dep.municipios ?? [])
      .map((m) => ({
        cod: m.cod,
        nombre: toTitleCaseEs(m.nombre),
      }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }));

    return {
      codigo: dep.codigo,
      nombre: toTitleCaseEs(dep.nombre),
      // The canonical type uses 'municipio' (array) as the field name
      municipio: municipios,
    };
  });

  return normalized.sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
  );
}

// ─── Options Service ──────────────────────────────────────────────────────────

export const optionsService = {
  /** UC-OPT-01: GET /api/v1/catalogos/departamentos */
  async getDepartamentosConMunicipios(): Promise<DepartamentoConMunicipios[]> {
    try {
      const { data } = await axiosClient.get<BackendDepartamento[]>(
        ENDPOINTS.catalogos.departamentos,
      );
      return normalizeDepartamentosFromApi(data ?? []);
    } catch (error) {
      console.error("Error fetching departamentos con municipios:", error);
      return [];
    }
  },

  /** UC-OPT-02: GET /api/v1/catalogos/tipos-identificacion */
  async getTiposIdentificacion(): Promise<TipoIdentificacion[]> {
    try {
      const { data } = await axiosClient.get<TipoIdentificacion[]>(
        ENDPOINTS.catalogos.tiposIdentificacion,
      );

      // Maintain priority ordering from the original service
      const PRIORITY = ["13", "22", "12", "11", "41", "48"];
      return (data ?? [])
        .filter((t) => PRIORITY.includes(t.codigo))
        .sort((a, b) => PRIORITY.indexOf(a.codigo) - PRIORITY.indexOf(b.codigo));
    } catch (error) {
      console.error("Error fetching tipos de identificación:", error);
      return [];
    }
  },

  /** UC-OPT-03: GET /api/v1/catalogos/generos */
  async getGeneros(): Promise<Genero[]> {
    try {
      const { data } = await axiosClient.get<Genero[]>(ENDPOINTS.catalogos.generos);
      return data ?? [];
    } catch (error) {
      console.error("Error fetching generos:", error);
      return [];
    }
  },

  /** UC-OPT-04: GET /api/v1/catalogos/estados-civil */
  async getEstadosCivil(): Promise<EstadoCivil[]> {
    try {
      const { data } = await axiosClient.get<EstadoCivil[]>(
        ENDPOINTS.catalogos.estadosCivil,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching estados civil:", error);
      return [];
    }
  },

  /** UC-OPT-05: GET /api/v1/catalogos/ocupaciones */
  async getOcupaciones(): Promise<Ocupacion[]> {
    try {
      const { data } = await axiosClient.get<Ocupacion[]>(
        ENDPOINTS.catalogos.ocupaciones,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching ocupaciones:", error);
      return [];
    }
  },

  /** UC-OPT-06: GET /api/v1/catalogos/grupos-sanguineos */
  async getGruposSanguineos(): Promise<GrupoSanguineo[]> {
    try {
      const { data } = await axiosClient.get<GrupoSanguineo[]>(
        ENDPOINTS.catalogos.gruposSanguineos,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching grupos sanguineos:", error);
      return [];
    }
  },

  /** UC-OPT-07: GET /api/v1/catalogos/escolaridades */
  async getEscolaridades(): Promise<Escolaridad[]> {
    try {
      const { data } = await axiosClient.get<Escolaridad[]>(
        ENDPOINTS.catalogos.escolaridades,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching escolaridades:", error);
      return [];
    }
  },

  /** UC-OPT-08: GET /api/v1/catalogos/paises */
  async getPaises(): Promise<Pais[]> {
    try {
      const { data } = await axiosClient.get<Pais[]>(ENDPOINTS.catalogos.paises);
      return data ?? [];
    } catch (error) {
      console.error("Error fetching paises:", error);
      return [];
    }
  },

  /** UC-OPT-09: GET /api/v1/catalogos/tipos-usuario */
  async getTiposUsuario(): Promise<TipoUsuario[]> {
    try {
      const { data } = await axiosClient.get<TipoUsuario[]>(
        ENDPOINTS.catalogos.tiposUsuario,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching tipos de usuario:", error);
      return [];
    }
  },

  /**
   * UC-OPT-10: GET /api/v1/entidades?size=1000
   *
   * Adaptation required:
   * - Backend returns paginated `Page<EntidadDetalleDto>` → extract `content[]`
   * - Backend field names are camelCase (razonSocial, codCobertura)
   * - Frontend consumers expect snake_case (razon_social) + nested cobertura object
   * - We fetch coberturasSalud in parallel and resolve descriptions by code
   */
  async getEntidades(excluirParticular: boolean = false): Promise<
    { id: string; razon_social: string; cobertura: { descripcion: string } | null }[]
  > {
    try {
      const params: Record<string, any> = {};
      if (excluirParticular) {
        params.excluirParticular = true;
      }

      const [entidadesRes, coberturasRes] = await Promise.all([
        axiosClient.get<any>(
          ENDPOINTS.entidades.list,
          { params }
        ),
        axiosClient
          .get<CoberturaSalud[]>(ENDPOINTS.catalogos.coberturasSalud)
          .catch(() => ({ data: [] as CoberturaSalud[] })),
      ]);

      const rawData = entidadesRes.data;
      const list = Array.isArray(rawData) ? rawData : (rawData?.content ?? []);

      const coberturaMap = new Map<string, string>(
        (coberturasRes.data ?? []).map((c) => [c.cod, c.descripcion]),
      );

      return list.map((e: any) => ({
        id: e.id,
        razon_social: e.razonSocial || e.razon_social,
        cobertura: e.codCobertura || e.cod_cobertura
          ? { descripcion: coberturaMap.get(e.codCobertura || e.cod_cobertura) ?? (e.codCobertura || e.cod_cobertura) }
          : null,
      }));
    } catch (error) {
      console.error("Error fetching entidades:", error);
      return [];
    }
  },

  async getEntidadParticular(): Promise<{ id: string; razon_social: string } | null> {
    try {
      const { data } = await axiosClient.get<any>(ENDPOINTS.entidades.particular);
      if (data) {
        return {
          id: data.id,
          razon_social: data.razonSocial || data.razon_social || "Particular",
        };
      }
      return null;
    } catch (error) {
      console.error("Error fetching particular entidad:", error);
      return null;
    }
  },

  /** UC-OPT-11: GET /api/v1/catalogos/zonas-territoriales */
  async getZonasTerritoriales(): Promise<ZonaTerritorial[]> {
    try {
      const { data } = await axiosClient.get<ZonaTerritorial[]>(
        ENDPOINTS.catalogos.zonasTerritoriales,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching zonas territoriales:", error);
      return [];
    }
  },

  /** UC-OPT-12: GET /api/v1/catalogos/parentescos — backend returns { id, nombre } */
  async getParentescos(): Promise<{ id: string; descripcion: string }[]> {
    try {
      const { data } = await axiosClient.get<{ id: string; nombre: string }[]>(
        ENDPOINTS.catalogos.parentescos,
      );
      // Map 'nombre' → 'descripcion' to match existing consumers
      return (data ?? []).map((row) => ({
        id: row.id,
        descripcion: row.nombre,
      }));
    } catch (error) {
      console.error("Error fetching parentescos:", error);
      return [];
    }
  },

  /** UC-OPT-13: GET /api/v1/catalogos/tipos-recaudo */
  async getTiposRecaudo(): Promise<TipoRecaudo[]> {
    try {
      const { data } = await axiosClient.get<TipoRecaudo[]>(
        ENDPOINTS.catalogos.tiposRecaudo,
      );
      return data ?? [];
    } catch (error) {
      console.error("Error fetching tipos de recaudo:", error);
      return [];
    }
  },
};
