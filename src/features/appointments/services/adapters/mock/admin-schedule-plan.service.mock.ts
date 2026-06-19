import type { AdminSchedulePlanService } from '@/features/appointments/services/contracts/admin-schedule-plan.service'
import type {
  AdminCreateSchedulePlanBlockForm,
  AdminCreateSchedulePlanDraftForm,
  AdminSchedulePlanBlock,
  AdminSchedulePlan,
  AdminSchedulePlanPage,
  AdminSchedulePlanSearchFilters,
  AdminSchedulePlanSlot,
} from '@/features/appointments/types/admin-schedule-plan.model'

const MOCK_LATENCY_MS = 180
const DEFAULT_SPECIALIST_ID = '123'
const DEFAULT_SEDE_ID = 2
const DEFAULT_CONSULTORIO_ID = '3fa85f64-5717-4562-b3fc-2c963f66afa6'

function buildSlot(
  dayOfWeek: AdminSchedulePlanSlot['dayOfWeek'],
  startTime: string,
  endTime: string,
): AdminSchedulePlanSlot {
  return {
    id: crypto.randomUUID(),
    dayOfWeek,
    startTime,
    endTime,
    slotDurationMinutes: 30,
    maxPatientsPerSlot: 1,
    consultorioId: DEFAULT_CONSULTORIO_ID,
    active: true,
  }
}

function buildBlock(reason: string): AdminSchedulePlanBlock {
  return {
    id: crypto.randomUUID(),
    startDate: '2026-07-10',
    endDate: '2026-07-20',
    startTime: '09:00:00',
    endTime: '11:00:00',
    reason,
    createdBy: null,
  }
}

function createSeedPlans(): AdminSchedulePlan[] {
  return [
    {
      id: crypto.randomUUID(),
      specialistId: DEFAULT_SPECIALIST_ID,
      sedeId: DEFAULT_SEDE_ID,
      startDate: '2026-04-01',
      endDate: '2026-06-30',
      versionNumber: 2,
      published: true,
      activeVersion: true,
      publishedAt: '2026-05-01T10:00:00.000Z',
      slots: [
        buildSlot('MONDAY', '08:00:00', '12:00:00'),
        buildSlot('MONDAY', '13:00:00', '17:00:00'),
        buildSlot('WEDNESDAY', '08:00:00', '12:00:00'),
        buildSlot('WEDNESDAY', '13:00:00', '17:00:00'),
      ],
      blocks: [buildBlock('Capacitacion institucional')],
    },
    {
      id: crypto.randomUUID(),
      specialistId: DEFAULT_SPECIALIST_ID,
      sedeId: DEFAULT_SEDE_ID,
      startDate: '2026-04-01',
      endDate: '2026-06-30',
      versionNumber: 1,
      published: true,
      activeVersion: false,
      publishedAt: '2026-04-15T09:00:00.000Z',
      slots: [
        buildSlot('MONDAY', '08:00:00', '12:00:00'),
        buildSlot('MONDAY', '13:00:00', '17:00:00'),
      ],
      blocks: [],
    },
  ]
}

function delay(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, MOCK_LATENCY_MS)
  })
}

function samePeriod(
  left: Pick<AdminSchedulePlan, 'startDate' | 'endDate'>,
  right: Pick<AdminSchedulePlan, 'startDate' | 'endDate'>,
): boolean {
  return left.startDate === right.startDate && left.endDate === right.endDate
}

function overlapsPeriod(
  plan: AdminSchedulePlan,
  startDate?: string,
  endDate?: string,
): boolean {
  if (!startDate || !endDate) {
    return true
  }
  return plan.startDate <= endDate && plan.endDate >= startDate
}

function createMockPlan(input: AdminCreateSchedulePlanDraftForm): AdminSchedulePlan {
  return {
    id: crypto.randomUUID(),
    specialistId: input.specialistId,
    sedeId: input.sedeId,
    startDate: input.startDate,
    endDate: input.endDate,
    versionNumber: 1,
    published: false,
    activeVersion: false,
    publishedAt: null,
    slots: input.slots.map((slot) => ({
      ...slot,
      id: crypto.randomUUID(),
      active: true,
    })),
    blocks: [],
  }
}

class AdminSchedulePlanMockService implements AdminSchedulePlanService {
  private plans: AdminSchedulePlan[] = createSeedPlans()

  async searchPlans(
    filters: AdminSchedulePlanSearchFilters,
  ): Promise<AdminSchedulePlanPage> {
    await delay()

    const filtered = this.plans.filter((plan) => {
      if (plan.specialistId !== filters.specialistId) {
        return false
      }
      if (!overlapsPeriod(plan, filters.startDate, filters.endDate)) {
        return false
      }
      if (
        typeof filters.published === 'boolean' &&
        plan.published !== filters.published
      ) {
        return false
      }
      if (
        typeof filters.activeVersion === 'boolean' &&
        plan.activeVersion !== filters.activeVersion
      ) {
        return false
      }
      return true
    })

    const page = filters.page ?? 0
    const size = filters.size ?? 20
    const from = page * size
    const to = from + size
    const paginated = filtered.slice(from, to)
    const totalPages = filtered.length === 0 ? 0 : Math.ceil(filtered.length / size)

    return {
      content: paginated,
      page,
      size,
      totalElements: filtered.length,
      totalPages,
    }
  }

  async listBySpecialist(input: {
    specialistId: string
    startDate?: string
    endDate?: string
  }): Promise<AdminSchedulePlan[]> {
    await delay()
    return this.plans.filter((plan) => {
      if (plan.specialistId !== input.specialistId) {
        return false
      }
      return overlapsPeriod(plan, input.startDate, input.endDate)
    })
  }

  async getById(planId: string): Promise<AdminSchedulePlan> {
    await delay()
    const found = this.plans.find((plan) => plan.id === planId)
    if (!found) {
      throw new Error('Plan no encontrado en mock')
    }
    return found
  }

  async createDraftPlan(
    input: AdminCreateSchedulePlanDraftForm,
  ): Promise<AdminSchedulePlan> {
    await delay()
    const versions = this.plans.filter(
      (plan) =>
        plan.specialistId === input.specialistId &&
        samePeriod(plan, input),
    )
    const nextVersion =
      versions.length === 0
        ? 1
        : Math.max(...versions.map((plan) => plan.versionNumber)) + 1
    const plan = {
      ...createMockPlan(input),
      versionNumber: nextVersion,
    }
    this.plans = [plan, ...this.plans]
    return plan
  }

  async addBlock(
    planId: string,
    input: AdminCreateSchedulePlanBlockForm,
  ): Promise<AdminSchedulePlan> {
    await delay()
    const index = this.plans.findIndex((plan) => plan.id === planId)
    if (index < 0) {
      throw new Error('Plan no encontrado en mock')
    }
    const updated: AdminSchedulePlan = {
      ...this.plans[index],
      blocks: [
        ...this.plans[index].blocks,
        {
          id: crypto.randomUUID(),
          ...input,
        },
      ],
    }
    this.plans[index] = updated
    return updated
  }

  async publishPlan(input: {
    planId: string
    sedeId: number
  }): Promise<AdminSchedulePlan> {
    await delay()
    const index = this.plans.findIndex((plan) => plan.id === input.planId)
    if (index < 0) {
      throw new Error('Plan no encontrado en mock')
    }

    const current = this.plans[index]
    this.plans = this.plans.map((plan) => {
      if (
        plan.specialistId === current.specialistId &&
        samePeriod(plan, current)
      ) {
        return { ...plan, activeVersion: false }
      }
      return plan
    })
    const published: AdminSchedulePlan = {
      ...current,
      sedeId: input.sedeId,
      published: true,
      activeVersion: true,
      publishedAt: new Date().toISOString(),
    }
    this.plans[index] = published
    return published
  }

  async updatePlan(
    planId: string,
    input: AdminCreateSchedulePlanDraftForm,
  ): Promise<AdminSchedulePlan> {
    await delay()
    const index = this.plans.findIndex((plan) => plan.id === planId)
    if (index < 0) {
      throw new Error('Plan no encontrado en mock')
    }

    const updated: AdminSchedulePlan = {
      ...this.plans[index],
      specialistId: input.specialistId,
      sedeId: input.sedeId,
      startDate: input.startDate,
      endDate: input.endDate,
      slots: input.slots.map((slot) => ({
        ...slot,
        id: slot.id ?? crypto.randomUUID(),
        active: true,
      })),
    }
    this.plans[index] = updated
    return updated
  }

  async unpublishPlan(planId: string): Promise<AdminSchedulePlan> {
    await delay()
    const index = this.plans.findIndex((plan) => plan.id === planId)
    if (index < 0) {
      throw new Error('Plan no encontrado en mock')
    }
    const updated: AdminSchedulePlan = {
      ...this.plans[index],
      published: false,
      activeVersion: false,
    }
    this.plans[index] = updated
    return updated
  }

  async deleteSlot(planId: string, slotId: string): Promise<void> {
    await delay()
    const index = this.plans.findIndex((plan) => plan.id === planId)
    if (index < 0) {
      throw new Error('Plan no encontrado en mock')
    }
    this.plans[index] = {
      ...this.plans[index],
      slots: this.plans[index].slots.filter((slot) => slot.id !== slotId),
    }
  }

  async deleteBlock(planId: string, blockId: string): Promise<void> {
    await delay()
    const index = this.plans.findIndex((plan) => plan.id === planId)
    if (index < 0) {
      throw new Error('Plan no encontrado en mock')
    }
    this.plans[index] = {
      ...this.plans[index],
      blocks: this.plans[index].blocks.filter((block) => block.id !== blockId),
    }
  }
}

export const adminSchedulePlanMockService = new AdminSchedulePlanMockService()
