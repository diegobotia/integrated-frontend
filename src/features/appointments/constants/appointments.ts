import type { AppointmentStatus } from '@/features/appointments/types/domain'

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  CANCELLED: 'Cancelado',
  FINISHED: 'Finalizado',
  IN_ROOM: 'En sala',
  SCHEDULED: 'Programado',
  CONFIRMED: 'Confirmado',
}

export const APPOINTMENT_STATUS_CLASSNAMES: Record<AppointmentStatus, string> = {
  CANCELLED: 'border-red-300 bg-red-50 text-red-700',
  FINISHED: 'border-sky-300 bg-sky-50 text-sky-700',
  IN_ROOM: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  SCHEDULED: 'border-slate-300 bg-slate-100 text-slate-700',
  CONFIRMED: 'border-amber-300 bg-amber-50 text-amber-700',
}
