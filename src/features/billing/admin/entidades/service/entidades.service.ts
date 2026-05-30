import { supabase } from "@/shared/lib/supabase/client";
import type {
  Entidad,
  EntidadListResponse,
  TipoUsuario,
  ResponsabilidadTributaria,
  Municipio,
  ZonaTerritorial,
  Departamento,
} from "../types/entidades.types";

export const entidadesService = {
  // ─── Obtener datos para formularios ─────────────────────────────────────
  
  async getTiposUsuario(): Promise<TipoUsuario[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("tipo_usuario")
      .select("cod, descripcion")
      .order("descripcion", { ascending: true });

    if (error) {
      console.error("Error fetching tipos de usuario:", error);
      return [];
    }

    return (data ?? []) as TipoUsuario[];
  },

  async getDepartamentos(): Promise<Departamento[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("departamento")
      .select(
        `
        codigo,
        nombre,
        municipio(cod, nombre, cod_departamento)
        `
      )
      .order("nombre", { ascending: true });

    if (error) {
      console.error("Error fetching departamentos:", error);
      return [];
    }

    return (data ?? []).map((dept: any) => ({
      codigo: dept.codigo,
      nombre: dept.nombre,
      municipios: Array.isArray(dept.municipio) ? dept.municipio : [dept.municipio],
    })) as Departamento[];
  },

  async getMunicipios(): Promise<Municipio[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("municipio")
      .select("cod, nombre, cod_departamento")
      .order("nombre", { ascending: true });

    if (error) {
      console.error("Error fetching municipios:", error);
      return [];
    }

    return (data ?? []) as Municipio[];
  },

  async getZonasTerritoriales(): Promise<ZonaTerritorial[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("zonas_territoriales")
      .select("cod, descripcion")
      .order("descripcion", { ascending: true });

    if (error) {
      console.error("Error fetching zonas territoriales:", error);
      return [];
    }

    return (data ?? []) as ZonaTerritorial[];
  },

  async getResponsabilidadesTributarias(): Promise<ResponsabilidadTributaria[]> {
    const { data, error } = await supabase
      .schema("facturacion")
      .from("tipo_responsabilidad_tributaria")
      .select("codigo, descripcion")
      .order("descripcion", { ascending: true });

    if (error) {
      console.error("Error fetching responsabilidades tributarias:", error);
      return [];
    }

    return (data ?? []) as ResponsabilidadTributaria[];
  },

  // ─── CRUD de Entidades ─────────────────────────────────────────────────

  async getEntidades(page: number, pageSize: number): Promise<EntidadListResponse> {
    const pageStart = page * pageSize;
    const pageEnd = pageStart + pageSize - 1;

    const { data, error, count } = await supabase
      .schema("core")
      .from("entidades")
      .select(
        `
          id,
          num_identificacion,
          digito_verificacion,
          razon_social,
          id_tipo_usuario,
          cod_responsabilidad_tributaria,
          tipo_facturacion,
          esta_activo,
          id_direccion,
          id_contacto,
          tipo_usuario:id_tipo_usuario(cod, descripcion),
          direccion:id_direccion(cod_municipio, cod_zona_territorial, detalle, barrio),
          contacto:id_contacto(email, telefono)
        `,
        { count: "exact" },
      )
      .neq("razon_social", "PARTICULAR")
      .order("razon_social", { ascending: true })
      .range(pageStart, pageEnd);

    if (error) {
      console.error("Error fetching entidades:", error);
      return { items: [], total: 0 };
    }

    const entidades: Entidad[] = (data ?? []).map((item: any) => ({
      id: item.id,
      num_identificacion: item.num_identificacion,
      digito_verificacion: item.digito_verificacion,
      razon_social: item.razon_social,
      id_tipo_usuario: item.id_tipo_usuario,
      cod_responsabilidad_tributaria: item.cod_responsabilidad_tributaria,
      tipo_facturacion: item.tipo_facturacion,
      esta_activo: item.esta_activo,
      id_direccion: item.id_direccion,
      id_contacto: item.id_contacto,
      tipo_usuario: Array.isArray(item.tipo_usuario) ? item.tipo_usuario[0] : item.tipo_usuario,
      direccion: Array.isArray(item.direccion) ? item.direccion[0] : item.direccion,
      contacto: Array.isArray(item.contacto) ? item.contacto[0] : item.contacto,
    }));

    return {
      items: entidades,
      total: count ?? 0,
    };
  },

  async getEntidadById(entidadId: string): Promise<Entidad | null> {
    const { data, error } = await supabase
      .schema("core")
      .from("entidades")
      .select(
        `
          id,
          num_identificacion,
          digito_verificacion,
          razon_social,
          id_tipo_usuario,
          cod_responsabilidad_tributaria,
          tipo_facturacion,
          esta_activo,
          id_direccion,
          id_contacto,
          tipo_usuario:id_tipo_usuario(cod, descripcion),
          direccion:id_direccion(cod_municipio, cod_zona_territorial, detalle, barrio),
          contacto:id_contacto(email, telefono)
        `,
      )
      .eq("id", entidadId)
      .single();

    if (error) {
      console.error("Error fetching entidad by id:", error);
      return null;
    }

    return {
      id: data.id,
      num_identificacion: data.num_identificacion,
      digito_verificacion: data.digito_verificacion,
      razon_social: data.razon_social,
      id_tipo_usuario: data.id_tipo_usuario,
      cod_responsabilidad_tributaria: data.cod_responsabilidad_tributaria,
      tipo_facturacion: data.tipo_facturacion,
      esta_activo: data.esta_activo,
      id_direccion: data.id_direccion,
      id_contacto: data.id_contacto,
      tipo_usuario: Array.isArray(data.tipo_usuario) ? data.tipo_usuario[0] : data.tipo_usuario,
      direccion: Array.isArray(data.direccion) ? data.direccion[0] : data.direccion,
      contacto: Array.isArray(data.contacto) ? data.contacto[0] : data.contacto,
    };
  },

  // ─── Crear datos relacionados ───────────────────────────────────────────

  async createContacto(contacto: {
    email?: string;
    telefono?: string;
  }): Promise<string | null> {
    // Trimear valores primero
    const trimmedContacto = {
      email: contacto.email?.trim(),
      telefono: contacto.telefono?.trim(),
    };

    // Filtrar vacíos
    const payload = Object.fromEntries(
      Object.entries(trimmedContacto).filter(([, value]) => value !== undefined && value !== ""),
    );

    if (Object.keys(payload).length === 0) {
      return null;
    }

    const { data, error } = await supabase
      .schema("core")
      .from("contacto")
      .insert(payload)
      .select("id")
      .single();

    if (error) {
      console.error("Error creating contacto:", error);
      throw error;
    }

    return data?.id ?? null;
  },

  async createDireccion(direccion: {
    cod_municipio?: string;
    cod_zona_territorial?: string;
    detalle?: string;
    barrio?: string;
  }): Promise<string | null> {
    // Trimear valores primero
    const trimmedDireccion = {
      cod_municipio: direccion.cod_municipio?.trim(),
      cod_zona_territorial: direccion.cod_zona_territorial?.trim(),
      detalle: direccion.detalle?.trim(),
      barrio: direccion.barrio?.trim(),
    };

    // Filtrar vacíos
    const payload = Object.fromEntries(
      Object.entries(trimmedDireccion).filter(([, value]) => value !== undefined && value !== ""),
    );

    if (!payload.cod_municipio) {
      return null;
    }

    const { data, error } = await supabase
      .schema("core")
      .from("direccion")
      .insert(payload)
      .select("id")
      .single();

    if (error) {
      console.error("Error creating direccion:", error);
      throw error;
    }

    return data?.id ?? null;
  },

  // ─── Crear entidad ─────────────────────────────────────────────────────

  async createEntidad(values: {
    num_identificacion: string;
    digito_verificacion?: string;
    razon_social: string;
    id_tipo_usuario?: string | null;
    cod_responsabilidad_tributaria?: string | null;
    tipo_facturacion: "POR_SESION" | "ACUMULADO";
    id_direccion?: string | null;
    id_contacto?: string | null;
  }): Promise<string> {
    const payload = {
      num_identificacion: values.num_identificacion.trim(),
      digito_verificacion: values.digito_verificacion?.trim() ?? null,
      razon_social: values.razon_social.trim(),
      id_tipo_usuario: values.id_tipo_usuario || null,
      cod_responsabilidad_tributaria: values.cod_responsabilidad_tributaria || null,
      tipo_facturacion: values.tipo_facturacion,
      id_direccion: values.id_direccion || null,
      id_contacto: values.id_contacto || null,
    };

    const { data, error } = await supabase
      .schema("core")
      .from("entidades")
      .insert(payload)
      .select("id")
      .single();

    if (error) {
      console.error("Error creating entidad:", error);
      throw error;
    }

    return data?.id ?? "";
  },

  // ─── Actualizar entidad ────────────────────────────────────────────────

  async updateEntidad(
    entidadId: string,
    updates: {
      num_identificacion?: string;
      digito_verificacion?: string;
      razon_social?: string;
      id_tipo_usuario?: string | null;
      cod_responsabilidad_tributaria?: string | null;
      tipo_facturacion?: "POR_SESION" | "ACUMULADO";
      id_direccion?: string | null;
      id_contacto?: string | null;
    },
  ): Promise<void> {
    const payload: any = {};

    if (updates.num_identificacion !== undefined) {
      payload.num_identificacion = updates.num_identificacion.trim();
    }
    if (updates.digito_verificacion !== undefined) {
      payload.digito_verificacion = updates.digito_verificacion?.trim() ?? null;
    }
    if (updates.razon_social !== undefined) {
      payload.razon_social = updates.razon_social.trim();
    }
    if (updates.id_tipo_usuario !== undefined) {
      payload.id_tipo_usuario = updates.id_tipo_usuario || null;
    }
    if (updates.cod_responsabilidad_tributaria !== undefined) {
      payload.cod_responsabilidad_tributaria = updates.cod_responsabilidad_tributaria || null;
    }
    if (updates.tipo_facturacion !== undefined) {
      payload.tipo_facturacion = updates.tipo_facturacion;
    }
    if (updates.id_direccion !== undefined) {
      payload.id_direccion = updates.id_direccion || null;
    }
    if (updates.id_contacto !== undefined) {
      payload.id_contacto = updates.id_contacto || null;
    }

    const { error } = await supabase
      .schema("core")
      .from("entidades")
      .update(payload)
      .eq("id", entidadId);

    if (error) {
      console.error("Error updating entidad:", error);
      throw error;
    }
  },

  // ─── Activar / desactivar entidad ──────────────────────────────────────

  async toggleEntidadActivo(entidadId: string, activo: boolean): Promise<void> {
    const { error } = await supabase
      .schema("core")
      .from("entidades")
      .update({ esta_activo: activo })
      .eq("id", entidadId);

    if (error) {
      console.error("Error toggling entidad activo:", error);
      throw error;
    }
  },

  async updateContacto(
    contactoId: string,
    values: { email?: string; telefono?: string },
  ): Promise<void> {
    const trimmedValues = {
      email: values.email?.trim(),
      telefono: values.telefono?.trim(),
    };
    const payload = Object.fromEntries(
      Object.entries(trimmedValues).filter(([, value]) => value !== undefined && value !== ""),
    );
    if (Object.keys(payload).length === 0) return;

    const { error } = await supabase
      .schema("core")
      .from("contacto")
      .update(payload)
      .eq("id", contactoId);

    if (error) {
      console.error("Error updating contacto:", error);
      throw error;
    }
  },

  async updateDireccion(
    direccionId: string,
    values: {
      cod_municipio?: string;
      cod_zona_territorial?: string;
      detalle?: string;
      barrio?: string;
    },
  ): Promise<void> {
    const trimmedValues = {
      cod_municipio: values.cod_municipio?.trim(),
      cod_zona_territorial: values.cod_zona_territorial?.trim(),
      detalle: values.detalle?.trim(),
      barrio: values.barrio?.trim(),
    };
    const payload = Object.fromEntries(
      Object.entries(trimmedValues).filter(([, value]) => value !== undefined && value !== ""),
    );
    if (Object.keys(payload).length === 0) return;

    const { error } = await supabase
      .schema("core")
      .from("direccion")
      .update(payload)
      .eq("id", direccionId);

    if (error) {
      console.error("Error updating direccion:", error);
      throw error;
    }
  },
};
