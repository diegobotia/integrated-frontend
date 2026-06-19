import type {
  BackendPqrsStatus,
  PqrsPageResponseContract,
  PqrsResponseContract,
  UpdatePqrsStatusRequestContract,
} from '@/features/appointments/services/contracts/admin-pqrs.contracts'
import type {
  AdminPqrsDetail,
  AdminPqrsPage,
  AdminPqrsSearchFilters,
  AdminPqrsStatus,
} from '@/features/appointments/types/admin-pqrs.model'

export function mapSearchFiltersToQueryParams(
  filters: AdminPqrsSearchFilters,
): URLSearchParams {
  const params = new URLSearchParams()

  params.set('page', String(filters.page ?? 0))
  params.set('size', String(filters.size ?? 20))

  if (filters.status) {
    params.set('status', filters.status)
  }
  if (filters.tipo) {
    params.set('tipo', filters.tipo)
  }

  return params
}

export function mapUpdateStatusToRequest(
  status: AdminPqrsStatus,
): UpdatePqrsStatusRequestContract {
  return { status: status as BackendPqrsStatus }
}

export function mapPqrsResponseToDetail(
  response: PqrsResponseContract,
): AdminPqrsDetail {
  return {
    id: response.id,
    cedula: response.cedula,
    tipo: response.tipo,
    descripcion: response.descripcion,
    correo: response.correo,
    nombres: response.nombres,
    telefono: response.telefono,
    radicado: response.radicado,
    status: response.status,
    metadata: response.metadata,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt,
  }
}

export function mapPqrsPageToModel(
  response: PqrsPageResponseContract,
): AdminPqrsPage {
  return {
    content: response.content.map((item) => ({
      id: item.id,
      radicado: item.radicado,
      cedula: item.cedula,
      tipo: item.tipo,
      status: item.status,
      correo: item.correo,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
    page: response.page,
    size: response.size,
    totalElements: response.totalElements,
    totalPages: response.totalPages,
  }
}
