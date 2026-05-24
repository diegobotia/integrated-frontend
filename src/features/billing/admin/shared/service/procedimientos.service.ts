import { supabase } from "@/shared/lib/supabase/client";
import { getEntidadSigla } from "../utils/formatters";
import type {
  CupFormValues,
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

export const procedimientosService = {
  async checkUniqueFields(
    codigoInterno: string,
    nombreInterno: string,
    excludeId?: string,
  ): Promise<{ codigoDuplicado: boolean; nombreDuplicado: boolean }> {
    const baseQuery = supabase
      .schema("servicios_salud")
      .from("procedimientos")
      .select("id, codigo_interno, nombre_interno");

    const codeQuery = baseQuery.eq("codigo_interno", codigoInterno).limit(1);

    const nameQuery = supabase
      .schema("servicios_salud")
      .from("procedimientos")
      .select("id, codigo_interno, nombre_interno")
      .eq("nombre_interno", nombreInterno)
      .limit(1);

    const [codeResult, nameResult] = await Promise.all([
      excludeId ? codeQuery.neq("id", excludeId) : codeQuery,
      excludeId ? nameQuery.neq("id", excludeId) : nameQuery,
    ]);

    if (codeResult.error) {
      throw codeResult.error;
    }

    if (nameResult.error) {
      throw nameResult.error;
    }

    return {
      codigoDuplicado: (codeResult.data ?? []).length > 0,
      nombreDuplicado: (nameResult.data ?? []).length > 0,
    };
  },

  async getProcedimientoById(id: string): Promise<ProcedimientoRecord | null> {
    const { data, error } = await supabase
      .schema("servicios_salud")
      .from("procedimientos")
      .select(
        `
          id,
          nombre_interno,
          codigo_interno,
          detalle,
          servicio_data:procedimientos_cod_servicio_fkey (
            codigo,
            descripcion,
            grupo_servicio:cod_grupo_servicio (
              codigo,
              descripcion
            )
          ),
          cups_data:procedimientos_cups_fkey (
            cups,
            descripcion,
            categoria:categorias_rips (
              codigo,
              descripcion
            )
          ),
          tarifas:tarifas_id_servicio_fkey (
            id,
            entidad,
            precio,
            nota
          )
        `,
      )
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching procedimiento by id:", {
        procedimientosError: error,
      });
      return null;
    }

    return data as unknown as ProcedimientoRecord;
  },

  async getProcedimientos(
    filters: ProcedimientoFilters,
    page: number,
    pageSize: number,
  ): Promise<ProcedimientoListResponse> {
    const pageStart = page * pageSize;
    const pageEnd = pageStart + pageSize - 1;

    let procedureIdsForEntityFilter: string[] | null = null;

    if (filters.entidad.trim().length > 0 && filters.entidad !== "__all__") {
      const { data: procedimientoIdsPorEntidad, error: idError } = await supabase
        .schema("servicios_salud")
        .from("tarifas")
        .select("id_servicio")
        .eq("entidad", filters.entidad);

      if (idError) {
        console.error("Error al buscar IDs de procedimientos por entidad:", {
          procedimientosError: idError,
        });
        return { items: [], total: 0 };
      }

      procedureIdsForEntityFilter = Array.from(
        new Set(
          (procedimientoIdsPorEntidad ?? []).map((item) => item.id_servicio as string),
        ),
      );

      if (procedureIdsForEntityFilter.length === 0) {
        return { items: [], total: 0 };
      }
    }

    let query = supabase
      .schema("servicios_salud")
      .from("procedimientos")
      .select(
        `
          id,
          nombre_interno,
          codigo_interno,
          detalle,
          esta_activo,
          servicio_data:procedimientos_cod_servicio_fkey (
            codigo,
            descripcion,
            grupo_servicio:cod_grupo_servicio (
              codigo,
              descripcion
            )
          ),
          cups_data:procedimientos_cups_fkey (
            cups,
            descripcion,
            categoria:categorias_rips (
              codigo,
              descripcion
            )
          ),
          tarifas:tarifas_id_servicio_fkey (
            id,
            entidad,
            precio,
            nota
          )
        `,
        { count: "exact" },
      )
      .order("nombre_interno", { ascending: true });

    const search = filters.search.trim();
    if (search.length > 0) {
      query = query.or(
        `codigo_interno.ilike.%${search}%,nombre_interno.ilike.%${search}%`,
      );
    }

    if (filters.servicio.trim().length > 0 && filters.servicio !== "__all__") {
      query = query.eq("cod_servicio", filters.servicio);
    }

    if (procedureIdsForEntityFilter) {
      query = query.in("id", procedureIdsForEntityFilter);
    }

    const { data, error, count } = await query.range(pageStart, pageEnd);

    if (error) {
      console.error("Error fetching procedimientos:", {
        procedimientosError: error,
      });
      return { items: [], total: 0 };
    }

    return {
      items: (data ?? []) as unknown as ProcedimientoRecord[],
      total: count ?? 0,
    };
  },

  async getServiciosHabilitados(): Promise<ServicioHabilitado[]> {
    const { data, error } = await supabase
      .schema("servicios_salud")
      .from("servicios_habilitados")
      .select(
        `
          codigo,
          descripcion,
          cod_grupo_servicio,
          grupo_servicio:grupos_servicios (
            codigo,
            descripcion
          )
        `,
      )
      .order("descripcion", { ascending: true });

    if (error) {
      console.error("Error fetching servicios habilitados:", {
        procedimientosError: error,
      });
      return [];
    }

    return (data ?? []) as ServicioHabilitado[];
  },

  async getCupsByServicio(codServicio: string): Promise<CupsOption[]> {
    const { data, error } = await supabase
      .schema("servicios_salud")
      .from("cups")
      .select(
        `
          cups,
          descripcion,
          categoria_rips,
          cod_servicio,
          categoria:categorias_rips (
            codigo,
            descripcion
          )
        `,
      )
      .eq("cod_servicio", codServicio)
      .order("cups", { ascending: true });

    if (error) {
      console.error("Error fetching cups by servicio:", {
        procedimientosError: error,
      });
      return [];
    }

    return (data ?? []) as CupsOption[];
  },

  async getCupsCatalog(): Promise<CupsOption[]> {
    const { data, error } = await supabase
      .schema("servicios_salud")
      .from("cups")
      .select(
        `
          cups,
          descripcion,
          categoria_rips,
          cod_servicio,
          categoria:categorias_rips (
            codigo,
            descripcion
          )
        `,
      )
      .order("cups", { ascending: true });

    if (error) {
      console.error("Error fetching cups catalog:", {
        procedimientosError: error,
      });
      return [];
    }

    return (data ?? []) as CupsOption[];
  },

  async getCategoriasRips(): Promise<CategoriaRips[]> {
    const { data, error } = await supabase
      .schema("servicios_salud")
      .from("categorias_rips")
      .select("codigo, descripcion")
      .order("descripcion", { ascending: true });

    if (error) {
      console.error("Error fetching categorias rips:", {
        procedimientosError: error,
      });
      return [];
    }

    return (data ?? []) as CategoriaRips[];
  },

  async saveCup(values: CupFormValues, originalCup?: number): Promise<void> {
    const payload = {
      cups: Number(values.cups),
      descripcion: values.descripcion.trim(),
      categoria: values.categoria,
    };

    if (originalCup !== undefined) {
      const { error } = await supabase
        .schema("servicios_salud")
        .from("cups")
        .update(payload)
        .eq("cups", originalCup);

      if (error) {
        throw error;
      }

      return;
    }

    const { error } = await supabase
      .schema("servicios_salud")
      .from("cups")
      .insert(payload);

    if (error) {
      throw error;
    }
  },

  async deleteCup(cups: number): Promise<void> {
    const { error } = await supabase
      .schema("servicios_salud")
      .from("cups")
      .delete()
      .eq("cups", cups);

    if (error) {
      throw error;
    }
  },

  async getEntidades(): Promise<EntidadOption[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("entidades")
      .select("id, razon_social, cobertura:cod_cobertura_salud(descripcion)")
      .order("razon_social", { ascending: true });

    if (error) {
      console.error("Error fetching entidades:", {
        procedimientosError: error,
      });
      return [];
    }

    return (data ?? []).map((entidad) => ({
      id: entidad.id as string,
      razon_social: entidad.razon_social as string,
      sigla: getEntidadSigla(String(entidad.razon_social ?? "ENTIDAD")),
      cobertura: Array.isArray(entidad.cobertura) ? entidad.cobertura[0] : entidad.cobertura ?? null,
    }));
  },

  async saveProcedimiento(
    values: ProcedimientoFormValues,
    procedimientoId?: string,
  ): Promise<string> {
    const payload = {
      codigo_interno: values.codigo_interno.trim(),
      nombre_interno: values.nombre_interno.trim(),
      detalle: values.detalle.trim() || null,
      tiene_sesiones: values.tiene_sesiones ?? false,
      cod_servicio: values.cod_servicio,
      cups: values.cups,
    };

    let savedId = procedimientoId;

    if (procedimientoId) {
      const { error } = await supabase
        .schema("servicios_salud")
        .from("procedimientos")
        .update(payload)
        .eq("id", procedimientoId);

      if (error) {
        throw error;
      }

      savedId = procedimientoId;
    } else {
      const { data, error } = await supabase
        .schema("servicios_salud")
        .from("procedimientos")
        .insert(payload)
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      savedId = data.id as string;
    }

    if (!savedId) {
      throw new Error("No se pudo identificar el procedimiento guardado");
    }

    await this.syncTarifas(savedId, values.tarifas);

    return savedId;
  },

  async syncTarifas(
    procedimientoId: string,
    tarifas: TarifaDraft[],
  ): Promise<void> {
    const { error: deleteError } = await supabase
      .schema("servicios_salud")
      .from("tarifas")
      .delete()
      .eq("id_servicio", procedimientoId);

    if (deleteError) {
      throw deleteError;
    }

    if (tarifas.length > 0) {
      const tarifasToInsert: Array<{
        entidad: string;
        precio: number;
        nota: string | null;
        id_servicio: string;
      }> = tarifas.map((tarifa: TarifaDraft) => ({
        entidad: tarifa.entidadId,
        precio: tarifa.precio,
        nota: tarifa?.nota?.trim() || null,
        id_servicio: procedimientoId,
      }));

      const { error: insertTarifasError } = await supabase
        .schema("servicios_salud")
        .from("tarifas")
        .insert(tarifasToInsert);

      if (insertTarifasError) {
        throw insertTarifasError;
      }
    }
  },

  async toggleProcedimientoActivo(
    procedimientoId: string,
    activo: boolean,
  ): Promise<void> {
    const { error } = await supabase
      .schema("servicios_salud")
      .from("procedimientos")
      .update({ esta_activo: activo })
      .eq("id", procedimientoId);

    if (error) {
      throw error;
    }
  },
};

export type ProcedimientoListFilters = ProcedimientoFilters;
