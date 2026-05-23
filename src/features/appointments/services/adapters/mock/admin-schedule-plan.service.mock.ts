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
const DEFAULT_SPECIALIST_ID = '11111111-1111-1111-1111-111111111111'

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
      planYear: 2026,
      planQuarter: 2,
      versionNumber: 2,
      published: true,
      activeVersion: true,
      publishedAt: '2026-05-01T10:00:00.000Z',
      slots: [
        buildSlot('MONDAY', '08:00:00', '12:00:00'),
        buildSlot('WEDNESDAY', '13:00:00', '17:00:00'),
      ],
      blocks: [buildBlock('Capacitacion institucional')],
    },
    {
      id: crypto.randomUUID(),
      specialistId: DEFAULT_SPECIALIST_ID,
      planYear: 2026,
      planQuarter: 2,
      versionNumber: 1,
      published: true,
      activeVersion: false,
      publishedAt: '2026-04-15T09:00:00.000Z',
      slots: [
        buildSlot('MONDAY', '07:00:00', '11:00:00'),
        buildSlot('FRIDAY', '13:00:00', '17:00:00'),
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

function createMockPlan(input: AdminCreateSchedulePlanDraftForm): AdminSchedulePlan {
  return {
    id: crypto.randomUUID(),
    specialistId: input.specialistId,
    planYear: input.planYear,
    planQuarter: input.planQuarter,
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
      if (typeof filters.year === 'number' && plan.planYear !== filters.year) {
        return false
      }
      if (
        typeof filters.quarter === 'number' &&
        plan.planQuarter !== filters.quarter
      ) {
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
    year?: number
    quarter?: number
  }): Promise<AdminSchedulePlan[]> {
    await delay()
    return this.plans.filter((plan) => {
      if (plan.specialistId !== input.specialistId) {
        return false
      }
      if (typeof input.year === 'number' && plan.planYear !== input.year) {
        return false
      }
      if (typeof input.quarter === 'number' && plan.planQuarter !== input.quarter) {
        return false
      }
      return true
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
        plan.planYear === input.planYear &&
        plan.planQuarter === input.planQuarter,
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
    facilityId: string
  }): Promise<AdminSchedulePlan> {
    await delay()
    void input.facilityId
    const index = this.plans.findIndex((plan) => plan.id === input.planId)
    if (index < 0) {
      throw new Error('Plan no encontrado en mock')
    }

    const current = this.plans[index]
    this.plans = this.plans.map((plan) => {
      if (
        plan.specialistId === current.specialistId &&
        plan.planYear === current.planYear &&
        plan.planQuarter === current.planQuarter
      ) {
        return { ...plan, activeVersion: false }
      }
      return plan
    })
    const published: AdminSchedulePlan = {
      ...current,
      published: true,
      activeVersion: true,
      publishedAt: new Date().toISOString(),
    }
    this.plans[index] = published
    return published
  }
}

export const adminSchedulePlanMockService = new AdminSchedulePlanMockService()
