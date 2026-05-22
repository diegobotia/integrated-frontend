'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { appPaths } from '@/features/appointments/routes/paths'

export function AgendaViewTabs() {
  const pathname = usePathname()
  const tabs = [
    { label: 'Día', to: appPaths.doctor.agendaDay },
    { label: 'Mes', to: appPaths.doctor.agendaMonth },
  ]

  return (
    <div className="inline-flex rounded-xl bg-slate-100 p-1">
      {tabs.map((tab) => {
        const isActive = pathname === tab.to
        return (
          <Link
            key={tab.to}
            href={tab.to}
            className={[
              'rounded-lg px-4 py-1.5 text-sm font-semibold transition',
              isActive
                ? 'bg-brand-500 text-white'
                : 'text-slate-600 hover:text-slate-900',
            ].join(' ')}
          >
            {tab.label}
          </Link>
        )
      })}
    </div>
  )
}
