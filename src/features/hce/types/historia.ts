// ── PACIENTE ──────────────────────────────────────────────────────────────────
export interface Paciente {
  id: string
  nombres: string
  apellidos: string
  nombreCompleto: string
  numIdentificacion: string
  codTipoIdentificacion: string
  fechaNacimiento?: string
  estrato?: number
  num_identificacion?: string
  cod_tipo_identificacion?: string
  fecha_nacimiento?: string
  discapacidad?: string
}

// ── ADMISIÓN ──────────────────────────────────────────────────────────────────
export interface Admision {
  id: string
  id_paciente: string
  fecha_admision?: string
  paciente?: Paciente
}

// ── SUB-ENTIDADES ─────────────────────────────────────────────────────────────
export interface Antecedente {
  id?: string
  tipo: string
  descripcion: string
  fecha?: string
}

export interface Solicitud {
  id?: string
  codigo: string
  descripcion: string
  fechaHora: string
  cantidad: string
  observacion: string
}

export interface FormulaMedica {
  id?: string
  codigo: string            // registro_invima — se autocompleta al seleccionar
  descripcion: string       // nombre del medicamento
  viaAdministracion: string // Oral | Ótica | Nasal | Oftálmica | Oral/Aerosol | Tópica | Intramuscular
  unidades: string
  frecuencia: string        // horas entre dosis
  dias: string
  dosis: string             // calculado automáticamente
  cantidad: string          // calculado automáticamente
  observacion: string
  fechaHora: string
  medicamentoId?: string
}

export interface InsumoItem {
  id?: string
  nombre: string
  cantidad: string
  observacion: string
}

export interface DiagnosticoItem {
  id?: string
  codigo: string
  descripcion: string
  esPrincipal: boolean
  orden?: number
}

export interface Indicacion {
  id?: string
  fecha: string
  descripcion: string
}

// ── JUNTA MÉDICA ──────────────────────────────────────────────────────────────
export interface JuntaMedica {
  id?: string
  medicoId: string
  medicoNombre?: string       // solo para mostrar en UI, no se envía al backend
  especialidadId: string
  especialidadNombre?: string // solo para mostrar en UI
  descripcion: string
  fecha: string
}

// ── MÉDICO (del endpoint /api/medicos) ────────────────────────────────────────
export interface MedicoOpcion {
  id: string
  nombre: string
  apellido: string
  nombreCompleto: string
  registro: string
  especialidades: { id: string; especialidad: string }[]
}

// ── CONSTANCIA ───────────────────────────────────────────────────────────────
export interface Constancia {
  id?: string
  controlId: string
  tipo: string
  fecha: string
  hora: string
  dias: string
  prorroga: boolean
  detalle: string
}

export type TipoAtencion =
  | 'CONSULTA'
  | 'CONTROL'
  | 'EVOLUCION'
  | 'PROCEDIMIENTO'
  | 'BLOQUEO'
  | 'JUNTA_MEDICA'
  | 'RESULTADO_EXAMEN'
  | 'TERAPIA_FISICA'
  | 'TERAPIA_OCUPACIONAL'

export interface EvolucionTerapiaItem {
  id?: string
  controlId?: string
  tipo: 'FISICA' | 'OCUPACIONAL'
  fecha: string
  diagnostico: string
  queSeHizo: string
  percepcionPaciente: string
  percepcionTerapeuta: string
  profesionalNombre?: string
  profesionalRegistro?: string
}

export type EvolucionTerapia = EvolucionTerapiaItem

export interface PlanCasero {
  id: string
  nombre: string
  patologia?: string
  descripcion?: string
  ejercicios?: string
  recomendaciones?: string
  frecuencia?: string
  repeticiones?: string
  activo?: boolean
}

export interface PlanCaseroAsignado {
  id?: string
  planId?: string
  controlId?: string
  pacienteId?: string
  fechaAsignacion?: string
  profesionalNombre?: string
  archivoPdf?: string
  nombrePlan?: string
  medioEntrega?: string
  destinatario?: string
  estado?: string
  observaciones?: string
  plan?: PlanCasero
}

export interface PlanCaseroPdf {
  id: string
  nombre: string
  archivo: string
  url: string
  tamanioBytes: number
}

export interface AdjuntoClinico {
  id: string
  historiaId?: string
  controlId?: string
  tipo: string
  nombreArchivo: string
  url?: string
  tamanioBytes?: number
  subidoPor?: string
  observacion?: string
  createdAt?: string
}

// ── CONTROL DE CONSULTA ───────────────────────────────────────────────────────
export interface NotaAclaratoria {
  id?: string
  historiaId: string
  texto: string
  medicoNombre?: string
  fecha?: string
}

export interface ControlConsulta {
  id?: string
  historiaId?: string
  admisionId?: string
  medicoId?: string
  sedeId?: string
  numeroControl?: number
  estado: 'GRABADA' | 'CERRADA'
  fechaConsulta?: string
  tipoAtencion?: TipoAtencion
  motivoConsulta: string
  enfermedadActual: string
  descripcionProcedimiento?: string
  complicaciones?: string
  finalidadConsulta?: string
  causaExterna?: string
  respiratorio: string
  organosSentidos: string
  cardiovascular: string
  gastrointestinal: string
  genitourinario: string
  neurologico: string
  pielAnexos: string
  osteomuscular: string
  endocrino: string
  psicosocial: string
  linfatico: string
  otroSistema: string
  presionArterial: string
  pulso: string
  frecuenciaRespiratoria: string
  temperatura: string
  peso: string
  talla: string
  saturacion: string
  escalaDolor: string
  imc: string
  pam: string
  cabeza: string
  ojos: string
  oidos: string
  nariz: string
  boca: string
  garganta: string
  cuello: string
  torax: string
  corazon: string
  pulmon: string
  abdomen: string
  pelvis: string
  tactoRectal: string
  genitourinarioExamen: string
  extremidadesSuperiores: string
  extremidadesInferiores: string
  espalda: string
  pielExamen: string
  endocrinoExamen: string
  sistemaNervioso: string
  evaluacionParaclinicos: string
  codigoDx: string
  descripcionDx: string
  diagnosticos: DiagnosticoItem[]
  tipoDx: string
  diagnosticoClinico: string
  analisisPlan: string
  medicoTipoDoc: string
  medicoNumDoc: string
  medicoNombre: string
  medicoRegistro: string
  medicoEspecialidad: string
  solicitudes: Solicitud[]
  formulasMedicas: FormulaMedica[]
  insumos: InsumoItem[]
  indicaciones: Indicacion[]
  juntasMedicas: JuntaMedica[]
  constancias: Constancia[]
  evolucionTerapia?: EvolucionTerapia
  evolucionesTerapia?: EvolucionTerapiaItem[]
  planesCaserosAsignados?: PlanCaseroAsignado[]
  adjuntos?: AdjuntoClinico[]
}

// ── HISTORIA CLÍNICA ──────────────────────────────────────────────────────────
export interface HistoriaClinica {
  [key: string]: any
  id?: string
  numeroHC?: string
  pacienteId?: string
  sedeId?: string
  medicoId?: string
  estado: 'GRABADA' | 'CERRADA'
  motivoConsultaInicial?: string
  fechaApertura?: string
  fechaIngreso?: string
  antecedentes: Antecedente[]
  controles?: ControlConsulta[]
  paciente?: Paciente
  pacienteNombre?: string
  pacienteTipoDoc?: string
  pacienteNumDoc?: string
  pacienteFechaNacimiento?: string
  pacienteLugarNacimiento?: string
  pacienteEdad?: string
  pacienteSexo?: string
  pacienteEstadoCivil?: string
  pacienteOcupacion?: string
  pacienteEscolaridad?: string
  pacientePaisOrigen?: string
  pacienteCiudad?: string
  pacienteBarrio?: string
  pacienteDireccion?: string
  pacienteTelefono?: string
  pacienteEstrato?: string
  pacienteGrupoSanguineo?: string
  pacienteAcudiente?: string
  pacienteTelefonoAcudiente?: string
  pacienteEmpresa?: string
  sedeNombre?: string
}

// ── VALORES VACÍOS ────────────────────────────────────────────────────────────
export const controlVacio: ControlConsulta = {
  estado: 'GRABADA',
  tipoAtencion: 'CONSULTA',
  motivoConsulta: '', enfermedadActual: '',
  descripcionProcedimiento: '', complicaciones: '',
  finalidadConsulta: '', causaExterna: '',
  respiratorio: 'Normal', organosSentidos: 'Normal', cardiovascular: 'Normal',
  gastrointestinal: 'Normal', genitourinario: 'Normal', neurologico: 'Normal',
  pielAnexos: 'Normal', osteomuscular: 'Normal', endocrino: 'Normal',
  psicosocial: 'Normal', linfatico: 'Normal', otroSistema: 'Normal',
  presionArterial: '', pulso: '', frecuenciaRespiratoria: '', temperatura: '',
  peso: '', talla: '', saturacion: '', escalaDolor: '', imc: '', pam: '',
  cabeza: 'Normal', ojos: 'Normal', oidos: 'Normal', nariz: 'Normal',
  boca: 'Normal', garganta: 'Normal', cuello: 'Normal', torax: 'Normal',
  corazon: 'Normal', pulmon: 'Normal', abdomen: 'Normal', pelvis: 'Normal',
  tactoRectal: 'Normal', genitourinarioExamen: 'Normal',
  extremidadesSuperiores: 'Normal', extremidadesInferiores: '',
  espalda: 'Normal', pielExamen: 'Normal', endocrinoExamen: 'Normal',
  sistemaNervioso: 'Normal',
  evaluacionParaclinicos: '', codigoDx: '', descripcionDx: '', tipoDx: '',
  diagnosticoClinico: '', analisisPlan: '',
  medicoTipoDoc: '', medicoNumDoc: '', medicoNombre: '',
  medicoRegistro: '', medicoEspecialidad: '',
  diagnosticos: [],
  solicitudes: [], formulasMedicas: [], insumos: [], indicaciones: [],
  juntasMedicas: [],
  constancias: [],
  evolucionesTerapia: [],
  planesCaserosAsignados: [],
  adjuntos: [],
}

export const historiaVacia: HistoriaClinica = {
  estado: 'GRABADA',
  motivoConsultaInicial: '',
  antecedentes: [],
  pacienteNombre: '', pacienteTipoDoc: '', pacienteNumDoc: '',
  pacienteFechaNacimiento: '', pacienteLugarNacimiento: '',
  pacienteEdad: '', pacienteSexo: '', pacienteEstadoCivil: '',
  pacienteOcupacion: '', pacienteEscolaridad: '', pacientePaisOrigen: '',
  pacienteCiudad: '', pacienteBarrio: '',
  pacienteDireccion: '', pacienteTelefono: '', pacienteEstrato: '',
  pacienteGrupoSanguineo: '', pacienteAcudiente: '',
  pacienteTelefonoAcudiente: '', pacienteEmpresa: '', sedeNombre: '',
}
