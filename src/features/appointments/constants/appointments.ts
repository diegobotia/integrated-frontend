import type { AppointmentStatus } from '@/features/appointments/types/domain'

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  CANCELLED: 'Cancelado',
  FINISHED: 'Finalizado',
  NO_SHOW: 'No asistió',
  CHECKED_IN: 'En sala',
  SCHEDULED: 'Programado',
  CONFIRMED: 'Confirmado',
  PENDIENTE_CONFIRMACION_GRUPO: 'Pendiente de confirmacion grupo',
  COMPLETED: 'Completado',
}

export const APPOINTMENT_STATUS_CLASSNAMES: Record<AppointmentStatus, string> = {
  CANCELLED: 'border-red-300 bg-red-50 text-red-700',
  FINISHED: 'border-sky-300 bg-sky-50 text-sky-700',
  NO_SHOW: 'border-orange-300 bg-orange-50 text-orange-700',
  CHECKED_IN: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  SCHEDULED: 'border-slate-300 bg-slate-100 text-slate-700',
  CONFIRMED: 'border-amber-300 bg-amber-50 text-amber-700',
  PENDIENTE_CONFIRMACION_GRUPO: 'border-yellow-300 bg-yellow-50 text-yellow-700',
  COMPLETED: 'border-black-300 bg-black-50 text-black-700',
}
