import { ENDPOINTS } from '@/shared/lib/api/config'
import { admissionService } from '@/shared/services/admissionService'
import { appointmentsApiClient } from '@/features/appointments/services/appointmentsClient'
import { APPOINTMENTS_ENDPOINTS } from '@/features/appointments/services/endpoints'
import type {
  BackendAdminSpecialistPageContract,
  BackendAdminSpecialistSummaryContract,
  BackendAppointmentPageResponseContract,
  BackendAppointmentResponseContract,
  BackendCreateAdministrativeAppointmentRequestContract,
  BackendCreateBloqueoRequestContract,
  BackendCreateManualAppointmentRequestContract,
  BackendDoctorAvailabilityByDateSlotContract,
  BackendDoctorAvailabilityRangeResponseContract,
  BackendDoctorAvailableContract,
  BackendPatientSummaryContract,
  BackendScheduleTemplateContract,
} from '@/features/appointments/services/contracts/advisor-appointment.contracts'
import type { AdvisorAppointmentService } from '@/features/appointments/services/contracts/advisor-appointment.service'
import {
  mapAppointmentPageToModel,
  mapAppointmentResponseToModel,
  mapCancelAppointmentInputToRequest,
  mapCreateAdministrativeAppointmentInputToRequest,
  mapCreateBloqueoInputToRequest,
  mapCreateManualAppointmentInputToRequest,
  mapDoctorAvailabilityByDateQueryToQueryParams,
  mapDoctorAvailabilityRangeQueryToQueryParams,
  mapDoctorContractToModel,
  mapAppointmentListFiltersToQueryParams,
  mapAvailabilityByDateContractToModel,
  mapAvailabilityRangeContractToModel,
  mapListAvailableDoctorsQueryToQueryParams,
  mapPacienteToCustomAppointmentRecord,
  mapPatientSummaryToModel,
  mapRescheduleAppointmentInputToRequest,
  mapScheduleByDayQueryToQueryParams,
  mapScheduleContractToModel,
  mapScheduleTemplatesQueryToQueryParams,
} from '@/features/appointments/services/mappers/advisor-appointment.mappers'
import type {
  AdminCreateBloqueoInput,
  AppointmentListFilters,
  AppointmentPage,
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
  CancelAppointmentInput,
  RescheduleAppointmentInput,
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
    const response = await appointmentsApiClient<BackendDoctorAvailableContract[]>(endpoint)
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
      await appointmentsApiClient<BackendDoctorAvailabilityRangeResponseContract>(endpoint)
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
    const response = await appointmentsApiClient<BackendDoctorAvailabilityByDateSlotContract[]>(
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
    const response = await appointmentsApiClient<BackendScheduleTemplateContract>(endpoint)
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
    const response = await appointmentsApiClient<BackendScheduleTemplateContract[]>(endpoint)
    return response.data.map(mapScheduleContractToModel)
  }

  async createManualAppointment(
    input: AdvisorCreateManualAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    const payload: BackendCreateManualAppointmentRequestContract =
      mapCreateManualAppointmentInputToRequest(input)
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
      ENDPOINTS.appointments.advisor.createManual,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return mapAppointmentResponseToModel(response.data)
  }

  async createBloqueo(
    input: AdminCreateBloqueoInput,
  ): Promise<AdvisorCreatedAppointment> {
    const payload: BackendCreateBloqueoRequestContract =
      mapCreateBloqueoInputToRequest(input)
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
      APPOINTMENTS_ENDPOINTS.createBloqueo,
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
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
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
      const response = await appointmentsApiClient<BackendPatientSummaryContract>(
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
    const response = await appointmentsApiClient<BackendAdminSpecialistPageContract>(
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
    const response = await appointmentsApiClient<BackendAdminSpecialistSummaryContract>(
      ENDPOINTS.appointments.adminSpecialists.byId(specialistId),
    )
    return response.data
  }

  async listAppointments(
    filters: AppointmentListFilters,
  ): Promise<AppointmentPage> {
    const params = mapAppointmentListFiltersToQueryParams(filters)
    const endpoint = withQueryParams(APPOINTMENTS_ENDPOINTS.list, params)
    const response = await appointmentsApiClient<BackendAppointmentPageResponseContract>(endpoint)
    return mapAppointmentPageToModel(response.data)
  }

  async confirmAppointment(
    appointmentId: string,
  ): Promise<AdvisorCreatedAppointment> {
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
      APPOINTMENTS_ENDPOINTS.lifecycle.confirm(appointmentId),
      { method: 'PATCH' },
    )
    return mapAppointmentResponseToModel(response.data)
  }

  async checkInAppointment(
    appointmentId: string,
  ): Promise<AdvisorCreatedAppointment> {
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
      APPOINTMENTS_ENDPOINTS.lifecycle.checkIn(appointmentId),
      { method: 'PATCH' },
    )
    return mapAppointmentResponseToModel(response.data)
  }

  async markNoShow(appointmentId: string): Promise<AdvisorCreatedAppointment> {
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
      APPOINTMENTS_ENDPOINTS.lifecycle.noShow(appointmentId),
      { method: 'PATCH' },
    )
    return mapAppointmentResponseToModel(response.data)
  }

  async completeAppointment(
    appointmentId: string,
  ): Promise<AdvisorCreatedAppointment> {
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
      APPOINTMENTS_ENDPOINTS.lifecycle.complete(appointmentId),
      { method: 'PATCH' },
    )
    return mapAppointmentResponseToModel(response.data)
  }

  async cancelAppointment(
    appointmentId: string,
    input: CancelAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    const payload = mapCancelAppointmentInputToRequest(input)
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
      APPOINTMENTS_ENDPOINTS.lifecycle.cancel(appointmentId),
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    )
    return mapAppointmentResponseToModel(response.data)
  }

  async rescheduleAppointment(
    appointmentId: string,
    input: RescheduleAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    const payload = mapRescheduleAppointmentInputToRequest(input)
    const response = await appointmentsApiClient<BackendAppointmentResponseContract>(
      APPOINTMENTS_ENDPOINTS.lifecycle.reschedule(appointmentId),
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    )
    return mapAppointmentResponseToModel(response.data)
  }
}

export const advisorAppointmentHttpService = new AdvisorAppointmentHttpService()
