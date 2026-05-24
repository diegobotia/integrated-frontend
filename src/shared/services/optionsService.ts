import { supabase } from "@/shared/lib/supabase/client";
import { toTitleCaseEs } from "@/shared/lib/utils/string";
import {
  DepartamentoConMunicipios,
  Municipio,
  RawDepartamentoConMunicipios,
  TipoIdentificacion,
  Escolaridad,
  Genero,
  EstadoCivil,
  Ocupacion,
  GrupoSanguineo,
  Pais,
  TipoUsuario,
  ZonaTerritorial,
  TipoRecaudo
} from "@/shared/types/global.types";

export const optionsService = {
  async getDepartamentosConMunicipios(): Promise<DepartamentoConMunicipios[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("departamento")
      .select(`
      codigo,
      nombre,
      municipio:municipio_cod_departamento_fkey (
        cod,
        nombre
      )
    `)
      .order("nombre", { ascending: true });

    if (!error) {
      return normalizeDepartamentos(
        (data ?? []) as RawDepartamentoConMunicipios[],
      );
    }

    console.error("Error fetching departamentos con municipios:", {
      coreError: error,
    });

    return [];
  },

  async getTiposIdentificacion(): Promise<TipoIdentificacion[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("tipo_identificacion")
      .select("codigo, descripcion");

    if (error) {
      console.error("Error fetching tipos de identificación:", {
        coreError: error,
      });
      return [];
    }

    const PRIORITY = ["13", "22", "12", "11", "41", "48"];

    return (data ?? [])
      .filter((t) => PRIORITY.includes(t.codigo))
      .sort((a, b) => PRIORITY.indexOf(a.codigo) - PRIORITY.indexOf(b.codigo));
  },

  async getGeneros(): Promise<Genero[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("generos")
      .select("id, descripcion");

    if (error) {
      console.error("Error fetching generos:", {
        coreError: error,
      });
      return [];
    }

    return data;
  },

  async getEstadosCivil(): Promise<EstadoCivil[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("estados_civil")
      .select("id, descripcion");

    if (error) {
      console.error("Error fetching estados civil:", {
        coreError: error,
      });
      return [];
    }

    return data;
  },

  async getOcupaciones(): Promise<Ocupacion[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("ocupaciones")
      .select("id, descripcion");

    if (error) {
      console.error("Error fetching ocupaciones:", {
        coreError: error,
      });
      return [];
    }

    return data;
  },

  async getGruposSanguineos(): Promise<GrupoSanguineo[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("grupos_sanguineos")
      .select("id, descripcion");

    if (error) {
      console.error("Error fetching grupos sanguineos:", {
        coreError: error,
      });
      return [];
    }

    return data;
  },

  async getEscolaridades(): Promise<Escolaridad[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("escolaridades")
      .select("id, descripcion");

    if (error) {
      console.error("Error fetching escolaridades:", {
        coreError: error,
      });
      return [];
    }

    return data;
  },

  async getPaises(): Promise<Pais[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("paises")
      .select("id, descripcion");

    if (error) {
      console.error("Error fetching paises:", {
        coreError: error,
      });
      return [];
    }

    return data;
  },

  async getTiposUsuario(): Promise<TipoUsuario[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("tipo_usuario")
      .select("cod, descripcion");

    if (error) {
      console.error("Error fetching tipos de usuario:", {
        coreError: error,
      });
      return [];
    }

    return data;
  },

   async getEntidades(): Promise<any[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("entidades")
      .select(`id, razon_social, cobertura:cod_cobertura_salud(descripcion)`);

    if (error) {
      console.error("Error fetching entidades:", {
        admisionError: error,
      });
      return [];
    }

    return data;
  },

  async getZonasTerritoriales(): Promise<ZonaTerritorial[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("zonas_territoriales")
      .select("cod, descripcion");

    if (error) {
      console.error("Error fetching zonas territoriales:", {
        coreError: error,
      });
      return [];
    }

    return data;
  },

  async getParentescos(): Promise<{ id: string; descripcion: string }[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("parentescos")
      .select("id, nombre")
      .order("nombre", { ascending: true });

    if (error) {
      console.error("Error fetching parentescos:", { coreError: error });
      return [];
    }

    return (data ?? []).map((row: { id: string; nombre: string }) => ({
      id: row.id,
      descripcion: row.nombre,
    }));
  },

  async getTiposRecaudo(): Promise<TipoRecaudo[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("tipo_recaudo")
      .select("codigo, descripcion")
      .order("descripcion", { ascending: true });

    if (error) {
      console.error("Error fetching tipos de recaudo:", {
        admisionError: error,
      });
      return [];
    }

    return data;
  },
};

function isMunicipio(value: unknown): value is Municipio {
  if (!value || typeof value !== "object") {
    return false;
  }

  //
  const maybeMunicipio = value as Record<string, unknown>;
  return (
    (typeof maybeMunicipio.cod === "number" ||
      typeof maybeMunicipio.cod === "string") &&
    typeof maybeMunicipio.nombre === "string"
  );
}

/*
  Dado que la estructura de datos de municipios puede ser inconsistente (puede ser un array, 
  un objeto con claves dinámicas, o incluso anidado), esta función recursiva intenta extraer todos 
  los objetos de municipio sin importar cómo estén estructurados. Luego, se utiliza un Map para 
  eliminar duplicados basados en el código del municipio.
*/
function collectMunicipios(input: unknown): Municipio[] {
  if (!input) {
    return [];
  }

  if (Array.isArray(input)) {
    return input.flatMap((item) => collectMunicipios(item));
  }

  if (isMunicipio(input)) {
    return [input];
  }

  if (typeof input === "object") {
    return Object.values(input as Record<string, unknown>).flatMap((item) =>
      collectMunicipios(item),
    );
  }

  return [];
}

/*
  Esta función toma los datos crudos de departamentos con municipios, utiliza `collectMunicipios` para extraer 
  todos los municipios, y luego elimina duplicados utilizando un Map basado en el código del municipio. 
  Esto asegura que incluso si la estructura de datos es inconsistente, se obtendrá una lista limpia de departamentos 
  con municipios únicos.
*/
function normalizeDepartamentos(
  rows: RawDepartamentoConMunicipios[],
): DepartamentoConMunicipios[] {
  const normalized = rows.map((departamento) => {
    const municipios = collectMunicipios(departamento.municipio);
    const uniqueMunicipios = Array.from(
      new Map(
        municipios.map((municipio) => [municipio.cod.toString(), municipio]),
      ).values(),
    );
    const sortedMunicipios = uniqueMunicipios
      .map((municipio) => ({
        ...municipio,
        nombre: toTitleCaseEs(municipio.nombre),
      }))
      .sort((a, b) =>
        a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
      );

    return {
      codigo: departamento.codigo,
      nombre: toTitleCaseEs(departamento.nombre),
      municipio: sortedMunicipios,
    };
  });

  return normalized.sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
  );
}
