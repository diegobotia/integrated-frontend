// ─── PACIENTE (desde core.pacientes) ─────────────────────────────────────────
export interface Paciente {
  id: string
  nombres: string
  apellidos: string
  num_identificacion: string
  cod_tipo_identificacion: string
  fecha_nacimiento?: string
  id_genero?: string
  id_estado_civil?: string
  id_ocupacion?: string
  id_grupo_sanguineo?: string
  estrato?: number
  id_pais_origen?: number
}

// ─── ADMISIÓN (desde core.admisiones) ────────────────────────────────────────
export interface Admision {
  id: string
  id_paciente: string
  id_entidad?: string
  fecha_admision?: string
  autorizacion?: string
  tiene_consentimiento?: boolean
  admitido_por?: string
  hora_admision?: string
  paciente?: Paciente
}

// ─── SUB-ENTIDADES ────────────────────────────────────────────────────────────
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
  codigo: string
  descripcion: string
  dosis: string
  fechaHora: string
  cantidad: string
  observacion: string
  medicamentoId?: string
}

export interface Indicacion {
  id?: string
  fecha: string
  descripcion: string
}

// ─── CONTROL DE CONSULTA (una visita) ────────────────────────────────────────
export interface ControlConsulta {
  id?: string
  historiaId?: string
  admisionId?: string
  medicoId?: string
  sedeId?: string
  numeroControl?: number
  estado: 'GRABADA' | 'CERRADA'
  fechaConsulta?: string
  motivoConsulta: string
  enfermedadActual: string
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
  indicaciones: Indicacion[]
}

// ─── HISTORIA CLÍNICA PRINCIPAL ───────────────────────────────────────────────
export interface HistoriaClinica {
  id?: string
  numeroHC?: string
  pacienteId?: string
  sedeId?: string
  medicoId?: string
  estado: 'GRABADA' | 'CERRADA'
  motivoConsultaInicial?: string
  fechaApertura?: string
  antecedentes: Antecedente[]
  controles?: ControlConsulta[]
  // Datos del paciente desde core (solo lectura, para visualización)
  paciente?: Paciente
  // Campos manuales cuando no hay admisión
  pacienteNombre?: string
  pacienteTipoDoc?: string
  pacienteNumDoc?: string
  pacienteFechaNacimiento?: string
  pacienteLugarNacimiento?: string
  pacienteEdad?: string
  pacienteSexo?: string
  pacienteEstadoCivil?: string
  pacienteOcupacion?: string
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
  // Campos planos para visualización (devueltos por el backend)
  docId?: string
  fechaNacimiento?: string
  edad?: string
  sexo?: string
  estadoCivil?: string
  ocupacion?: string
  lugarNacimiento?: string
  ciudad?: string
  barrio?: string
  direccion?: string
  telefono?: string
  grupoSanguineo?: string
  acudiente?: string
  telefonoAcudiente?: string
  empresa?: string
  sede?: string
  motivoConsulta?: string
  enfermedadActual?: string
  respiratorio?: string
  pielAnexos?: string
  organosSentidos?: string
  osteomuscular?: string
  cardiovascular?: string
  endocrino?: string
  gastrointestinal?: string
  psicosocial?: string
  genitourinario?: string
  linfatico?: string
  neurologico?: string
  otroSistema?: string
  presionArterial?: string
  pulso?: string
  frecuenciaRespiratoria?: string
  temperatura?: string
  peso?: string
  talla?: string
  saturacion?: string
  escalaDolor?: string
  imc?: string
  pam?: string
  cabeza?: string
  ojos?: string
  oidos?: string
  nariz?: string
  boca?: string
  garganta?: string
  cuello?: string
  torax?: string
  corazon?: string
  pulmon?: string
  abdomen?: string
  pelvis?: string
  tactoRectal?: string
  genitourinarioExamen?: string
  extremidadesSuperiores?: string
  extremidadesInferiores?: string
  espalda?: string
  pielExamen?: string
  endocrinoExamen?: string
  sistemaNervioso?: string
  evaluacionParaclinicos?: string
  codigoDx?: string
  descripcionDx?: string
  tipoDx?: string
  causaExterna?: string
  diagnosticoClinico?: string
  analisisPlan?: string
  medicoNombre?: string
  medicoRegistro?: string
  medicoEspecialidad?: string
  solicitudes?: Solicitud[]
  formulasMedicas?: FormulaMedica[]
  indicaciones?: Indicacion[]
  fechaIngreso?: string
  estrato?: string
}

// ─── VALORES VACÍOS ───────────────────────────────────────────────────────────
export const controlVacio: ControlConsulta = {
  estado: 'GRABADA',
  motivoConsulta: '', enfermedadActual: '',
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
  solicitudes: [], formulasMedicas: [], indicaciones: [],
}

export const historiaVacia: HistoriaClinica = {
  estado: 'GRABADA',
  motivoConsultaInicial: '',
  antecedentes: [],
  pacienteNombre: '',
  pacienteTipoDoc: '',
  pacienteNumDoc: '',
  pacienteFechaNacimiento: '',
  pacienteLugarNacimiento: '',
  pacienteEdad: '',
  pacienteSexo: '',
  pacienteEstadoCivil: '',
  pacienteOcupacion: '',
  pacienteCiudad: '',
  pacienteBarrio: '',
  pacienteDireccion: '',
  pacienteTelefono: '',
  pacienteEstrato: '',
  pacienteGrupoSanguineo: '',
  pacienteAcudiente: '',
  pacienteTelefonoAcudiente: '',
  pacienteEmpresa: '',
  sedeNombre: '',
}