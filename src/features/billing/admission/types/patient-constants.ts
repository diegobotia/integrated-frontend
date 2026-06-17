import type { PacienteFull } from "./patient-types";
import type { FormularioPacienteData, FormularioPacienteRequisitosMedicosData, FormularioRecaudoData } from "@/features/billing/admission/types/form.types";

export const emptyPatient: PacienteFull = {
  id: "",
  nombre: "",
  num_identificacion: "",
  tipo_identificacion: {
    codigo: "",
    descripcion: ""
  },
  fecha_nacimiento: "",
  genero: { id: "", descripcion: "" },
  estado_civil: { id: "", descripcion: "" },
  ocupacion: { id: "", descripcion: "" },
  direccion: {
    detalle: "",
    barrio: "",
    municipio: {
      cod: "",
      nombre: "",
      cod_departamento: {
        codigo: "",
        nombre: ""
      }
    }
  },
  contacto: {
    email: "",
    telefono: ""
  },
  escolaridad: { id: "", descripcion: "" },
  pais_origen: { id: "", descripcion: "" },
  estrato: 0,
  grupo_sanguineo: { id: "", descripcion: "" },
};

export const emptyPatientMap: FormularioPacienteData = {
  documento: "",
  tipoIdentificacion: "",
  descTipoIdentificacion: "",
  nombres: "",
  apellidos: "",
  departamento: "",
  descDepartamento: "",
  municipio: "",
  descMunicipio: "",
  codZonaTerritorial: "",
  descZonaTerritorial: "",
  barrio: "",
  detalles: "",
  estrato: 0,
  correo: "",
  telefono: "",
  grupoSanguineo: "",
  descGrupoSanguineo: "",
  fechaNacimiento: "",
  genero: "",
  descGenero: "",
  estadoCivil: "",
  descEstadoCivil: "",
  escolaridad: "",
  descEscolaridad: "",
  ocupacion: "",
  descOcupacion: "",
  paisOrigen: "",
  descPaisOrigen: "",
  tieneAcompañante: true,
  acompañanteId: "",
  acompañante: {
    nombres: "",
    telefono: "",
    parentesco: "",
    id_parentesco: "",
  },
  idEntidad: null,
  nombreEntidad: null,
};

export const emptyRequisitosMedicosMap: FormularioPacienteRequisitosMedicosData = {
  tipoUsuario: "",
  entidad: "",
  descEntidad: "",
  esParticular: false,
  esTerapias: false,
  tieneSesiones: false,
  cantidadSesiones: 0,
  sesionesAUtilizar: 1,
  tieneSoporteFisico: true,
  tieneSoporte: false,
  numAutorizacion: "",
  tipoServicio: "",
  descTipoServicio: "",
  codigo_cups: "895044",
  descCUPS: "CONSULTA EXTERNA GENERAL",
  tieneConsentimiento: false,
  requiereConsentimiento: false,
  tipoRecaudo: "05",
  descTipoRecaudo: "No Aplica",
  valorUnitarioProcedimiento: 0,
  valorCopago: null,
  autorizacionArchivoId: null,
  consentimientoArchivoId: null,
};

export const emptyRecaudoMap: FormularioRecaudoData = {
  metodoPago: "",
  bancoNombre: "",
  descBancoNombre: "",
  codigoTransferencia: "",
  tieneComprobante: false,
  urlComprobante: "",
  comprobanteArchivoId: null,
};