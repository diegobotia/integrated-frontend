import type { PatientPersonalData, PatientSearchFormData } from '@/features/appointments/types/custom-appointment'

export interface MedicalBoardAppointmentFormContext {
  patientId: string
  searchData: PatientSearchFormData
  patientData: PatientPersonalData
  venue: string
  reason: string
}

export interface MedicalBoardSharedSlot {
  date: string
  time: string
}

export interface MedicalBoardAppointmentAvailabilityContext {
  primaryDoctorId: string
  primaryDoctorName: string
  additionalMedicoIds: string[]
  additionalDoctorNames: string[]
  scheduleId: string
  slot: MedicalBoardSharedSlot
}
