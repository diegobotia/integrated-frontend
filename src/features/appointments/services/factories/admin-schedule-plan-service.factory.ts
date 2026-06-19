import { adminSchedulePlanHttpService } from '@/features/appointments/services/adapters/http/admin-schedule-plan.service.http'
import { adminSchedulePlanMockService } from '@/features/appointments/services/adapters/mock/admin-schedule-plan.service.mock'
import type { AdminSchedulePlanService } from '@/features/appointments/services/contracts/admin-schedule-plan.service'

let cachedService: AdminSchedulePlanService | null = null

export function getAdminSchedulePlanService(): AdminSchedulePlanService {
  if (cachedService) {
    return cachedService
  }

  // Mock-first for local validation. Set to "false" to force real backend.
  const useMock = process.env.NEXT_PUBLIC_APPOINTMENTS_SCHEDULES_MOCK !== 'false'
  cachedService = useMock ? adminSchedulePlanMockService : adminSchedulePlanHttpService
  return cachedService
}
