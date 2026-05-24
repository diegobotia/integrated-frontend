export type BackendPqrsStatus =
  | 'CREADO'
  | 'EN_REVISION'
  | 'RESPONDIDO'
  | 'CERRADO'

export type BackendPqrsType = 'PETICION' | 'QUEJA' | 'RECLAMO' | 'SUGERENCIA'

export interface PqrsResponseContract {
  id: string
  cedula: string
  tipo: BackendPqrsType
  descripcion: string
  correo: string
  nombres: string | null
  telefono: string | null
  radicado: string
  status: BackendPqrsStatus
  metadata: string | null
  createdAt: string
  updatedAt: string | null
}

export interface PqrsPageResponseContract {
  content: PqrsResponseContract[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface UpdatePqrsStatusRequestContract {
  status: BackendPqrsStatus
}
