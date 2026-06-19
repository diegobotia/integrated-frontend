"use server";

import { entidadesService } from "../service/entidades.service";

export async function createEntidadAction(params: {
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
  const numId = params.num_identificacion.trim();
  const razonSocial = params.razon_social.trim();

  if (!numId) throw new Error("Número de identificación es requerido");
  if (!razonSocial) throw new Error("Razón social es requerida");

  try {
    // Crear contacto si hay datos
    let contactoId: string | null = null;
    if (params.email || params.telefono) {
      try {
        contactoId = await entidadesService.createContacto({
          email: params.email?.trim(),
          telefono: params.telefono?.trim(),
        });
      } catch (error: any) {
        // Detectar error de email duplicado
        if (error?.code === "23505" && error?.message?.includes("contacto_email_key")) {
          throw new Error("El email ingresado ya existe en otro contacto. Por favor, utiliza un email diferente.");
        }
        throw error;
      }
    }

    // Crear dirección si hay municipio
    let direccionId: string | null = null;
    if (params.cod_municipio) {
      direccionId = await entidadesService.createDireccion({
        cod_municipio: params.cod_municipio,
        cod_zona_territorial: params.cod_zona_territorial?.trim(),
        detalle: params.detalle?.trim(),
        barrio: params.barrio?.trim(),
      });
    }

    // Crear entidad con referencias
    const entidadId = await entidadesService.createEntidad({
      num_identificacion: numId,
      digito_verificacion: params.digito_verificacion?.trim(),
      razon_social: razonSocial,
      id_tipo_usuario: params.id_tipo_usuario,
      cod_responsabilidad_tributaria: params.cod_responsabilidad_tributaria,
      tipo_facturacion: params.tipo_facturacion,
      id_direccion: direccionId,
      id_contacto: contactoId,
    });

    return entidadId;
  } catch (error) {
    console.error("Error creating entidad:", error);
    throw error;
  }
}

export async function updateEntidadAction(params: {
  entidadId: string;
  num_identificacion?: string;
  digito_verificacion?: string;
  razon_social?: string;
  id_tipo_usuario?: string;
  cod_responsabilidad_tributaria?: string;
  tipo_facturacion?: "POR_SESION" | "ACUMULADO";
  // Dirección
  id_direccion?: string | null;
  cod_municipio?: string;
  cod_zona_territorial?: string;
  detalle?: string;
  barrio?: string;
  // Contacto
  id_contacto?: string | null;
  email?: string;
  telefono?: string;
}): Promise<void> {
  const entidadId = params.entidadId.trim();

  if (!entidadId) throw new Error("ID de entidad es requerido");

  try {
    // Actualizar o crear contacto
    let contactoId = params.id_contacto ?? null;
    if (params.email || params.telefono) {
      if (contactoId) {
        await entidadesService.updateContacto(contactoId, {
          email: params.email?.trim(),
          telefono: params.telefono?.trim(),
        });
      } else {
        contactoId = await entidadesService.createContacto({
          email: params.email?.trim(),
          telefono: params.telefono?.trim(),
        });
      }
    }

    // Actualizar o crear dirección
    let direccionId = params.id_direccion ?? null;
    if (params.cod_municipio) {
      if (direccionId) {
        await entidadesService.updateDireccion(direccionId, {
          cod_municipio: params.cod_municipio,
          cod_zona_territorial: params.cod_zona_territorial?.trim(),
          detalle: params.detalle?.trim(),
          barrio: params.barrio?.trim(),
        });
      } else {
        direccionId = await entidadesService.createDireccion({
          cod_municipio: params.cod_municipio,
          cod_zona_territorial: params.cod_zona_territorial?.trim(),
          detalle: params.detalle?.trim(),
          barrio: params.barrio?.trim(),
        });
      }
    }

    await entidadesService.updateEntidad(entidadId, {
      num_identificacion: params.num_identificacion?.trim(),
      digito_verificacion: params.digito_verificacion?.trim(),
      razon_social: params.razon_social?.trim(),
      id_tipo_usuario: params.id_tipo_usuario,
      cod_responsabilidad_tributaria: params.cod_responsabilidad_tributaria,
      tipo_facturacion: params.tipo_facturacion,
      id_direccion: direccionId,
      id_contacto: contactoId,
    });
  } catch (error) {
    console.error("Error updating entidad:", error);
    throw error;
  }
}

export async function toggleEntidadActivoAction(
  entidadId: string,
  activo: boolean,
): Promise<void> {
  const id = entidadId.trim();

  if (!id) throw new Error("ID de entidad es requerido");

  try {
    await entidadesService.toggleEntidadActivo(id, activo);
  } catch (error) {
    console.error("Error toggling entidad activo:", error);
    throw error;
  }
}
