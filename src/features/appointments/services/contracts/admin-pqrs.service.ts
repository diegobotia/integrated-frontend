import type {
  AdminPqrsDetail,
  AdminPqrsPage,
  AdminPqrsSearchFilters,
  AdminPqrsStatus,
} from '@/features/appointments/types/admin-pqrs.model'

export interface AdminPqrsService {
  searchPqrs(filters: AdminPqrsSearchFilters): Promise<AdminPqrsPage>
  getPqrsById(id: string): Promise<AdminPqrsDetail>
  updatePqrsStatus(id: string, status: AdminPqrsStatus): Promise<AdminPqrsDetail>
}
