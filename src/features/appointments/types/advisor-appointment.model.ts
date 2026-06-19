import type {
  CustomAppointmentPatientRecord,
  PatientSearchFormData,
} from '@/features/appointments/types/custom-appointment'
import type {
  TherapyPatientRecord,
  TherapyPatientSearchFormData,
} from '@/features/appointments/types/therapy-appointment'

export type AdvisorAppointmentType =
  | 'PRESENCIAL'
  | 'JUNTA_MEDICA'
  | 'TERAPIA_FISICA'
  | 'TERAPIA_OCUPACIONAL'
  | 'STAFF'
  | 'BLOQUEO'

export type AdvisorDoctorScheduleDayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export interface AdvisorDoctorOption {
  id: string
  fullName: string
  specialties: string[]
}

export interface AdvisorDoctorAvailabilitySlot {
  date: string
  time: string
  durationMinutes: number
  availableSeats: number
}

export interface AdvisorDoctorAvailabilityByDateSlot {
  date: string
  time: string
  durationMinutes: number
}

export interface AdvisorScheduleTemplate {
  id: string
  doctorId: string
  sedeId: number
  specialty: string
  dayOfWeek: AdvisorDoctorScheduleDayOfWeek
  startTime: string
  endTime: string
  slotDurationMinutes: number
  maxPatientsPerSlot: number
  active: boolean
}

export interface AdvisorCreateManualAppointmentInput {
  patientId: string
  doctorId: string
  sedeId: number
  scheduleId: string
  appointmentDate: string
  appointmentTime: string
  appointmentType: AdvisorAppointmentType
  reason?: string
  additionalMedicoIds?: string[]
}

export interface AdvisorCreatedAppointment {
  id: string
  patientId: string | null
  doctorId: string
  additionalMedicoIds: string[]
  sedeId: number
  scheduleId: string | null
  appointmentDate: string
  appointmentTime: string
  durationMinutes: number
  appointmentType: AdvisorAppointmentType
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

export interface AdminCreateBloqueoInput {
  patientId: string
  doctorId: string
  sedeId: number
  appointmentDate: string
  appointmentTime: string
  reason?: string
}

export interface AdvisorCreateAdministrativeAppointmentInput {
  participantDoctorIds: string[]
  sedeId: number
  appointmentDate: string
  appointmentTime: string
  durationMinutes?: number
  reason?: string
}

export interface CancelAppointmentInput {
  reason: string
}

export interface RescheduleAppointmentInput {
  medicoId: string
  sedeId: number
  scheduleId: string
  appointmentDate: string
  appointmentTime: string
  reason?: string
}

export interface AppointmentListFilters {
  sedeId?: number
  medicoId?: string
  patientId?: string
  status?: string
  bookingChannel?: string
  fromDate?: string
  toDate?: string
  page?: number
  size?: number
}

export interface AppointmentPage {
  content: AdvisorCreatedAppointment[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type AdvisorPatientSearchInput =
  | PatientSearchFormData
  | TherapyPatientSearchFormData

export type AdvisorPatientRecord =
  | CustomAppointmentPatientRecord
  | TherapyPatientRecord
