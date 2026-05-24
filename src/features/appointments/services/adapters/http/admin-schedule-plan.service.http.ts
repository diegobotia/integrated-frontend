import { ENDPOINTS } from '@/shared/lib/api/config'
import { apiClient } from '@/shared/services/httpClient'
import type {
  PublishSchedulePlanRequestContract,
  SchedulePlanPageResponseContract,
  SchedulePlanResponseContract,
} from '@/features/appointments/services/contracts/admin-schedule-plan.contracts'
import type { AdminSchedulePlanService } from '@/features/appointments/services/contracts/admin-schedule-plan.service'
import type {
  AdminCreateSchedulePlanBlockForm,
  AdminCreateSchedulePlanDraftForm,
  AdminSchedulePlan,
  AdminSchedulePlanPage,
  AdminSchedulePlanSearchFilters,
} from '@/features/appointments/types/admin-schedule-plan.model'
import {
  mapCreateBlockFormToRequest,
  mapCreateDraftFormToRequest,
  mapPlanPageResponseToModel,
  mapPlanResponseToModel,
  mapSearchFiltersToQueryParams,
  mapSpecialistListInputToQueryParams,
} from '@/features/appointments/services/mappers/admin-schedule-plan.mappers'

function withQueryParams(path: string, params: URLSearchParams): string {
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

export class AdminSchedulePlanHttpService implements AdminSchedulePlanService {
  async searchPlans(
    filters: AdminSchedulePlanSearchFilters,
  ): Promise<AdminSchedulePlanPage> {
    const params = mapSearchFiltersToQueryParams(filters)
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.adminSchedulePlans.search,
      params,
    )
    const response = await apiClient<SchedulePlanPageResponseContract>(endpoint)
    return mapPlanPageResponseToModel(response.data)
  }

  async listBySpecialist(input: {
    specialistId: string
    startDate?: string
    endDate?: string
  }): Promise<AdminSchedulePlan[]> {
    const params = mapSpecialistListInputToQueryParams({
      startDate: input.startDate,
      endDate: input.endDate,
    })
    const endpoint = withQueryParams(
      ENDPOINTS.appointments.adminSchedulePlans.bySpecialist(input.specialistId),
      params,
    )
    const response = await apiClient<SchedulePlanResponseContract[]>(endpoint)
    return response.data.map(mapPlanResponseToModel)
  }

  async getById(planId: string): Promise<AdminSchedulePlan> {
    const response = await apiClient<SchedulePlanResponseContract>(
      ENDPOINTS.appointments.adminSchedulePlans.byId(planId),
    )
    return mapPlanResponseToModel(response.data)
  }

  async createDraftPlan(
    input: AdminCreateSchedulePlanDraftForm,
  ): Promise<AdminSchedulePlan> {
    const payload = mapCreateDraftFormToRequest(input)
    const response = await apiClient<SchedulePlanResponseContract>(
      ENDPOINTS.appointments.adminSchedulePlans.create,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return mapPlanResponseToModel(response.data)
  }

  async addBlock(
    planId: string,
    input: AdminCreateSchedulePlanBlockForm,
  ): Promise<AdminSchedulePlan> {
    const payload = mapCreateBlockFormToRequest(input)
    const response = await apiClient<SchedulePlanResponseContract>(
      ENDPOINTS.appointments.adminSchedulePlans.addBlock(planId),
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return mapPlanResponseToModel(response.data)
  }

  async publishPlan(input: {
    planId: string
    sedeId: number
  }): Promise<AdminSchedulePlan> {
    const payload: PublishSchedulePlanRequestContract = {
      sedeId: input.sedeId,
    }
    const response = await apiClient<SchedulePlanResponseContract>(
      ENDPOINTS.appointments.adminSchedulePlans.publish(input.planId),
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return mapPlanResponseToModel(response.data)
  }
}

export const adminSchedulePlanHttpService = new AdminSchedulePlanHttpService()
