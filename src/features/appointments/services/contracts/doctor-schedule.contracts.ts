export type BackendDoctorScheduleDayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export interface BackendDoctorScheduleTemplateContract {
  id: string
  medicoId: string
  sedeId: number
  specialty: string
  dayOfWeek: BackendDoctorScheduleDayOfWeek
  startTime: string
  endTime: string
  slotDurationMinutes: number
  maxPatientsPerSlot: number
  isActive: boolean
}

export interface BackendDoctorAppointmentContract {
  id: string
  patientId: string | null
  medicoId: string
  sedeId: number
  secondaryMedicoId?: string | null
  scheduleId?: string | null
  appointmentDate: string
  appointmentTime: string
  durationMinutes: number
  appointmentType: string
  status: string
  bookingChannel: string
  reason?: string | null
  notes?: string | null
  medicoDisplayName?: string | null
  patientDisplayName?: string | null
  administrative: boolean
  createdAt: string
  updatedAt: string
}

export interface BackendDoctorOwnScheduleResponseContract {
  medicoId: string
  fromDate: string
  toDate: string
  scheduleTemplates: BackendDoctorScheduleTemplateContract[]
  appointments: BackendDoctorAppointmentContract[]
}

export interface BackendDoctorAvailabilityByDateSlotContract {
  date: string
  time: string
  durationMinutes: number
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
