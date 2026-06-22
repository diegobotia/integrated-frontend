import type { PacienteFull } from "./patient-types";
import type { FormularioPacienteData } from "@/features/billing/admission/types/form.types";

export function mapPacienteToPersonalData(paciente: Partial<PacienteFull> & Record<string, any>): FormularioPacienteData {
  // documento
  const documento = paciente.num_identificacion ?? paciente.numIdentificacion ?? "";

  // tipo identificacion (object or code)
  const tipoIdentObj = paciente.tipo_identificacion ?? paciente.tipoIdentificacion ?? {};
  const tipoIdentificacion = tipoIdentObj?.codigo ?? tipoIdentObj ?? "";
  const descTipoIdentificacion = tipoIdentObj?.descripcion ?? "";

  // names: support `nombres`+`apellidos` or single `nombre`
  const nombres = paciente.nombres ?? paciente.nombre ?? "";
  const apellidos = paciente.apellidos ?? (() => {
    if (paciente.apellidos) return paciente.apellidos;
    const full = paciente.nombre ?? "";
    const parts = String(full).trim().split(/\s+/);
    return parts.length > 1 ? parts.slice(1).join(" ") : "";
  })();

  // direccion / municipio / departamento - support variations
  const dir: any = paciente.direccion ?? {};
  const municipio: any = dir?.municipio ?? {};
  const departamentoObj: any = municipio?.cod_departamento ?? municipio?.departamento ?? {};

  const departamento = departamentoObj?.codigo ?? departamentoObj?.cod ?? "";
  const descDepartamento = departamentoObj?.nombre ?? "";
  const municipioCod = municipio?.cod ?? municipio?.codigo ?? "";
  const descMunicipio = municipio?.nombre ?? "";

  const barrio = dir?.barrio ?? "";
  const detalle = dir?.detalle ?? dir?.direccion ?? "";
  const codZonaTerritorial =
    dir?.cod_zona_territorial ?? dir?.zona_territorial?.cod ?? "";
  const zonaTerritorialObj: any = dir?.zona_territorial ?? {};
  const descZonaTerritorial = zonaTerritorialObj?.descripcion ?? "";

  // contacto
  const contacto: any = paciente.contacto ?? {};
  const correo = contacto?.email ?? contacto?.correo ?? "";
  const telefono = contacto?.telefono ?? contacto?.phone ?? "";

  // grupo sanguineo
  const grupo: any = paciente.grupo_sanguineo ?? paciente.grupo_sanguineo ?? {};
  const grupoSanguineo = grupo?.id ?? paciente.id_grupo_sanguineo ?? "";
  const descGrupoSanguineo = grupo?.descripcion ?? grupo?.descripcion ?? "";

  // genero / estado civil / ocupacion / escolaridad / pais origen
  const genero = paciente.genero?.id ?? paciente.id_genero ?? "";
  const descGenero = paciente.genero?.descripcion ?? paciente.genero?.descripcion ?? "";

  const estadoCivil = paciente.estado_civil?.id ?? paciente.id_estado_civil ?? "";
  const descEstadoCivil = paciente.estado_civil?.descripcion ?? "";

  const escolaridad = paciente.escolaridad?.id ?? paciente.id_escolaridad ?? "";
  const descEscolaridad = paciente.escolaridad?.descripcion ?? "";

  const ocupacion = paciente.ocupacion?.id ?? paciente.id_ocupacion ?? "";
  const descOcupacion = paciente.ocupacion?.descripcion ?? "";

  const paisOrigen = paciente.pais_origen?.id ?? paciente.id_pais_origen ?? paciente.id_pais_origen ?? "";
  const descPaisOrigen = paciente.pais_origen?.descripcion ?? "";

  return {
    documento: String(documento ?? ""),
    tipoIdentificacion: String(tipoIdentificacion ?? ""),
    descTipoIdentificacion: String(descTipoIdentificacion ?? ""),
    nombres: String(nombres ?? ""),
    apellidos: String(apellidos ?? ""),
    departamento: String(departamento ?? ""),
    descDepartamento: String(descDepartamento ?? ""),
    municipio: String(municipioCod ?? ""),
    descMunicipio: String(descMunicipio ?? ""),
    codZonaTerritorial: String(codZonaTerritorial ?? ""),
    descZonaTerritorial: String(descZonaTerritorial ?? ""),
    barrio: String( barrio ?? ""),
    detalles: String(detalle ?? ""),
    estrato: Number(paciente.estrato ?? 0),
    correo: String(correo ?? ""),
    telefono: String(telefono ?? ""),
    grupoSanguineo: String(grupoSanguineo ?? ""),
    descGrupoSanguineo: String(descGrupoSanguineo ?? ""),
    fechaNacimiento: String(paciente.fecha_nacimiento ?? paciente.fechaNacimiento ?? ""),
    genero: String(genero ?? ""),
    descGenero: String(descGenero ?? ""),
    estadoCivil: String(estadoCivil ?? ""),
    descEstadoCivil: String(descEstadoCivil ?? ""),
    escolaridad: String(escolaridad ?? ""),
    descEscolaridad: String(descEscolaridad ?? ""),
    ocupacion: String(ocupacion ?? ""),
    descOcupacion: String(descOcupacion ?? ""),
    paisOrigen: paisOrigen as any,
    descPaisOrigen: String(descPaisOrigen ?? ""),
    tieneAcompañante: true,
    acompañanteId: "",
    acompañante: {
      nombres: "",
      telefono: "",
      parentesco: "",
      id_parentesco: "",
    },
    idEntidad: paciente.idEntidad ?? paciente.id_entidad ?? null,
    nombreEntidad: paciente.nombreEntidad ?? paciente.nombre_entidad ?? null,
  };
}