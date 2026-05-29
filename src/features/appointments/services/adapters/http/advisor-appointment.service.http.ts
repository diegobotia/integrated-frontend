import { ENDPOINTS } from '@/shared/lib/api/config'
import { admissionService } from '@/shared/services/admissionService'
import { apiClient } from '@/shared/services/httpClient'
import type {
  BackendAdminSpecialistPageContract,
  BackendAdminSpecialistSummaryContract,
  BackendAppointmentResponseContract,
  BackendCreateAdministrativeAppointmentRequestContract,
  BackendCreateManualAppointmentRequestContract,
  BackendDoctorAvailabilityByDateSlotContract,
  BackendDoctorAvailabilityRangeResponseContract,
  BackendDoctorAvailableContract,
  BackendPatientSummaryContract,
  BackendScheduleTemplateContract,
} from '@/features/appointments/services/contracts/advisor-appointment.contracts'
import type { AdvisorAppointmentService } from '@/features/appointments/services/contracts/advisor-appointment.service'
import {
  mapAppointmentResponseToModel,
  mapCreateAdministrativeAppointmentInputToRequest,
  mapCreateManualAppointmentInputToRequest,
  mapDoctorAvailabilityByDateQueryToQueryParams,
  mapDoctorAvailabilityRangeQueryToQueryParams,
  mapDoctorContractToModel,
  mapAvailabilityByDateContractToModel,
  mapAvailabilityRangeContractToModel,
  mapListAvailableDoctorsQueryToQueryParams,
  mapPacienteToCustomAppointmentRecord,
  mapPatientSummaryToModel,
  mapScheduleByDayQueryToQueryParams,
  mapScheduleContractToModel,
  mapScheduleTemplatesQueryToQueryParams,
} from '@/features/appointments/services/mappers/advisor-appointment.mappers'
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

function withQueryParams(path: string, params: URLSearchParams): string {
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

function uniqueValues(values: string[]): string[] {
  return [...new Set(values.filter((value) => value.trim() !== ''))]
}

const DOCUMENT_TYPE_EQUIVALENCES: Array<{ codigo: string; codRips: string }> = [
  { codigo: '10', codRips: 'CN' },
  { codigo: '11', codRips: 'RC' },
  { codigo: '12', codRips: 'TI' },
  { codigo: '13', codRips: 'CC' },
  { codigo: '22', codRips: 'CE' },
  { codigo: '31', codRips: 'NI' },
  { codigo: '41', codRips: 'PA' },
  { codigo: '42', codRips: 'DE' },
  { codigo: '47', codRips: 'PE' },
  { codigo: '48', codRips: 'PT' },
]

function buildDocumentTypeCandidates(rawType: string): string[] {
  const type = rawType.trim()
  const upperType = type.toUpperCase()
  const equivalent = DOCUMENT_TYPE_EQUIVALENCES.find(
    (item) => item.codigo === type || item.codRips === upperType,
  )

  return uniqueValues([
    type,
    upperType,
    type.toLowerCase(),
    equivalent?.codigo ?? '',
    equivalent?.codRips ?? '',
  ])
}

function buildDocumentNumberCandidates(rawDocument: string): string[] {
  const document = rawDocument.trim()
  const compact = document.replace(/[\s.-]/g, '')
  const digitsOnly = document.replace(/\D/g, '')
  return uniqueValues([document, compact, digitsOnly])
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

    const typeCandidates = buildDocumentTypeCandidates(documentType)
    const documentCandidates = buildDocumentNumberCandidates(documentNumber)

    for (const typeCandidate of typeCandidates) {
      for (const documentCandidate of documentCandidates) {
        const patients = await admissionService.getPatientByDocument(
          documentCandidate,
          typeCandidate,
        )
        const firstMatch = patients[0]
        if (firstMatch) {
          return mapPacienteToCustomAppointmentRecord(firstMatch)
        }
      }
    }

    return null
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

  async createAdministrativeAppointment(
    input: AdvisorCreateAdministrativeAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    const payload: BackendCreateAdministrativeAppointmentRequestContract =
      mapCreateAdministrativeAppointmentInputToRequest(input)
    const response = await apiClient<BackendAppointmentResponseContract>(
      ENDPOINTS.appointments.advisor.createAdministrative,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return mapAppointmentResponseToModel(response.data)
  }

  async findPatientByDocumentBackend(input: {
    numIdentificacion: string
    codTipoIdentificacion?: string
  }): Promise<{ id: string; fullName: string; numIdentificacion: string; codTipoIdentificacion: string } | null> {
    const params = new URLSearchParams()
    params.set('numIdentificacion', input.numIdentificacion)
    if (input.codTipoIdentificacion?.trim()) {
      params.set('codTipoIdentificacion', input.codTipoIdentificacion.trim())
    }
    try {
      const response = await apiClient<BackendPatientSummaryContract>(
        `${ENDPOINTS.appointments.staffPatients.search}?${params.toString()}`,
      )
      return mapPatientSummaryToModel(response.data)
    } catch {
      return null
    }
  }

  async searchSpecialists(input: {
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
  }> {
    const params = new URLSearchParams()
    if (input.q?.trim()) params.set('q', input.q.trim())
    if (input.numDoc?.trim()) params.set('numDoc', input.numDoc.trim())
    if (input.registro?.trim()) params.set('registro', input.registro.trim())
    if (input.specialty?.trim()) params.set('specialty', input.specialty.trim())
    if (input.active !== undefined) params.set('active', String(input.active))
    params.set('page', String(input.page ?? 0))
    params.set('size', String(input.size ?? 20))
    const response = await apiClient<BackendAdminSpecialistPageContract>(
      `${ENDPOINTS.appointments.adminSpecialists.search}?${params.toString()}`,
    )
    return response.data
  }

  async getSpecialistById(specialistId: string): Promise<{
    id: string
    firstName: string
    lastName: string
    fullName: string
    numDoc: string
    registro: string
    specialty: string
    active: boolean
  }> {
    const response = await apiClient<BackendAdminSpecialistSummaryContract>(
      ENDPOINTS.appointments.adminSpecialists.byId(specialistId),
    )
    return response.data
  }
}

export const advisorAppointmentHttpService = new AdvisorAppointmentHttpService()
