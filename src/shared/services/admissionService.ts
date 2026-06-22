import type {
  AdmissionFormData,
  AppointmentSummary,
  MedicalAccount,
} from "@/features/billing/admission/types/admission-context.types";
import { apiClient } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import { PacienteFull } from "@/shared/types/medicalAttention";
import { authService } from "@/shared/services/authService";

export interface AdmissionSubmitResponse {
  admissionId: string;
  cuentaMedicaId?: string;
  pacienteId?: string;
  autorizacionId?: string;
  estadoCuenta?: string;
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

export function dataUrlToFile(dataUrl: string, filename: string): File {
  const arr = dataUrl.split(",");
  const mime = arr[0].match(/:(.*?);/)![1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export function jsonToFile(data: object, filename: string): File {
  const json = JSON.stringify(data);
  return new File([json], filename, { type: "application/json" });
}

export const admissionService = {
  async getPatientByDocument(
    documento: string,
    tipo_identificacion: string,
  ): Promise<PacienteFull[]> {
    try {
      const response = await apiClient<any>(
        `${ENDPOINTS.pacientes.buscar}?documento=${documento}&tipoDoc=${tipo_identificacion}`
      );
      if (response.data) {
        const raw = response.data;

        // Fetch catalogs in parallel to resolve description -> ID/code
        const [
          generos,
          estadosCivil,
          ocupaciones,
          gruposSanguineos,
          escolaridades,
          paises,
          zonasTerritoriales,
          deps,
        ] = await Promise.all([
          apiClient<any[]>(ENDPOINTS.catalogos.generos).then(r => r.data).catch(() => []),
          apiClient<any[]>(ENDPOINTS.catalogos.estadosCivil).then(r => r.data).catch(() => []),
          apiClient<any[]>(ENDPOINTS.catalogos.ocupaciones).then(r => r.data).catch(() => []),
          apiClient<any[]>(ENDPOINTS.catalogos.gruposSanguineos).then(r => r.data).catch(() => []),
          apiClient<any[]>(ENDPOINTS.catalogos.escolaridades).then(r => r.data).catch(() => []),
          apiClient<any[]>(ENDPOINTS.catalogos.paises).then(r => r.data).catch(() => []),
          apiClient<any[]>(ENDPOINTS.catalogos.zonasTerritoriales).then(r => r.data).catch(() => []),
          apiClient<any[]>(ENDPOINTS.catalogos.departamentos).then(r => r.data).catch(() => []),
        ]);

        const findIdByDesc = (list: any[], desc: string) => {
          if (!desc) return "";
          const found = list.find(item => (item.descripcion ?? "").toLowerCase() === desc.toLowerCase());
          return found ? found.id : "";
        };

        const findCodByDesc = (list: any[], desc: string) => {
          if (!desc) return "";
          const found = list.find(item => (item.descripcion ?? "").toLowerCase() === desc.toLowerCase());
          return found ? found.cod : "";
        };

        const generoId = findIdByDesc(generos, raw.genero);
        const estadoCivilId = findIdByDesc(estadosCivil, raw.estadoCivil);
        const ocupacionId = findIdByDesc(ocupaciones, raw.ocupacion);
        const grupoSanguineoId = findIdByDesc(gruposSanguineos, raw.grupoSanguineo);
        const escolaridadId = findIdByDesc(escolaridades, raw.escolaridad);
        const paisOrigenId = findIdByDesc(paises, raw.paisOrigen);
        const zonaTerritorialCod = findCodByDesc(zonasTerritoriales, raw.zonaTerritorial);

        // Resolve departamento and municipio codes
        let departamentoCod = "";
        let municipioCod = "";
        if (raw.departamento) {
          const foundDep = deps.find(d => (d.nombre ?? "").toLowerCase() === raw.departamento.toLowerCase());
          if (foundDep) {
            departamentoCod = foundDep.codigo;
            if (raw.municipio) {
              const foundMun = (foundDep.municipios ?? foundDep.municipio ?? []).find(
                (m: any) => (m.nombre ?? "").toLowerCase() === raw.municipio.toLowerCase()
              );
              if (foundMun) {
                municipioCod = foundMun.cod;
              }
            }
          }
        }

        const normalized: PacienteFull = {
          id: raw.id,
          nombre: `${raw.nombres} ${raw.apellidos}`,
          nombres: raw.nombres,
          apellidos: raw.apellidos,
          num_identificacion: raw.numIdentificacion,
          cod_tipo_identificacion: raw.codTipoIdentificacion,
          tipo_identificacion: {
            codigo: raw.codTipoIdentificacion,
            descripcion: raw.tipoIdentificacion ?? raw.codTipoIdentificacion,
          },
          fecha_nacimiento: raw.fechaNacimiento,
          estrato: raw.estrato,
          genero: { id: generoId || raw.genero, descripcion: raw.genero ?? "" },
          estado_civil: { id: estadoCivilId || raw.estadoCivil, descripcion: raw.estadoCivil ?? "" },
          ocupacion: { id: ocupacionId || raw.ocupacion, descripcion: raw.ocupacion ?? "" },
          escolaridad: { id: escolaridadId || raw.escolaridad, descripcion: raw.escolaridad ?? "" },
          pais_origen: { id: paisOrigenId || raw.paisOrigen, descripcion: raw.paisOrigen ?? "" },
          grupo_sanguineo: { id: grupoSanguineoId || raw.grupoSanguineo, descripcion: raw.grupoSanguineo ?? "" },
          direccion: {
            detalle: raw.direccionDetalle ?? "",
            barrio: raw.barrio ?? "",
            municipio: {
              cod: municipioCod || raw.municipio || "",
              nombre: raw.municipio ?? "",
              cod_departamento: {
                codigo: departamentoCod || raw.departamento || "",
                nombre: raw.departamento ?? "",
              },
            },
            cod_zona_territorial: zonaTerritorialCod || raw.zonaTerritorial || "",
            zona_territorial: {
              cod: zonaTerritorialCod || raw.zonaTerritorial || "",
              descripcion: raw.zonaTerritorial ?? "",
            },
          } as any,
          contacto: {
            email: raw.email ?? "",
            telefono: raw.telefono ?? "",
          },
          idEntidad: raw.idEntidad,
          nombreEntidad: raw.nombreEntidad,
        } as any;
        return [normalized];
      }
      return [];
    } catch (err: any) {
      if (err.status === 404 || err.response?.status === 404) {
        return [];
      }
      throw err;
    }
  },

  async getEntityTipoFacturacion(entityId: string): Promise<"POR_SESION" | "ACUMULADO"> {
    try {
      const response = await apiClient<any>(ENDPOINTS.entidades.get(entityId));
      return response.data?.tipoFacturacion ?? "ACUMULADO";
    } catch {
      return "ACUMULADO";
    }
  },

  async getConfirmedAppointmentsByPatientId(_params: {
    patientId: string;
    sedeId?: string | null;
  }): Promise<AppointmentSummary[]> {
    // TODO: Implement appointments endpoint when ready in the backend REST API.
    // Backend returned 404 for api/v1/admisiones/citas-paciente/{pacienteId}
    console.warn("Appointments feature is currently bypassed (TODO).");
    return [];
  },

  async getOpenMedicalAccounts(params: {
    patientId: string;
    entityId?: string;
    authorizationId?: string | null;
  }): Promise<MedicalAccount[]> {
    const { patientId, entityId, authorizationId } = params;
    let url = `${ENDPOINTS.cuentasMedicas.abiertas}?pacienteId=${patientId}`;
    if (entityId) url += `&entidadId=${entityId}`;
    if (authorizationId) url += `&autorizacionId=${authorizationId}`;

    const response = await apiClient<any[]>(url);
    return (response.data ?? []).map((row: any) => ({
      id: row.id,
      id_paciente: row.idPaciente ?? row.id_paciente,
      id_entidad: row.idEntidad ?? row.id_entidad,
      id_autorizacion: row.idAutorizacion ?? row.id_autorizacion,
      fecha_apertura: row.fechaApertura ?? row.fecha_apertura,
      estado: row.estado,
      entidad: row.entidad ?? (row.entidadId ? { id: row.entidadId, razon_social: row.entidadRazonSocial } : null),
      autorizacion: row.autorizacion ?? (row.autorizacionId ? {
        id: row.autorizacionId,
        num_autorizacion: row.autorizacionNum ?? row.numAutorizacion ?? "",
        cantidad_autorizada: row.cantidadAutorizada ?? 0,
        cantidad_utilizada: row.cantidadUtilizada ?? 0,
      } : null),
    }));
  },

  async getTarifasPorEntidad(entidadId: string): Promise<any[]> {
    const response = await apiClient<any[]>(
      `${ENDPOINTS.serviciosSalud.tarifas.list}?entidadId=${entidadId}`
    );
    return (response.data ?? []).map((tarifa: any) => {
      const proc = tarifa.procedimiento;
      const servicio = proc?.servicioHabilitado ?? proc?.servicio ?? {};
      return {
        id: tarifa.id,
        precio: tarifa.precio,
        nota: tarifa.nota,
        entidad: tarifa.entidadId ?? tarifa.entidad,
        procedimiento: proc ? {
          id: proc.id,
          nombre_interno: proc.nombreInterno ?? proc.nombre_interno,
          codigo_interno: proc.codigoInterno ?? proc.codigo_interno,
          detalle: proc.detalle,
          tiene_sesiones: proc.tieneSesiones ?? proc.tiene_sesiones,
          esta_activo: proc.estaActivo ?? proc.esta_activo,
          requiereConsentimiento: proc.requiereConsentimiento ?? proc.requiere_consentimiento ?? false,
          servicio: {
            codigo: servicio.codigo,
            descripcion: servicio.descripcion,
          }
        } : null
      };
    }).filter((tarifa: any) => tarifa.procedimiento?.esta_activo !== false);
  },

  async getMedicalAccountForReuse(
    accountId: string,
  ): Promise<MedicalAccountForReuse | null> {
    const response = await apiClient<any>(ENDPOINTS.cuentasMedicas.reutilizar(accountId));
    const result = response.data;
    if (!result) return null;

    const entidad = result.entidadId ? {
      id: result.entidadId,
      razon_social: result.entidadRazonSocial ?? "",
    } : null;

    const autorizacion = result.autorizacionId ? {
      id: result.autorizacionId,
      num_autorizacion: result.numAutorizacion ?? "",
      cantidad_autorizada: result.cantidadAutorizada ?? 0,
      cantidad_utilizada: result.cantidadUtilizada ?? 0,
    } : null;

    const procedimiento = result.procedimientoId ? {
      id_procedimiento: result.procedimientoId,
      cantidad: result.cantidad ?? 0,
      codigo_interno: result.codigoInterno ?? "",
      nombre_interno: result.nombreInterno ?? "",
      cod_servicio: result.codigoServicio ?? "",
      desc_servicio: result.descServicio ?? "",
      tiene_sesiones: result.tieneSesiones ?? false,
    } : null;

    return { entidad, autorizacion, procedimiento };
  },

  async getBancos(): Promise<{ id: string; nombre: string }[]> {
    const response = await apiClient<any[]>(ENDPOINTS.catalogos.bancos);
    return response.data ?? [];
  },

  async getMediosPago(): Promise<{ cod: number; medio: string }[]> {
    const response = await apiClient<any[]>(ENDPOINTS.catalogos.mediosPago);
    return response.data ?? [];
  },

  async getCategoriasRips(): Promise<any[]> {
    const response = await apiClient<any[]>(ENDPOINTS.serviciosSalud.catalogos.serviciosHabilitados);
    return response.data ?? [];
  },

  async getContactosPaciente(patientId: string): Promise<ContactoPacienteOption[]> {
    const parentescosResponse = await apiClient<any[]>(ENDPOINTS.catalogos.parentescos);
    const parentescoMap = new Map<string, string>();
    (parentescosResponse.data ?? []).forEach((p) => {
      parentescoMap.set(p.id, p.nombre);
    });

    const response = await apiClient<any[]>(ENDPOINTS.pacientes.contactos(patientId));
    return (response.data ?? []).map((row: any) => {
      const parentescoId = row.idParentesco ?? row.id_parentesco;
      return {
        id: row.id,
        nombres: row.nombre,
        telefono: row.telefono ?? "",
        parentescoNombre: parentescoMap.get(parentescoId) ?? "",
        id_parentesco: parentescoId,
      };
    });
  },

  async uploadFile(bucket: string, file: File): Promise<string> {
    const profile = await authService.getProfile().catch(() => null);
    const formData = new FormData();
    formData.append("file", file);
    if (profile?.id) {
      formData.append("subidoPor", profile.id);
    }

    const response = await apiClient<{ id: string }>(
      `${ENDPOINTS.archivos.upload}?bucket=${bucket}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "multipart/form-data",
        },
        body: formData as any,
      }
    );
    return response.data.id;
  },

  async submitAdmission({
    formData,
    selectedMedicalAccountId,
    accountDecision,
    selectedAppointmentId,
  }: AdmissionSubmitRequest): Promise<AdmissionSubmitResponse> {
    const personal = formData.formularioPacienteData;
    const requisitos = formData.formularioPacienteRequisitosMedicosData;
    const pagoForm = formData.formularioRecaudoData;

    const isParticular = requisitos.esParticular;
    const codMedioPago = pagoForm.metodoPago ? Number(pagoForm.metodoPago) : null;
    const isAccumulado = await this.getEntityTipoFacturacion(requisitos.entidad) === "ACUMULADO";

    const currentProfile = await authService.getProfile();
    const admittedBy = currentProfile?.id ?? "";

    const body = {
      entidadId: requisitos.entidad || null,
      nombres: personal.nombres,
      apellidos: personal.apellidos,
      numIdentificacion: personal.documento,
      codTipoIdentificacion: personal.tipoIdentificacion,
      fechaNacimiento: personal.fechaNacimiento || null,
      generoId: personal.genero || null,
      estadoCivilId: personal.estadoCivil || null,
      ocupacionId: personal.ocupacion || null,
      grupoSanguineoId: personal.grupoSanguineo || null,
      escolaridadId: personal.escolaridad || null,
      estrato: personal.estrato ? Number(personal.estrato) : null,
      paisOrigenId: personal.paisOrigen ? Number(personal.paisOrigen) : null,

      email: personal.correo || null,
      telefono: personal.telefono || null,
      codMunicipio: personal.municipio || null,
      codZonaTerritorial: personal.codZonaTerritorial || null,
      direccionDetalle: personal.detalles || null,
      barrio: personal.barrio || null,

      numAutorizacion: requisitos.numAutorizacion || null,
      servicioAutorizado: requisitos.codigo_cups || null,
      cantidadAutorizada: requisitos.tieneSesiones ? requisitos.cantidadSesiones || 1 : 1,
      autorizacionArchivoId: requisitos.autorizacionArchivoId || null,

      codTipoRecaudo: requisitos.tipoRecaudo || null,
      valorRecaudo: requisitos.tipoRecaudo === "05" ? null : requisitos.valorCopago,
      codMedioPago: codMedioPago,
      bancoId: pagoForm.bancoNombre || null,
      referencia: pagoForm.codigoTransferencia || null,
      comprobanteArchivoId: pagoForm.comprobanteArchivoId || null,
      nota: isParticular ? "Admisión particular" : `Recaudo ${requisitos.tipoRecaudo} con ${formData.formularioRecaudoData.metodoPago}`,

      sedeId: typeof window !== "undefined" && sessionStorage.getItem("sede")
        ? Number(sessionStorage.getItem("sede"))
        : null,
      numPoliza: null,

      tipoFacturacion: isParticular ? "POR_SESION" : (isAccumulado ? "ACUMULADO" : "POR_SESION"),
      tieneSesiones: requisitos.tieneSesiones,
      tieneConsentimiento: requisitos.tieneConsentimiento,

      firmaBase64: formData.firmaBase64 || null,
      firmaAsistenciaArchivoId: formData.firmaAsistenciaArchivoId || null,
      firmaAsistenciaBiometriaId: formData.firmaAsistenciaBiometriaId || null,

      procedimiento: {
        procedimientoId: requisitos.codigo_cups,
        valorUnitario: requisitos.valorUnitarioProcedimiento,
      },

      contactosPaciente: personal.tieneAcompañante && personal.acompañante ? [
        {
          parentescoId: personal.acompañante.id_parentesco,
          nombre: personal.acompañante.nombres,
          telefono: personal.acompañante.telefono,
        }
      ] : [],

      appointmentId: selectedAppointmentId || null,
      appointmentNotes: null,
      admitidoPor: admittedBy,

      accountDecision: accountDecision || null,
      selectedMedicalAccountId: selectedMedicalAccountId || null,
      acompananteId: personal.acompañanteId || null,
    };

    const response = await apiClient<any>(ENDPOINTS.admissions.create, {
      method: "POST",
      body: JSON.stringify(body),
    });

    return {
      admissionId: response.data.admisionId ?? response.data.id,
      cuentaMedicaId: response.data.cuentaMedicaId ?? response.data.idCuentaMedica ?? undefined,
      pacienteId: response.data.pacienteId ?? undefined,
      autorizacionId: response.data.autorizacionId ?? undefined,
      estadoCuenta: response.data.estadoCuenta ?? undefined,
      status: "ok",
      createdAt: new Date().toISOString(),
      invoiceError: response.data.invoiceError,
    };
  },
};
