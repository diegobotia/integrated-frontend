import type {
  AdvisorCreatedAppointment,
  AdvisorCreateAdministrativeAppointmentInput,
  AdvisorCreateManualAppointmentInput,
  AdvisorDoctorAvailabilityByDateSlot,
  AdvisorDoctorAvailabilitySlot,
  AdvisorDoctorOption,
  AdvisorDoctorScheduleDayOfWeek,
  AdvisorPatientRecord,
  AdvisorPatientSearchInput,
  AdvisorScheduleTemplate,
} from '@/features/appointments/types/advisor-appointment.model'

export interface AdvisorAppointmentService {
  findPatientByDocument(
    input: AdvisorPatientSearchInput,
  ): Promise<AdvisorPatientRecord | null>

  listAvailableDoctors(input: {
    specialty?: string
    sedeId?: number
    availabilityDate?: string
  }): Promise<AdvisorDoctorOption[]>

  getDoctorAvailabilityRange(input: {
    doctorId: string
    sedeId: number
    from?: string
    to?: string
    startDate?: string
  }): Promise<AdvisorDoctorAvailabilitySlot[]>

  getDoctorAvailabilityByDate(input: {
    doctorId: string
    sedeId: number
    date: string
  }): Promise<AdvisorDoctorAvailabilityByDateSlot[]>

  getDoctorScheduleByDay(input: {
    doctorId: string
    sedeId: number
    dayOfWeek: AdvisorDoctorScheduleDayOfWeek
  }): Promise<AdvisorScheduleTemplate>

  listDoctorScheduleTemplates(input: {
    doctorId: string
    sedeId: number
  }): Promise<AdvisorScheduleTemplate[]>

  createManualAppointment(
    input: AdvisorCreateManualAppointmentInput,
  ): Promise<AdvisorCreatedAppointment>

  createAdministrativeAppointment(
    input: AdvisorCreateAdministrativeAppointmentInput,
  ): Promise<AdvisorCreatedAppointment>

  findPatientByDocumentBackend(input: {
    numIdentificacion: string
    codTipoIdentificacion?: string
  }): Promise<{ id: string; fullName: string; numIdentificacion: string; codTipoIdentificacion: string } | null>

  searchSpecialists(input: {
    q?: string
    numDoc?: string
    registro?: string
    specialty?: string
    active?: boolean
    page?: number
    size?: number
  }): Promise<{
    content: Array<{
      id: string
      firstName: string
      lastName: string
      fullName: string
      numDoc: string
      registro: string
      specialty: string
      active: boolean
    }>
    page: number
    size: number
    totalElements: number
    totalPages: number
  }>

  getSpecialistById(specialistId: string): Promise<{
    id: string
    firstName: string
    lastName: string
    fullName: string
    numDoc: string
    registro: string
    specialty: string
    active: boolean
  }>
}
