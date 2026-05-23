import type {
  AdmissionFormData,
  AppointmentSummary,
  MedicalAccount,
} from "@/features/billing/admission/types/admission-context.types";
import { supabase } from "@/shared/lib/supabase/client";
import { apiClient } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import { PacienteFull } from "@/shared/types/medicalAttention";

export interface AdmissionSubmitResponse {
  admissionId: string;
  status: string;
  createdAt: string;
  invoiceError?: string;
}

export type AdmissionSubmitRequest = {
  formData: AdmissionFormData;
  selectedMedicalAccountId?: string | null;
  accountDecision?: "reuse" | "new" | null;
  selectedAppointmentId?: string | null;
};

type AuthorizationRecord = {
  id: string;
  num_autorizacion: string;
};

type PatientRefRecord = {
  id: string;
  id_contacto: string | null;
  id_direccion: string | null;
};



export type MedicalAccountForReuse = {
  entidad: { id: string; razon_social: string } | null;
  autorizacion: {
    id: string;
    num_autorizacion: string;
    cantidad_autorizada: number;
    cantidad_utilizada: number;
  } | null;
  procedimiento: {
    id_procedimiento: string;
    cantidad: number;
    codigo_interno: string;
    nombre_interno: string;
    cod_servicio: string;
    desc_servicio: string;
    tiene_sesiones: boolean;
  } | null;
};

export type ContactoPacienteOption = {
  id: string;
  nombres: string;
  telefono: string;
  parentescoNombre: string;
  id_parentesco: string;
};

const MEDICAL_ACCOUNT_STATUS_OPEN = "abierta" as const;
const MEDICAL_ACCOUNT_STATUS_CLOSED = "cerrada" as const;

async function getEntityTipoFacturacion(entityId: string): Promise<"POR_SESION" | "ACUMULADO"> {
  const { data, error } = await supabase
    .schema("core")
    .from("entidades")
    .select("tipo_facturacion")
    .eq("id", entityId)
    .single();

  if (error || !data) {
    return "ACUMULADO";
  }

  return data.tipo_facturacion as "POR_SESION" | "ACUMULADO";
}

async function emitirFactura(params: {
  cuentaMedicaId: string;
  codMedioPago: number;
  idBanco: string | null;
  referencia: string | null;
  valor: number | null;
  urlComprobante: string | null;
  nota: string;
  esRecaudo: boolean;
}): Promise<string | null> {
  const endpoint = params.esRecaudo
    ? ENDPOINTS.invoices.recaudo
    : ENDPOINTS.invoices.emitir;

  const payload = {
    cuentaMedicaId: params.cuentaMedicaId,
    pago: {
      codMedioPago: params.codMedioPago,
      idBanco: params.idBanco,
      referencia: params.referencia,
      valor: params.valor,
      urlComprobante: params.urlComprobante,
    },
    nota: params.nota,
  };

  try {
    await apiClient(endpoint, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return null;
  } catch (err: any) {
    const message = err?.message || "Error desconocido";
    console.error("Error al emitir factura:", err);
    return message;
  }
}

const createUuid = (): string => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  throw new Error("No se pudo generar un UUID.");
};

const getTodayDate = () => new Date().toISOString().slice(0, 10);

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user?.id) {
    throw new Error("No se pudo obtener el usuario autenticado.");
  }

  return data.user.id;
}

async function getPatientReferences(patientId: string): Promise<PatientRefRecord | null> {
  const { data, error } = await supabase
    .schema("core")
    .from("pacientes")
    .select("id, id_contacto, id_direccion")
    .eq("id", patientId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching patient references:", error);
    return null;
  }

  return data as PatientRefRecord | null;
}

async function linkAppointmentToAdmission(params: {
  appointmentId: string;
  admissionId: string;
  linkedBy: string;
  notes?: string | null;
}) {
  const { error } = await supabase
    .schema("core")
    .from("appointment_admissions")
    .insert({
      appointment_id: params.appointmentId,
      admission_id: params.admissionId,
      linked_by: params.linkedBy,
      notes: params.notes ?? null,
    });

  if (error) {
    throw new Error("No se pudo vincular la cita con la admisión.");
  }
}

async function createContacto(email: string, telefono: string): Promise<string> {
  const { data, error } = await supabase
    .schema("core")
    .from("contacto")
    .insert({
      email: email || null,
      telefono: telefono || null,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("No se pudo crear el contacto.");
  }

  return data.id as string;
}

async function updateContacto(contactoId: string, email: string, telefono: string) {
  const { error } = await supabase
    .schema("core")
    .from("contacto")
    .update({
      email: email || null,
      telefono: telefono || null,
    })
    .eq("id", contactoId);

  if (error) {
    throw new Error("No se pudo actualizar el contacto.");
  }
}

async function createDireccion(
  codMunicipio: string,
  codZonaTerritorial: string,
  detalle: string,
  barrio: string,
): Promise<string> {
  const { data, error } = await supabase
    .schema("core")
    .from("direccion")
    .insert({
      cod_municipio: codMunicipio,
      cod_zona_territorial: codZonaTerritorial,
      detalle,
      barrio,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("No se pudo crear la dirección.");
  }

  return data.id as string;
}

async function updateDireccion(
  direccionId: string,
  codMunicipio: string,
  codZonaTerritorial: string,
  detalle: string,
  barrio: string,
) {
  const { error } = await supabase
    .schema("core")
    .from("direccion")
    .update({
      cod_municipio: codMunicipio,
      cod_zona_territorial: codZonaTerritorial,
      detalle,
      barrio,
    })
    .eq("id", direccionId);

  if (error) {
    throw new Error("No se pudo actualizar la dirección.");
  }
}

async function createPaciente(formData: AdmissionFormData, contactoId: string, direccionId: string): Promise<string> {
  const personal = formData.formularioPacienteData;
  const { data, error } = await supabase
    .schema("core")
    .from("pacientes")
    .insert({
      nombres: personal.nombres,
      apellidos: personal.apellidos,
      num_identificacion: personal.documento,
      cod_tipo_identificacion: personal.tipoIdentificacion,
      fecha_nacimiento: personal.fechaNacimiento || null,
      id_genero: personal.genero,
      id_estado_civil: personal.estadoCivil,
      id_ocupacion: personal.ocupacion,
      id_direccion: direccionId,
      id_contacto: contactoId,
      id_grupo_sanguineo: personal.grupoSanguineo,
      id_escolaridad: personal.escolaridad,
      estrato: personal.estrato,
      id_pais_origen: personal.paisOrigen,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("No se pudo crear el paciente.");
  }

  return data.id as string;
}

async function updatePaciente(
  patientId: string,
  formData: AdmissionFormData,
  contactoId: string,
  direccionId: string,
) {
  const personal = formData.formularioPacienteData;
  const { error } = await supabase
    .schema("core")
    .from("pacientes")
    .update({
      nombres: personal.nombres,
      apellidos: personal.apellidos,
      num_identificacion: personal.documento,
      cod_tipo_identificacion: personal.tipoIdentificacion,
      fecha_nacimiento: personal.fechaNacimiento || null,
      id_genero: personal.genero,
      id_estado_civil: personal.estadoCivil,
      id_ocupacion: personal.ocupacion,
      id_direccion: direccionId,
      id_contacto: contactoId,
      id_grupo_sanguineo: personal.grupoSanguineo,
      id_escolaridad: personal.escolaridad,
      estrato: personal.estrato,
      id_pais_origen: personal.paisOrigen,
    })
    .eq("id", patientId);

  if (error) {
    throw new Error("No se pudo actualizar el paciente.");
  }
}

async function resolvePacienteId(formData: AdmissionFormData): Promise<string> {
  const personal = formData.formularioPacienteData;
  const existingId = formData.pacienteId;

  if (!existingId) {
    const contactoId = await createContacto(personal.correo, personal.telefono);
    const direccionId = await createDireccion(
      personal.municipio,
      personal.codZonaTerritorial,
      personal.detalles,
      personal.barrio,
    );
    return await createPaciente(formData, contactoId, direccionId);
  }

  const refs = await getPatientReferences(existingId);
  const contactoId = refs?.id_contacto || (await createContacto(personal.correo, personal.telefono));
  const direccionId = refs?.id_direccion || (await createDireccion(
    personal.municipio,
    personal.codZonaTerritorial,
    personal.detalles,
    personal.barrio,
  ));

  if (refs?.id_contacto) {
    await updateContacto(contactoId, personal.correo, personal.telefono);
  }

  if (refs?.id_direccion) {
    await updateDireccion(
      direccionId,
      personal.municipio,
      personal.codZonaTerritorial,
      personal.detalles,
      personal.barrio,
    );
  }

  await updatePaciente(existingId, formData, contactoId, direccionId);
  return existingId;
}

async function resolveAuthorizationId(
  formData: AdmissionFormData,
): Promise<string | null> {
  const requisitos = formData.formularioPacienteRequisitosMedicosData;
  const numAutorizacion = requisitos.numAutorizacion.trim();

  if (!numAutorizacion) return null;

  const { data, error } = await supabase
    .schema("core")
    .from("autorizaciones")
    .select("id, num_autorizacion")
    .eq("num_autorizacion", numAutorizacion)
    .eq("id_entidad", requisitos.entidad)
    .maybeSingle();

  if (error) {
    throw new Error("No se pudo consultar la autorización.");
  }

  if (data?.id) return (data as AuthorizationRecord).id;

  const cantidad = requisitos.tieneSesiones
    ? requisitos.cantidadSesiones || 1
    : 1;

  const { data: created, error: createError } = await supabase
    .schema("core")
    .from("autorizaciones")
    .insert({
      num_autorizacion: numAutorizacion,
      servicio_autorizado: requisitos.codigo_cups,
      cantidad_autorizada: cantidad,
      cantidad_utilizada: 0,
      id_entidad: requisitos.entidad,
    })
    .select("id")
    .single();

  if (createError) {
    throw new Error("No se pudo crear la autorización.");
  }

  return created.id as string;
}

async function createMedicalAccount(
  patientId: string,
  entidadId: string,
  authorizationId: string | null,
  recaudoId: string | null,
  openedBy: string,
  estado: string,
  sedeId: string | null,
): Promise<string> {
  const { data, error } = await supabase
    .schema("core")
    .from("cuentas_medicas")
    .insert({
      id_paciente: patientId,
      id_entidad: entidadId,
      id_autorizacion: authorizationId,
      id_recaudo: recaudoId,
      fecha_apertura: getTodayDate(),
      abierta_por: openedBy,
      estado,
      id_sede: sedeId ? Number(sedeId) : null,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("No se pudo crear la cuenta médica.");
  }

  return data.id as string;
}

async function createConceptoRecaudo(
  tipoRecaudo: string,
  valor: number | null,
): Promise<string> {
  const { data, error } = await supabase
    .schema("core")
    .from("conceptos_recaudo")
    .insert({
      id: createUuid(),
      cod_tipo_recaudo: tipoRecaudo,
      valor: valor ?? null,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("No se pudo crear el concepto de recaudo.");
  }

  return data.id as string;
}

async function createAdmissionRecord(
  formData: AdmissionFormData,
  patientId: string,
  entidadId: string,
  authorizationId: string | null,
  admittedBy: string,
  idContactoPaciente: string | null,
): Promise<string> {
  const requisitos = formData.formularioPacienteRequisitosMedicosData;

  const { data, error } = await supabase
    .schema("core")
    .from("admisiones")
    .insert({
      id_paciente: patientId,
      id_entidad: entidadId || null,
      fecha_admision: getTodayDate(),
      autorizacion: authorizationId,
      tiene_consentimiento: requisitos.tieneConsentimiento,
      admitido_por: admittedBy,
      id_contacto_paciente: idContactoPaciente,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("No se pudo crear la admisión.");
  }

  return data.id as string;
}

async function createContactoPacienteRecord(params: {
  patientId: string;
  id_parentesco: string;
  nombre: string;
  telefono: string;
}): Promise<string> {
  const { data, error } = await supabase
    .schema("core")
    .from("contactos_paciente")
    .insert({
      id_paciente: params.patientId,
      id_parentesco: params.id_parentesco,
      nombre: params.nombre,
      telefono: params.telefono || null,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("No se pudo crear el contacto del paciente.");
  }

  return data.id as string;
}

async function createAccountItem(
  accountId: string,
  admissionId: string,
  idProcedimiento: string | null,
  cantidad: number,
  valorUnitario: number | null,
) {
  const { error } = await supabase
    .schema("core")
    .from("item_cuenta_medica")
    .insert({
      id_procedimiento: idProcedimiento,
      id_cuenta_medica: accountId,
      id_admision: admissionId,
      cantidad,
      valor_unitario: valorUnitario,
    });

  if (error) {
    throw new Error("No se pudo crear el item de cuenta médica.");
  }
}

async function updateAuthorizationUsage(
  authorizationId: string,
  sessionsToAdd: number,
) {
  const { data: current } = await supabase
    .schema("core")
    .from("autorizaciones")
    .select("cantidad_utilizada")
    .eq("id", authorizationId)
    .single();

  const newTotal = (current?.cantidad_utilizada ?? 0) + sessionsToAdd;

  const { error } = await supabase
    .schema("core")
    .from("autorizaciones")
    .update({ cantidad_utilizada: newTotal })
    .eq("id", authorizationId);

  if (error) {
    throw new Error("No se pudo actualizar la autorización.");
  }
}

async function closeMedicalAccount(accountId: string) {
  const { error } = await supabase
    .schema("core")
    .from("cuentas_medicas")
    .update({ estado: MEDICAL_ACCOUNT_STATUS_CLOSED })
    .eq("id", accountId);

  if (error) {
    throw new Error("No se pudo cerrar la cuenta médica.");
  }
}

export const admissionService = {
  async getPatientByDocument(
    documento: string,
    tipo_identificacion: string,
  ): Promise<PacienteFull[]> {
    const { data, error } = await supabase
      .schema("core")
      .from("pacientes")
      .select(
        `
        *,
        tipo_identificacion:cod_tipo_identificacion (
          codigo,
          descripcion,
          cod_rips
        ),
        direccion:id_direccion (
          municipio:cod_municipio (
            cod,
            nombre,
            departamento:cod_departamento (
              codigo,
              nombre
            )
          ),
          barrio,
          detalle,
          zona_territorial:cod_zona_territorial (
            cod,
            descripcion
          )
        ),
        genero:id_genero (id, descripcion),
        grupo_sanguineo:id_grupo_sanguineo (id, descripcion),
        estado_civil:id_estado_civil (id, descripcion),
        ocupacion:id_ocupacion (id, descripcion),
        escolaridad:id_escolaridad (id, descripcion),
        contacto:id_contacto (id, email, telefono),
        pais_origen:id_pais_origen (id, descripcion)
        `,
      )
      .eq("num_identificacion", documento)
      .eq("cod_tipo_identificacion", tipo_identificacion);

    if (error) {
      console.error(
        "Error fetching patient by document and tipo_identificacion:",
        {
          admisionError: error,
        },
      );
      return [];
    }

    return data;
  },

  async getEntityTipoFacturacion(entityId: string): Promise<"POR_SESION" | "ACUMULADO"> {
    return getEntityTipoFacturacion(entityId);
  },

  async getConfirmedAppointmentsByPatientId(params: {
    patientId: string;
    sedeId?: string | null;
  }): Promise<AppointmentSummary[]> {
    const { patientId, sedeId } = params;
    const sedeFilter = sedeId ? Number(sedeId) : null;

    const { data, error } = await supabase
      .schema("appointments")
      .rpc("get_confirmed_appointments_by_patient", {
        p_patient_id: patientId,
        p_sede_id: sedeFilter ?? null,
      });

    if (error) {
      console.error("Error fetching confirmed appointments:", error);
      return [];
    }

    return (data ?? []).map((row: any) => ({
      id: row.id,
      patient_id: row.patient_id,
      appointment_date: row.appointment_date,
      appointment_time: row.appointment_time,
      appointment_type: row.appointment_type,
      specialty: row.specialty ?? null,
      doctor_id: row.doctor_id,
      doctor_name: row.doctor_name ?? row.doctor_id,
      sede_id: row.sede_id,
      status: row.status,
    }));
  },

  async getOpenMedicalAccounts(params: {
    patientId: string;
    entityId?: string;
    authorizationId?: string | null;
  }): Promise<MedicalAccount[]> {
    const { patientId, entityId, authorizationId } = params;

    const { data, error } = await supabase
    .schema("facturacion")
    .rpc("get_open_medical_accounts", {
      p_patient_id: patientId,
      p_entity_id: entityId ?? null,
      p_authorization_id: authorizationId ?? null,
    });

    if (error) {
      console.error("Error fetching open medical accounts:", error);
      return [];
    }

    const normalized = (data ?? []).map((row: any) => ({
      id: row.id,
      id_paciente: row.id_paciente,
      id_entidad: row.id_entidad,
      id_autorizacion: row.id_autorizacion,
      fecha_apertura: row.fecha_apertura,
      estado: row.estado,
      entidad: row.entidad_id
        ? { id: row.entidad_id, razon_social: row.entidad_razon_social }
        : null,
      autorizacion: row.autorizacion_id
        ? {
            id: row.autorizacion_id,
            num_autorizacion: row.autorizacion_num,
            cantidad_autorizada: row.cantidad_autorizada ?? 0,
            cantidad_utilizada: row.cantidad_utilizada ?? 0,
          }
        : null,
    }));

    return normalized as MedicalAccount[];
  },

  async getTarifasPorEntidad(entidadId: string): Promise<any[]> {
    const { data, error } = await supabase
      .schema("servicios_salud")
      .from("tarifas")
      .select(
        `
      id,
      precio,
      nota,
      entidad,
      procedimiento:tarifas_id_servicio_fkey (
        id,
        nombre_interno,
        codigo_interno,
        detalle,
        tiene_sesiones,
        esta_activo,
        servicio:procedimientos_cod_servicio_fkey (
          codigo,
          descripcion
        )
      )
    `,
      )
      .eq("entidad", entidadId);

    if (error) {
      console.error("Error fetching tarifas por entidad:", error);
      return [];
    }

    return (data ?? []).filter(
      (tarifa: any) => tarifa.procedimiento?.esta_activo !== false,
    );
  },

  async getMedicalAccountForReuse(
    accountId: string,
  ): Promise<MedicalAccountForReuse | null> {
    const { data, error } = await supabase
      .schema("facturacion")
      .rpc("get_medical_account_for_reuse", {
        p_account_id: accountId,
      });

    if (error) {
      console.error("Error fetching medical account for reuse:", error);
      return null;
    }

    return data as MedicalAccountForReuse;
  },

  async getBancos(): Promise<{ id: string; nombre: string }[]> {
    const { data, error } = await supabase
      .schema("facturacion")
      .from("bancos")
      .select("id, nombre")
      .order("nombre", { ascending: true });

    if (error) {
      console.error("Error fetching bancos:", error);
      return [];
    }

    return (data ?? []) as { id: string; nombre: string }[];
  },

  async getMediosPago(): Promise<{ cod: number; medio: string }[]> {
    const { data, error } = await supabase
      .schema("facturacion")
      .from("medios_pago")
      .select("cod, medio")
      .order("cod", { ascending: true });

    if (error) {
      console.error("Error fetching medios de pago:", error);
      return [];
    }

    return (data ?? []) as { cod: number; medio: string }[];
  },

  async getCategoriasRips(): Promise<any[]> {
    const { data, error } = await supabase
      .schema("servicios_salud")
      .from("servicios_habilitados")
      .select("*");

    if (error) {
      console.error("Error fetching categorias rips:", {
        admisionError: error,
      });
      return [];
    }

    return data;
  },

  async getParentescoMap(): Promise<Map<string, string>> {
    const { data } = await supabase
      .schema("core")
      .from("parentescos")
      .select("id, nombre");

    const map = new Map<string, string>();
    for (const p of data ?? []) {
      map.set(p.id as string, p.nombre as string);
    }
    return map;
  },

  async getContactosPaciente(patientId: string): Promise<ContactoPacienteOption[]> {
    const parentescoMap = await admissionService.getParentescoMap();

    const { data, error } = await supabase
      .schema("core")
      .from("contactos_paciente")
      .select("id, id_paciente, id_parentesco, nombre, telefono")
      .eq("id_paciente", patientId);

    if (error) {
      console.error("Error fetching contactos de paciente:", error);
      return [];
    }

    return (data ?? []).map((row: any) => ({
      id: row.id,
      nombres: row.nombre,
      telefono: row.telefono ?? "",
      parentescoNombre: parentescoMap.get(row.id_parentesco) ?? "",
      id_parentesco: row.id_parentesco,
    }));
  },

  async createContactoPaciente(params: {
    patientId: string;
    id_parentesco: string;
    nombre: string;
    telefono: string;
  }): Promise<string> {
    const { data, error } = await supabase
      .schema("core")
      .from("contactos_paciente")
      .insert({
        id_paciente: params.patientId,
        id_parentesco: params.id_parentesco,
        nombre: params.nombre,
        telefono: params.telefono || null,
      })
      .select("id")
      .single();

    if (error) {
      throw new Error("No se pudo crear el contacto del paciente.");
    }

    return data.id as string;
  },

  async submitAdmission({
    formData,
    selectedMedicalAccountId,
    accountDecision,
    selectedAppointmentId,
  }: AdmissionSubmitRequest): Promise<AdmissionSubmitResponse> {
    const requisitos = formData.formularioPacienteRequisitosMedicosData;

    const openedBy = await getCurrentUserId();
    const patientId = await resolvePacienteId(formData);
    const entidadId = requisitos.entidad;
    const authorizationId = await resolveAuthorizationId(formData);
    const sedeId = typeof window !== "undefined" ? sessionStorage.getItem("sede") : null;

    const shouldReuseAccount =
      accountDecision === "reuse" && Boolean(selectedMedicalAccountId);

    if (!shouldReuseAccount && !requisitos.tipoRecaudo) {
      throw new Error("Tipo de recaudo requerido.");
    }

    const recaudoValor = requisitos.tipoRecaudo === "05"
      ? null
      : requisitos.valorCopago;

    const recaudoId = !shouldReuseAccount
      ? await createConceptoRecaudo(requisitos.tipoRecaudo, recaudoValor)
      : null;

    const medicalAccountId = shouldReuseAccount
      ? (selectedMedicalAccountId as string)
      : await createMedicalAccount(
          patientId,
          entidadId,
          authorizationId,
          recaudoId,
          openedBy,
          await getEntityTipoFacturacion(entidadId) === "ACUMULADO" && requisitos.tieneSesiones
            ? MEDICAL_ACCOUNT_STATUS_OPEN
            : MEDICAL_ACCOUNT_STATUS_CLOSED,
          sedeId,
        );

    // TODO: adjuntar soportes a bucket cuando se defina el flujo
    const personal = formData.formularioPacienteData;
    let idContactoPaciente: string | null = null;
    if (personal.tieneAcompañante && personal.acompañante) {
      if (personal.acompañanteId) {
        idContactoPaciente = personal.acompañanteId;
      } else if (personal.acompañante.nombres.trim()) {
        idContactoPaciente = await createContactoPacienteRecord({
          patientId,
          id_parentesco: personal.acompañante.id_parentesco,
          nombre: personal.acompañante.nombres,
          telefono: personal.acompañante.telefono,
        });
      }
    }

    const admissionId = await createAdmissionRecord(
      formData,
      patientId,
      entidadId,
      authorizationId,
      openedBy,
      idContactoPaciente,
    );

    if (selectedAppointmentId) {
      await linkAppointmentToAdmission({
        appointmentId: selectedAppointmentId,
        admissionId,
        linkedBy: openedBy,
      });
    }

    const cantidad = requisitos.tieneSesiones
      ? requisitos.sesionesAUtilizar || 1
      : 1;

    await createAccountItem(
      medicalAccountId,
      admissionId,
      requisitos.codigo_cups,
      cantidad,
      requisitos.valorUnitarioProcedimiento,
    );

    if (authorizationId) {
      await updateAuthorizationUsage(authorizationId, cantidad);

      const { data: auth } = await supabase
        .schema("core")
        .from("autorizaciones")
        .select("cantidad_autorizada, cantidad_utilizada")
        .eq("id", authorizationId)
        .single();

      if (
        auth &&
        auth.cantidad_utilizada >= auth.cantidad_autorizada
      ) {
        await closeMedicalAccount(medicalAccountId);
      }
    }

    const isParticular = requisitos.esParticular;
    const tieneCopago = requisitos.tipoRecaudo && requisitos.tipoRecaudo !== "05";
    const metodoPago = formData.formularioRecaudoData.metodoPago;
    let invoiceError: string | undefined;

    if ((isParticular || tieneCopago) && metodoPago) {
      const monto = isParticular
        ? requisitos.valorUnitarioProcedimiento * (requisitos.sesionesAUtilizar || 1)
        : requisitos.valorCopago;

      const err = await emitirFactura({
        cuentaMedicaId: medicalAccountId,
        codMedioPago: Number(metodoPago),
        idBanco: formData.formularioRecaudoData.bancoNombre || null,
        referencia: formData.formularioRecaudoData.codigoTransferencia || null,
        valor: monto,
        urlComprobante: formData.formularioRecaudoData.urlComprobante || null,
        nota: isParticular ? "Admisión particular" : "Recaudo copago",
        esRecaudo: !isParticular,
      });

      if (err) {
        invoiceError = err;
      }
    }

    return {
      admissionId,
      status: "ok",
      createdAt: new Date().toISOString(),
      ...(invoiceError && { invoiceError }),
    };
  },
};
