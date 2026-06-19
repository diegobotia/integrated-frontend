import { ENDPOINTS } from '@/shared/lib/api/config'
import { appointmentsApiClient } from '@/features/appointments/services/appointmentsClient'
import type {
  PqrsPageResponseContract,
  PqrsResponseContract,
} from '@/features/appointments/services/contracts/admin-pqrs.contracts'
import type { AdminPqrsService } from '@/features/appointments/services/contracts/admin-pqrs.service'
import type {
  AdminPqrsDetail,
  AdminPqrsPage,
  AdminPqrsSearchFilters,
  AdminPqrsStatus,
} from '@/features/appointments/types/admin-pqrs.model'
import {
  mapPqrsPageToModel,
  mapPqrsResponseToDetail,
  mapSearchFiltersToQueryParams,
  mapUpdateStatusToRequest,
} from '@/features/appointments/services/mappers/admin-pqrs.mappers'

function withQueryParams(path: string, params: URLSearchParams): string {
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

export class AdminPqrsHttpService implements AdminPqrsService {
  async searchPqrs(filters: AdminPqrsSearchFilters): Promise<AdminPqrsPage> {
    const params = mapSearchFiltersToQueryParams(filters)
    const endpoint = withQueryParams(ENDPOINTS.appointments.adminPqrs.search, params)
    const response = await appointmentsApiClient<PqrsPageResponseContract>(endpoint)
    return mapPqrsPageToModel(response.data)
  }

  async getPqrsById(id: string): Promise<AdminPqrsDetail> {
    const response = await appointmentsApiClient<PqrsResponseContract>(
      ENDPOINTS.appointments.adminPqrs.byId(id),
    )
    return mapPqrsResponseToDetail(response.data)
  }

  async updatePqrsStatus(
    id: string,
    status: AdminPqrsStatus,
  ): Promise<AdminPqrsDetail> {
    const payload = mapUpdateStatusToRequest(status)
    const response = await appointmentsApiClient<PqrsResponseContract>(
      ENDPOINTS.appointments.adminPqrs.updateStatus(id),
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    )
    return mapPqrsResponseToDetail(response.data)
  }
}

export const adminPqrsHttpService = new AdminPqrsHttpService()
