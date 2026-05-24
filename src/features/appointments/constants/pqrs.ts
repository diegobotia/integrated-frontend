import type {
  AdminPqrsStatus,
  AdminPqrsType,
} from '@/features/appointments/types/admin-pqrs.model'

export const PQRS_STATUS_LABELS: Record<AdminPqrsStatus, string> = {
  CREADO: 'Creado',
  EN_REVISION: 'En revision',
  RESPONDIDO: 'Respondido',
  CERRADO: 'Cerrado',
}

export const PQRS_STATUS_CLASSNAMES: Record<AdminPqrsStatus, string> = {
  CREADO: 'border-sky-300 bg-sky-50 text-sky-700',
  EN_REVISION: 'border-amber-300 bg-amber-50 text-amber-700',
  RESPONDIDO: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  CERRADO: 'border-slate-300 bg-slate-100 text-slate-700',
}

export const PQRS_TYPE_LABELS: Record<AdminPqrsType, string> = {
  PETICION: 'Peticion',
  QUEJA: 'Queja',
  RECLAMO: 'Reclamo',
  SUGERENCIA: 'Sugerencia',
}

export const PQRS_STATUS_OPTIONS: AdminPqrsStatus[] = [
  'CREADO',
  'EN_REVISION',
  'RESPONDIDO',
  'CERRADO',
]

export const PQRS_TYPE_OPTIONS: AdminPqrsType[] = [
  'PETICION',
  'QUEJA',
  'RECLAMO',
  'SUGERENCIA',
]
