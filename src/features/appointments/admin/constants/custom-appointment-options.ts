export const SPECIALTIES = [
  'Medico Fisiatra',
  'Medico fisiatra integral del dolor',
  'Medico de dolor',
  'Medico laboral',
  'Psicologia',
  'Medico Psiquiatra',
  'Electromiografia',
  'Terapia fisica',
  'Terapia ocupacional',
  'Junta medica',
  'Staff',
] as const

export const VENUES = ['Sede Conquistadores', 'Sede Belen'] as const

export const DOCUMENT_TYPES = [
  { value: 'CC', label: 'Cedula de ciudadania' },
  { value: 'TI', label: 'Tarjeta de identidad' },
  { value: 'CE', label: 'Cedula de extranjeria' },
  { value: 'PA', label: 'Pasaporte' },
] as const

export const GENDER_OPTIONS = [
  { value: 'FEMENINO', label: 'Femenino' },
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'OTRO', label: 'Otro' },
] as const

export const MARITAL_STATUS_OPTIONS = [
  { value: 'SOLTERO', label: 'Soltero(a)' },
  { value: 'CASADO', label: 'Casado(a)' },
  { value: 'UNION_LIBRE', label: 'Union libre' },
  { value: 'DIVORCIADO', label: 'Divorciado(a)' },
  { value: 'VIUDO', label: 'Viudo(a)' },
] as const

export const BLOOD_TYPE_OPTIONS = [
  'O+',
  'O-',
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
] as const

export const EDUCATION_LEVEL_OPTIONS = [
  { value: 'PRIMARIA', label: 'Primaria' },
  { value: 'SECUNDARIA', label: 'Secundaria' },
  { value: 'TECNICO', label: 'Tecnico' },
  { value: 'TECNOLOGO', label: 'Tecnologo' },
  { value: 'PROFESIONAL', label: 'Profesional' },
  { value: 'POSGRADO', label: 'Posgrado' },
] as const
