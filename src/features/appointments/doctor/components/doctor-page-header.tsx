import { AgendaViewTabs } from '@/features/appointments/doctor/components/agenda-view-tabs'
import type { ReactNode } from 'react'

interface DoctorPageHeaderProps {
  title: string
  subtitle?: string
  showAgendaTabs?: boolean
  rightSlot?: ReactNode
}

export function DoctorPageHeader({
  title,
  subtitle,
  showAgendaTabs = false,
  rightSlot,
}: DoctorPageHeaderProps) {
  return (
    <header className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {subtitle ? (
            <p className="text-sm font-medium text-slate-500">{subtitle}</p>
          ) : null}
          <h2 className="text-3xl font-bold text-slate-900">{title}</h2>
        </div>
        {rightSlot}
      </div>

      {showAgendaTabs ? <div className="mt-5"><AgendaViewTabs /></div> : null}
    </header>
  )
}
