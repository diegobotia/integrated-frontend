export type BackendAdvisorAppointmentType =
  | 'PRESENCIAL'
  | 'JUNTA_MEDICA'
  | 'TERAPIA_FISICA'
  | 'TERAPIA_OCUPACIONAL'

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
  doctorId: string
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
  doctorId: string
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

export interface BackendAppointmentResponseContract {
  id: string
  patientId: string
  doctorId: string
  sedeId: number
  secondaryDoctorId?: string | null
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
  createdAt: string
  updatedAt: string | null
}
