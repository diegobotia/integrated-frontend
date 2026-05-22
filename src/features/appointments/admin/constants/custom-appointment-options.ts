export const SPECIALTIES = [
  'Médico Fisiatría',
  'Médico fisiatría integral del dolor',
  'Médico de dolor',
  'Médico laboral',
  'Psicología',
  'Médico Psiquiatra',
  'Electromiografía',
] as const

export const VENUES = ['Sede Conquistadores', 'Sede Belen'] as const

export const DOCUMENT_TYPES = [
  { value: 'CC', label: 'Cédula de ciudadanía' },
  { value: 'TI', label: 'Tarjeta de identidad' },
  { value: 'CE', label: 'Cédula de extranjería' },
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
  { value: 'UNION_LIBRE', label: 'Unión libre' },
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
