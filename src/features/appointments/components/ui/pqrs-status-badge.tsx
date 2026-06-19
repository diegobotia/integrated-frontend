import {
  PQRS_STATUS_CLASSNAMES,
  PQRS_STATUS_LABELS,
} from '@/features/appointments/constants/pqrs'
import type { AdminPqrsStatus } from '@/features/appointments/types/admin-pqrs.model'

interface PqrsStatusBadgeProps {
  status: AdminPqrsStatus
}

export function PqrsStatusBadge({ status }: PqrsStatusBadgeProps) {
  return (
    <span
      className={[
        'inline-flex min-w-28 justify-center rounded-full border px-2.5 py-1 text-xs font-semibold',
        PQRS_STATUS_CLASSNAMES[status],
      ].join(' ')}
    >
      {PQRS_STATUS_LABELS[status]}
    </span>
  )
}
