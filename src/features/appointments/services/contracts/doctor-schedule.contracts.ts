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
  doctorId: string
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
  patientId: string
  doctorId: string
  sedeId: number
  secondaryDoctorId?: string | null
  scheduleId?: string | null
  appointmentDate: string
  appointmentTime: string
  durationMinutes: number
  appointmentType: string
  status: string
  bookingChannel: string
  reason?: string | null
  notes?: string | null
  createdAt: string
  updatedAt: string
}

export interface BackendDoctorOwnScheduleResponseContract {
  doctorId: string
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
  doctorId: string
  sedeId: number
  fromDate: string
  toDate: string
  totalAvailableSlots: number
  days: BackendDoctorDayAvailabilityContract[]
}
