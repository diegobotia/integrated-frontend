import type {
  CreateSchedulePlanBlockRequestContract,
  CreateSchedulePlanRequestContract,
  SchedulePlanPageResponseContract,
  SchedulePlanResponseContract,
} from '@/features/appointments/services/contracts/admin-schedule-plan.contracts'
import type {
  AdminCreateSchedulePlanBlockForm,
  AdminCreateSchedulePlanDraftForm,
  AdminSchedulePlan,
  AdminSchedulePlanPage,
  AdminSchedulePlanSearchFilters,
} from '@/features/appointments/types/admin-schedule-plan.model'

function resolveSpecialistId(response: SchedulePlanResponseContract): string {
  return response.specialistId ?? response.medicoId ?? ''
}

export function mapCreateDraftFormToRequest(
  form: AdminCreateSchedulePlanDraftForm,
): CreateSchedulePlanRequestContract {
  return {
    specialistId: form.specialistId.trim(),
    sedeId: form.sedeId,
    startDate: form.startDate,
    endDate: form.endDate,
    slots: form.slots.map((slot) => ({
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
      slotDurationMinutes: slot.slotDurationMinutes,
      maxPatientsPerSlot: slot.maxPatientsPerSlot,
      consultorioId: slot.consultorioId,
    })),
  }
}

export function mapCreateBlockFormToRequest(
  form: AdminCreateSchedulePlanBlockForm,
): CreateSchedulePlanBlockRequestContract {
  return {
    startDate: form.startDate,
    endDate: form.endDate,
    startTime: form.startTime,
    endTime: form.endTime,
    reason: form.reason?.trim() ? form.reason.trim() : undefined,
    createdBy: form.createdBy ?? null,
  }
}

export function mapPlanResponseToModel(
  response: SchedulePlanResponseContract,
): AdminSchedulePlan {
  return {
    id: response.id,
    specialistId: resolveSpecialistId(response),
    sedeId: response.sedeId,
    startDate: response.startDate,
    endDate: response.endDate,
    versionNumber: response.versionNumber,
    published: response.published,
    activeVersion: response.activeVersion,
    publishedAt: response.publishedAt ?? null,
    slots: response.slots.map((slot) => ({
      id: slot.id,
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
      slotDurationMinutes: slot.slotDurationMinutes,
      maxPatientsPerSlot: slot.maxPatientsPerSlot,
      consultorioId: slot.consultorioId,
      active: slot.active,
    })),
    blocks: response.blocks.map((block) => ({
      id: block.id,
      startDate: block.startDate,
      endDate: block.endDate,
      startTime: block.startTime,
      endTime: block.endTime,
      reason: block.reason,
      createdBy: block.createdBy ?? null,
    })),
  }
}

export function mapPlanPageResponseToModel(
  response: SchedulePlanPageResponseContract,
): AdminSchedulePlanPage {
  return {
    content: response.content.map(mapPlanResponseToModel),
    page: response.page,
    size: response.size,
    totalElements: response.totalElements,
    totalPages: response.totalPages,
  }
}

export function mapSearchFiltersToQueryParams(
  filters: AdminSchedulePlanSearchFilters,
): URLSearchParams {
  const params = new URLSearchParams()

  params.set('specialistId', filters.specialistId.trim())
  params.set('page', String(filters.page ?? 0))
  params.set('size', String(filters.size ?? 20))

  if (filters.startDate) {
    params.set('startDate', filters.startDate)
  }
  if (filters.endDate) {
    params.set('endDate', filters.endDate)
  }
  if (typeof filters.published === 'boolean') {
    params.set('published', String(filters.published))
  }
  if (typeof filters.activeVersion === 'boolean') {
    params.set('activeVersion', String(filters.activeVersion))
  }

  return params
}

export function mapSpecialistListInputToQueryParams(input: {
  startDate?: string
  endDate?: string
}): URLSearchParams {
  const params = new URLSearchParams()
  if (input.startDate) {
    params.set('startDate', input.startDate)
  }
  if (input.endDate) {
    params.set('endDate', input.endDate)
  }
  return params
}
