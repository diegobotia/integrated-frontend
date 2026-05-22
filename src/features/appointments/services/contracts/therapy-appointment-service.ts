import type {
  TherapyAppointmentCreatePayload,
  TherapyAppointmentCreateResult,
  TherapyPatientRecord,
  TherapyPatientSearchFormData,
  TherapyProfessionalOption,
  TherapySlotOption,
} from '@/features/appointments/types/therapy-appointment'

export interface TherapyAppointmentService {
  findPatientByDocument(
    input: TherapyPatientSearchFormData,
  ): Promise<TherapyPatientRecord | null>
  getAvailableProfessionals(input: {
    therapyType: string
    venue: string
  }): Promise<TherapyProfessionalOption[]>
  getAvailableTherapySlots(input: {
    professionalId: string
    therapyType: string
    venue: string
    startDate?: string
  }): Promise<TherapySlotOption[]>
  createTherapyAppointment(
    payload: TherapyAppointmentCreatePayload,
  ): Promise<TherapyAppointmentCreateResult>
}
