export interface TherapyPatientSearchFormData {
  documentType: string
  documentNumber: string
}

export interface TherapyPatientPersonalData {
  fullName: string
  birthDate: string
  gender: string
  maritalStatus: string
  occupation: string
  bloodType: string
  educationLevel: string
  socialLevel: string
  nationality: string
  phone: string
  address: string
}

export interface TherapyPatientRecord extends TherapyPatientSearchFormData {
  id: string
  personalData: TherapyPatientPersonalData
}

export interface TherapyProfessionalOption {
  id: string
  fullName: string
  therapyTypes: string[]
  venues: string[]
}

export interface TherapySlotOption {
  professionalId: string
  date: string
  time: string
  therapyType: string
  venue: string
}

export interface TherapyProgrammedSession {
  sessionNumber: number
  professionalId: string
  professionalName: string
  date: string
  time: string
}

export interface TherapyAppointmentSummary {
  patientFullName: string
  therapyType: string
  venue: string
  professionalName: string
  totalSessions: number
  sessions: TherapyProgrammedSession[]
}

export interface TherapyAppointmentFormContext {
  patientId: string
  searchData: TherapyPatientSearchFormData
  patientData: TherapyPatientPersonalData
  therapyType: string
  venue: string
}

export interface TherapyAppointmentAvailabilityContext {
  professionalId: string
  professionalName: string
  requestedSessions: number
  sessions: TherapyProgrammedSession[]
}

export interface TherapyAppointmentCreatePayload {
  patientDocumentType: string
  patientDocumentNumber: string
  patientFullName: string
  therapyType: string
  venue: string
  professionalId: string
  totalSessions: number
  sessions: Array<{
    date: string
    time: string
  }>
}

export interface TherapyAppointmentCreateResult {
  appointmentId: string
  status: 'CONFIRMED'
  createdAt: string
  message: string
  summary: TherapyAppointmentSummary
}
