import { ENDPOINTS } from '@/shared/lib/api/config'
import { admissionService } from '@/shared/services/admissionService'
import { apiClient } from '@/shared/services/httpClient'
import type {
  BackendAppointmentResponseContract,
  BackendCreateManualAppointmentRequestContract,
  BackendDoctorAvailabilityByDateSlotContract,
  BackendDoctorAvailabilityRangeResponseContract,
  BackendDoctorAvailableContract,
  BackendScheduleTemplateContract,
} from '@/features/appointments/services/contracts/advisor-appointment.contracts'
import type { AdvisorAppointmentService } from '@/features/appointments/services/contracts/advisor-appointment.service'
import {
  mapAppointmentResponseToModel,
  mapCreateManualAppointmentInputToRequest,
  mapDoctorAvailabilityByDateQueryToQueryParams,
  mapDoctorAvailabilityRangeQueryToQueryParams,
  mapDoctorContractToModel,
  mapAvailabilityByDateContractToModel,
  mapAvailabilityRangeContractToModel,
  mapListAvailableDoctorsQueryToQueryParams,
  mapPacienteToCustomAppointmentRecord,
  mapScheduleByDayQueryToQueryParams,
  mapScheduleContractToModel,
  mapScheduleTemplatesQueryToQueryParams,
} from '@/features/appointments/services/mappers/advisor-appointment.mappers'
import type {
  AdvisorCreatedAppointment,
  AdvisorCreateManualAppointmentInput,
  AdvisorDoctorAvailabilityByDateSlot,
  AdvisorDoctorAvailabilitySlot,
  AdvisorDoctorScheduleDayOfWeek,
  AdvisorDoctorOption,
  AdvisorPatientRecord,
  AdvisorPatientSearchInput,
  AdvisorScheduleTemplate,
} from '@/features/appointments/types/advisor-appointment.model'

function withQueryParams(path: string, params: URLSearchParams): string {
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

export class AdvisorAppointmentHttpService implements AdvisorAppointmentService {
  async findPatientByDocument(
    input: AdvisorPatientSearchInput,
  ): Promise<AdvisorPatientRecord | null> {
    const documentType = input.documentType.trim()
    const documentNumber = input.documentNumber.trim()

    if (!documentType || !documentNumber) {
      return null
    }

    const patients = await admissionService.getPatientByDocument(
      documentNumber,
      documentType,
    )
    const firstMatch = patients[0]
    if (!firstMatch) {
      return null
    }
    return mapPacienteToCustomAppointmentRecord(firstMatch)
  }

  async listAvailableDoctors(input: {
    specialty?: string
    sedeId?: number
    availabilityDate?: string
  }): Promise<AdvisorDoctorOption[]> {
    const params = mapListAvailableDoctorsQueryToQueryParams(input)
    const endpoint = withQueryParams(ENDPOINTS.appointments.advisor.doctors, params)
    const response = await apiClient<BackendDoctorAvailableContract[]>(endpoint)
    return response.data.map(mapDoctorContractToModel)
  }

  async getDoctorAvailabilityRange(input: {
    doctorId: string
    sedeId: number
    from?: string
    to?: string
    startDate?: string
  }): Promise<AdvisorDoctorAvailabilitySlot[]> {
    const params = mapDoctorAvailabilityRangeQueryToQueryParams(input)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.doctors.availability(input.doctorId),
      params,
    )
    const response =
      await apiClient<BackendDoctorAvailabilityRangeResponseContract>(endpoint)
    return mapAvailabilityRangeContractToModel(response.data)
  }

  async getDoctorAvailabilityByDate(input: {
    doctorId: string
    sedeId: number
    date: string
  }): Promise<AdvisorDoctorAvailabilityByDateSlot[]> {
    const params = mapDoctorAvailabilityByDateQueryToQueryParams(input)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.schedules.doctorAvailabilityByDate(input.doctorId),
      params,
    )
    const response = await apiClient<BackendDoctorAvailabilityByDateSlotContract[]>(
      endpoint,
    )
    return mapAvailabilityByDateContractToModel(response.data)
  }

  async getDoctorScheduleByDay(input: {
    doctorId: string
    sedeId: number
    dayOfWeek: AdvisorDoctorScheduleDayOfWeek
  }): Promise<AdvisorScheduleTemplate> {
    const params = mapScheduleByDayQueryToQueryParams(input)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.schedules.doctorTemplateByDay(
        input.doctorId,
        input.dayOfWeek,
      ),
      params,
    )
    const response = await apiClient<BackendScheduleTemplateContract>(endpoint)
    return mapScheduleContractToModel(response.data)
  }

  async listDoctorScheduleTemplates(input: {
    doctorId: string
    sedeId: number
  }): Promise<AdvisorScheduleTemplate[]> {
    const params = mapScheduleTemplatesQueryToQueryParams(input)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.schedules.doctorTemplates(input.doctorId),
      params,
    )
    const response = await apiClient<BackendScheduleTemplateContract[]>(endpoint)
    return response.data.map(mapScheduleContractToModel)
  }

  async createManualAppointment(
    input: AdvisorCreateManualAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    const payload: BackendCreateManualAppointmentRequestContract =
      mapCreateManualAppointmentInputToRequest(input)
    const response = await apiClient<BackendAppointmentResponseContract>(
      ENDPOINTS.appointments.advisor.createManual,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return mapAppointmentResponseToModel(response.data)
  }
}

export const advisorAppointmentHttpService = new AdvisorAppointmentHttpService()
