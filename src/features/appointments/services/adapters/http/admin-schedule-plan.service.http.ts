import { ENDPOINTS } from '@/shared/lib/api/config'
import { appointmentsApiClient } from '@/features/appointments/services/appointmentsClient'
import { APPOINTMENTS_ENDPOINTS } from '@/features/appointments/services/endpoints'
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
    const response = await appointmentsApiClient<SchedulePlanPageResponseContract>(endpoint)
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
    const response = await appointmentsApiClient<SchedulePlanResponseContract[]>(endpoint)
    return response.data.map(mapPlanResponseToModel)
  }

  async getById(planId: string): Promise<AdminSchedulePlan> {
    const response = await appointmentsApiClient<SchedulePlanResponseContract>(
      ENDPOINTS.appointments.adminSchedulePlans.byId(planId),
    )
    return mapPlanResponseToModel(response.data)
  }

  async createDraftPlan(
    input: AdminCreateSchedulePlanDraftForm,
  ): Promise<AdminSchedulePlan> {
    const payload = mapCreateDraftFormToRequest(input)
    const response = await appointmentsApiClient<SchedulePlanResponseContract>(
      ENDPOINTS.appointments.adminSchedulePlans.create,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return mapPlanResponseToModel(response.data)
  }

  async updatePlan(
    planId: string,
    input: AdminCreateSchedulePlanDraftForm,
  ): Promise<AdminSchedulePlan> {
    const payload = mapCreateDraftFormToRequest(input)
    const response = await appointmentsApiClient<SchedulePlanResponseContract>(
      APPOINTMENTS_ENDPOINTS.adminSchedulePlans.update(planId),
      {
        method: 'PUT',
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
    const response = await appointmentsApiClient<SchedulePlanResponseContract>(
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
    const response = await appointmentsApiClient<SchedulePlanResponseContract>(
      ENDPOINTS.appointments.adminSchedulePlans.publish(input.planId),
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    return mapPlanResponseToModel(response.data)
  }

  async unpublishPlan(planId: string): Promise<AdminSchedulePlan> {
    const response = await appointmentsApiClient<SchedulePlanResponseContract>(
      APPOINTMENTS_ENDPOINTS.adminSchedulePlans.unpublish(planId),
      { method: 'POST' },
    )
    return mapPlanResponseToModel(response.data)
  }

  async deleteSlot(planId: string, slotId: string): Promise<void> {
    await appointmentsApiClient<void>(
      APPOINTMENTS_ENDPOINTS.adminSchedulePlans.deleteSlot(planId, slotId),
      { method: 'DELETE' },
    )
  }

  async deleteBlock(planId: string, blockId: string): Promise<void> {
    await appointmentsApiClient<void>(
      APPOINTMENTS_ENDPOINTS.adminSchedulePlans.deleteBlock(planId, blockId),
      { method: 'DELETE' },
    )
  }
}

export const adminSchedulePlanHttpService = new AdminSchedulePlanHttpService()
