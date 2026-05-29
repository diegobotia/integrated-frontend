export type DoctorScheduleDayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export interface DoctorScheduleTemplate {
  id: string
  doctorId: string
  sedeId: number
  specialty: string
  dayOfWeek: DoctorScheduleDayOfWeek
  startTime: string
  endTime: string
  slotDurationMinutes: number
  maxPatientsPerSlot: number
  active: boolean
}

export interface DoctorScheduleAppointment {
  id: string
  patientId: string | null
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
  medicoDisplayName?: string | null
  patientDisplayName?: string | null
  administrative: boolean
  createdAt: string
  updatedAt: string
}

export interface DoctorOwnSchedule {
  doctorId: string
  fromDate: string
  toDate: string
  scheduleTemplates: DoctorScheduleTemplate[]
  appointments: DoctorScheduleAppointment[]
}

export interface DoctorAvailabilitySlot {
  time: string
  durationMinutes: number
  availableSeats: number
}

export interface DoctorDayAvailability {
  date: string
  slots: DoctorAvailabilitySlot[]
}

export interface DoctorAvailabilityRange {
  doctorId: string
  sedeId: number
  fromDate: string
  toDate: string
  totalAvailableSlots: number
  days: DoctorDayAvailability[]
}

export interface DoctorAvailabilityByDateSlot {
  date: string
  time: string
  durationMinutes: number
}

export interface DoctorOwnScheduleQuery {
  sedeId: number
  from?: string
  to?: string
}

export interface DoctorScheduleTemplatesQuery {
  doctorId: string
  sedeId: number
  month?: string
}

export interface DoctorScheduleByDayQuery {
  doctorId: string
  dayOfWeek: DoctorScheduleDayOfWeek
  sedeId: number
  month?: string
}

export interface DoctorAvailabilityByDateQuery {
  doctorId: string
  sedeId: number
  date: string
}

export interface DoctorAvailabilityRangeQuery {
  doctorId: string
  sedeId: number
  from?: string
  to?: string
}
