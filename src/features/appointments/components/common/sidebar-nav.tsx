'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface SidebarItem {
  label: string
  to: string
}

interface SidebarNavProps {
  title: string
  items: SidebarItem[]
}

export function SidebarNav({ title, items }: SidebarNavProps) {
  const pathname = usePathname()

  return (
    <aside className="w-full border-r border-slate-200 bg-white p-4 lg:w-72 lg:p-6">
      <div className="mb-8 border-b border-slate-200 pb-4">
        <p className="text-3xl font-extrabold text-brand-500">Centir</p>
      </div>

      <p className="mb-3 text-sm font-semibold text-slate-700">{title}</p>
      <nav className="space-y-2">
        {items.map((item) => {
          const isActive = pathname === item.to || pathname.startsWith(item.to + '/')
          return (
            <Link
              key={item.to}
              href={item.to}
              className={
                [
                  'block rounded-xl px-4 py-2 text-sm font-medium transition',
                  isActive
                    ? 'bg-brand-500 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                ].join(' ')
              }
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
