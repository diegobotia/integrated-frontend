export type AppointmentStatus =
  | 'SCHEDULED'
  | 'PENDIENTE_CONFIRMACION_GRUPO'
  | 'FINISHED'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'NO_SHOW'

export type AppointmentType =
  | 'PRESENCIAL'
  | 'JUNTA_MEDICA'
  | 'TERAPIA_FISICA'
  | 'TERAPIA_OCUPACIONAL'
  | 'STAFF'
  | 'BLOQUEO'
  

export interface Specialty {
  id: string
  name: string
}

export interface Location {
  id: string
  name: string
  city: string
}

export interface Patient {
  id: string
  fullName: string
  document: string
  phone?: string
}

export interface Doctor {
  id: string
  fullName: string
  specialties: Specialty[]
  locations: Location[]
  active: boolean
}

export interface Appointment {
  id: string
  doctorId: string
  patient: Patient
  date: string
  startTime: string
  endTime: string
  appointmentType: string
  status: AppointmentStatus
}

export interface TherapyAppointment {
  id: string
  doctorId: string
  patient: Patient[]
  date: string
  startTime: string
  endTime: string
  appointmentType: string
  status: AppointmentStatus
}

export interface AgendaDay {
  date: string
  appointments: Appointment[]
  therapyAppointments: TherapyAppointment[]
}

export interface MonthDaySummary {
  date: string
  totalAppointments: number
  highlightedAppointments: number
}

export interface ScheduleBlock {
  fromHour: number
  toHour: number
}

export interface WorkSchedule {
  doctorId: string
  month: string
  selectedDates: string[]
  morning: ScheduleBlock
  afternoon: ScheduleBlock
  appointmentDurationMinutes: number
}

export interface Permission {
  id: string
  name: string
  description: string
}
