import { APPOINTMENT_STATUS_CLASSNAMES, APPOINTMENT_STATUS_LABELS } from '@/features/appointments/constants/appointments'
import type { AppointmentStatus } from '@/features/appointments/types/domain'

interface StatusBadgeProps {
  status: AppointmentStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={[
        'inline-flex min-w-28 justify-center rounded-full border px-2.5 py-1 text-xs font-semibold',
        APPOINTMENT_STATUS_CLASSNAMES[status],
      ].join(' ')}
    >
      {APPOINTMENT_STATUS_LABELS[status]}
    </span>
  )
}
