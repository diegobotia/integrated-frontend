import { ENDPOINTS } from '@/shared/lib/api/config'
import { appointmentsApiClient } from '@/features/appointments/services/appointmentsClient'
import type {
  BackendDoctorAvailabilityByDateSlotContract,
  BackendDoctorAvailabilityRangeResponseContract,
  BackendDoctorOwnScheduleResponseContract,
  BackendDoctorScheduleTemplateContract,
} from '@/features/appointments/services/contracts/doctor-schedule.contracts'
import type { DoctorScheduleService } from '@/features/appointments/services/contracts/doctor-schedule.service'
import {
  mapAvailabilityByDateContractToModel,
  mapAvailabilityRangeContractToModel,
  mapDoctorAvailabilityByDateQueryToQueryParams,
  mapDoctorAvailabilityRangeQueryToQueryParams,
  mapDoctorScheduleByDayQueryToQueryParams,
  mapDoctorTemplatesQueryToQueryParams,
  mapOwnScheduleContractToModel,
  mapOwnScheduleQueryToQueryParams,
  mapScheduleTemplateContractToModel,
} from '@/features/appointments/services/mappers/doctor-schedule.mappers'
import type {
  DoctorAvailabilityByDateQuery,
  DoctorAvailabilityByDateSlot,
  DoctorAvailabilityRange,
  DoctorAvailabilityRangeQuery,
  DoctorOwnSchedule,
  DoctorOwnScheduleQuery,
  DoctorScheduleByDayQuery,
  DoctorScheduleTemplate,
  DoctorScheduleTemplatesQuery,
} from '@/features/appointments/types/doctor-schedule.model'

function withQueryParams(path: string, params: URLSearchParams): string {
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

export class DoctorScheduleHttpService implements DoctorScheduleService {
  async getOwnSchedule(query: DoctorOwnScheduleQuery): Promise<DoctorOwnSchedule> {
    const params = mapOwnScheduleQueryToQueryParams(query)
    const endpoint = withQueryParams(ENDPOINTS.appointments.me.schedule, params)
    const response = await appointmentsApiClient<BackendDoctorOwnScheduleResponseContract>(
      endpoint,
    )
    return mapOwnScheduleContractToModel(response.data)
  }

  async listTemplates(
    query: DoctorScheduleTemplatesQuery,
  ): Promise<DoctorScheduleTemplate[]> {
    const params = mapDoctorTemplatesQueryToQueryParams(query)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.schedules.doctorTemplates(query.doctorId),
      params,
    )
    const response = await appointmentsApiClient<BackendDoctorScheduleTemplateContract[]>(
      endpoint,
    )
    return response.data.map(mapScheduleTemplateContractToModel)
  }

  async getTemplateByDay(
    query: DoctorScheduleByDayQuery,
  ): Promise<DoctorScheduleTemplate> {
    const params = mapDoctorScheduleByDayQueryToQueryParams(query)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.schedules.doctorTemplateByDay(
        query.doctorId,
        query.dayOfWeek,
      ),
      params,
    )
    const response = await appointmentsApiClient<BackendDoctorScheduleTemplateContract>(
      endpoint,
    )
    return mapScheduleTemplateContractToModel(response.data)
  }

  async getAvailabilityByDate(
    query: DoctorAvailabilityByDateQuery,
  ): Promise<DoctorAvailabilityByDateSlot[]> {
    const params = mapDoctorAvailabilityByDateQueryToQueryParams(query)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.schedules.doctorAvailabilityByDate(query.doctorId),
      params,
    )
    const response = await appointmentsApiClient<BackendDoctorAvailabilityByDateSlotContract[]>(
      endpoint,
    )
    return mapAvailabilityByDateContractToModel(response.data)
  }

  async getAvailabilityRange(
    query: DoctorAvailabilityRangeQuery,
  ): Promise<DoctorAvailabilityRange> {
    const params = mapDoctorAvailabilityRangeQueryToQueryParams(query)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.schedules.doctorAvailabilityRange(query.doctorId),
      params,
    )
    const response =
      await appointmentsApiClient<BackendDoctorAvailabilityRangeResponseContract>(endpoint)
    return mapAvailabilityRangeContractToModel(response.data)
  }
}

export const doctorScheduleHttpService = new DoctorScheduleHttpService()
