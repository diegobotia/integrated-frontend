export type BackendAdvisorAppointmentType =
  | 'PRESENCIAL'
  | 'JUNTA_MEDICA'
  | 'TERAPIA_FISICA'
  | 'TERAPIA_OCUPACIONAL'
  | 'STAFF'

export type BackendAdvisorDoctorScheduleDayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export interface BackendDoctorAvailableContract {
  doctorId?: string
  medicoId?: string
  name?: string
  specialties?: string[]
}

export interface BackendDoctorAvailabilitySlotContract {
  time: string
  durationMinutes: number
  availableSeats: number
}

export interface BackendDoctorDayAvailabilityContract {
  date: string
  slots: BackendDoctorAvailabilitySlotContract[]
}

export interface BackendDoctorAvailabilityRangeResponseContract {
  medicoId: string
  sedeId: number
  fromDate: string
  toDate: string
  totalAvailableSlots: number
  days: BackendDoctorDayAvailabilityContract[]
}

export interface BackendDoctorAvailabilityByDateSlotContract {
  date: string
  time: string
  durationMinutes: number
}

export interface BackendScheduleTemplateContract {
  id: string
  medicoId: string
  sedeId: number
  specialty: string
  dayOfWeek: BackendAdvisorDoctorScheduleDayOfWeek
  startTime: string
  endTime: string
  slotDurationMinutes: number
  maxPatientsPerSlot: number
  isActive: boolean
}

export interface BackendCreateManualAppointmentRequestContract {
  patientId: string
  doctorId: string
  sedeId: number
  secondaryDoctorId?: string | null
  scheduleId: string
  appointmentDate: string
  appointmentTime: string
  appointmentType: BackendAdvisorAppointmentType
  reason?: string
  bookingChannel?: 'STAFF'
  n8nConversationId?: string | null
}

export interface BackendCreateAdministrativeAppointmentRequestContract {
  participantDoctorIds: string[]
  sedeId: number
  appointmentDate: string
  appointmentTime: string
  durationMinutes?: number
  reason?: string
}

export interface BackendPatientSummaryContract {
  id: string
  nombres: string
  apellidos: string
  fullName: string
  codTipoIdentificacion: string
  tipoIdentificacionDescripcion: string
  numIdentificacion: string
}

export interface BackendAdminSpecialistSummaryContract {
  id: string
  firstName: string
  lastName: string
  fullName: string
  numDoc: string
  registro: string
  specialty: string
  active: boolean
}

export interface BackendAdminSpecialistPageContract {
  content: BackendAdminSpecialistSummaryContract[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface BackendAppointmentResponseContract {
  id: string
  patientId: string | null
  medicoId: string
  sedeId: number
  secondaryMedicoId?: string | null
  scheduleId: string
  appointmentDate: string
  appointmentTime: string
  durationMinutes: number
  appointmentType: BackendAdvisorAppointmentType
  status: string
  bookingChannel: string
  n8nConversationId?: string | null
  reason?: string | null
  notes?: string | null
  medicoDisplayName?: string | null
  patientDisplayName?: string | null
  administrative: boolean
  createdAt: string
  updatedAt: string | null
}
