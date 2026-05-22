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
    <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        {subtitle ? (
          <p className="text-xs text-slate-500">{subtitle}</p>
        ) : null}
      </div>
      <div className="flex items-center gap-3">
        {rightSlot}
        {showAgendaTabs ? <AgendaViewTabs /> : null}
      </div>
    </header>
  )
}
