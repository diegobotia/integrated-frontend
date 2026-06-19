import { adminPqrsHttpService } from '@/features/appointments/services/adapters/http/admin-pqrs.service.http'
import { adminPqrsMockService } from '@/features/appointments/services/adapters/mock/admin-pqrs.service.mock'
import type { AdminPqrsService } from '@/features/appointments/services/contracts/admin-pqrs.service'

let cachedService: AdminPqrsService | null = null

export function getAdminPqrsService(): AdminPqrsService {
  if (cachedService) {
    return cachedService
  }

  // Real backend by default. Enable mock only as temporary fallback.
  const useMock = process.env.NEXT_PUBLIC_APPOINTMENTS_PQRS_MOCK === 'true'
  cachedService = useMock ? adminPqrsMockService : adminPqrsHttpService
  return cachedService
}
