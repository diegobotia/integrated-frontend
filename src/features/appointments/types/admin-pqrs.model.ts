export type AdminPqrsStatus =
  | 'CREADO'
  | 'EN_REVISION'
  | 'RESPONDIDO'
  | 'CERRADO'

export type AdminPqrsType = 'PETICION' | 'QUEJA' | 'RECLAMO' | 'SUGERENCIA'

export interface AdminPqrsListItem {
  id: string
  radicado: string
  cedula: string
  tipo: AdminPqrsType
  status: AdminPqrsStatus
  correo: string
  createdAt: string
  updatedAt: string | null
}

export interface AdminPqrsDetail extends AdminPqrsListItem {
  descripcion: string
  nombres: string | null
  telefono: string | null
  metadata: string | null
}

export interface AdminPqrsPage {
  content: AdminPqrsListItem[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface AdminPqrsSearchFilters {
  status?: AdminPqrsStatus
  tipo?: AdminPqrsType
  page?: number
  size?: number
}

export interface AdminUpdatePqrsStatusForm {
  status: AdminPqrsStatus
}
