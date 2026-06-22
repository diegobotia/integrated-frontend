export type UserType = "particular" | "entidad";
export type ServiceType = "consulta" | "terapias" | "procedimiento";
export type PaymentMethod = string;

/*
  La idea de esto es que funcione con el codigo de cada campo
  ej: sangre: cod_tipo_sangre, estadoCivil: id_estado_civil, etc
  para que sea más fácil mapearlo con los datos del paciente y con las opciones del select
  TODO: cambiar esto para que no se extienda, hacer como acompañante que tenga id y descripcion
*/
export type FormularioPacienteData = {
  documento: string;
  tipoIdentificacion: string; //CODIGO
  descTipoIdentificacion: string; // DESCRIPCION
  nombres: string;
  apellidos: string;
  departamento: string; //CODIGO
  descDepartamento: string; //DESCRIPCION
  municipio: string; //CODIGO
  descMunicipio: string; //DESCRIPCION
  codZonaTerritorial: string; //CODIGO
  descZonaTerritorial: string; //DESCRIPCION
  barrio: string;
  detalles: string
  estrato: number;
  correo: string;
  telefono: string;
  grupoSanguineo: string; //CODIGO
  descGrupoSanguineo: string; //DESCRIPCION
  fechaNacimiento: string;
  genero: string; //CODIGO
  descGenero: string; //DESCRIPCION
  estadoCivil: string; //CODIGO
  descEstadoCivil: string; //DESCRIPCION
  escolaridad: string; //CODIGO
  descEscolaridad: string; //DESCRIPCION
  ocupacion: string; //CODIGO
  descOcupacion: string; //DESCRIPCION
  paisOrigen: string; //CODIGO
  descPaisOrigen: string; //DESCRIPCION
  tieneAcompañante: boolean;
  acompañanteId?: string;
  acompañante?: {
    nombres: string;
    telefono: string;
    parentesco: string;
    id_parentesco: string;
  };
  idEntidad?: string | null;
  nombreEntidad?: string | null;
};

export type FormularioPacienteRequisitosMedicosData = {
  tipoUsuario: string; // codigo del tipo de usuario (particular o entidad)
  entidad: string; // CODIGO
  descEntidad: string; // DESCRIPCION
  esParticular: boolean;
  esTerapias: boolean;
  tieneSesiones: boolean; // si el procedimiento requiere sesiones
  cantidadSesiones: number; // cantidad de sesiones cuando aplica
  sesionesAUtilizar: number; // cantidad de sesiones que se utilizarán en esta admisión
  tieneSoporteFisico: boolean; // si se carga el soporte físico de la entidad (el archivo se maneja en otro lado)
  tieneSoporte: boolean; // si se carga el sporte de la entidad (el archivo se maneja en otro lado)
  numAutorizacion: string;
  tipoServicio: string; // CODIGO (consulta, terapias, procedimiento)
  descTipoServicio: string; // DESCRIPCION
  codigo_cups: string; // CODIGO
  descCUPS: string; // DESCRIPCION
  tieneConsentimiento: boolean; // si se carga el consentimiento informado (el archivo se maneja en otro lado)
  requiereConsentimiento: boolean; // si el procedimiento requiere consentimiento
  tipoRecaudo: string; // CODIGO del tipo de recaudo
  descTipoRecaudo: string; // DESCRIPCION del tipo de recaudo
  valorUnitarioProcedimiento: number; // precio unitario del procedimiento según tarifa (nunca null)
  valorCopago: number | null; // monto que paga el paciente (null si No Aplica o Particular)
  autorizacionArchivoId?: string | null;
  consentimientoArchivoId?: string | null;
};

export type FormularioRecaudoData = {
  metodoPago: PaymentMethod;
  bancoNombre: string;
  descBancoNombre: string;
  codigoTransferencia: string;
  tieneComprobante: boolean;
  urlComprobante: string;
  comprobanteArchivoId?: string | null;
};