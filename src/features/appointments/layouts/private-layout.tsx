import { SidebarNav } from '@/features/appointments/components/common/sidebar-nav'
import { useAuth } from '@/features/login/context/AuthContext'
import { appPaths } from '@/features/appointments/routes/paths'

const NAV_BY_ROLE: Record<string, { label: string; to: string }[]> = {
  doctor: [
    { label: 'Mi Agenda (Día)', to: appPaths.doctor.agendaDay },
    { label: 'Mi Agenda (Mes)', to: appPaths.doctor.agendaMonth },
    { label: 'Crear Horario', to: appPaths.doctor.workSchedule },
  ],
  admin: [
    { label: 'Agendar Cita Personalizada', to: appPaths.admin.customAppointment },
    { label: 'Horarios Doctores', to: appPaths.admin.schedules },
    { label: 'Historial de PQRS', to: appPaths.admin.pqrsHistory },
  ],
}

export function PrivateLayout({ children }: { children: React.ReactNode }) {
  const { role } = useAuth()
  const navItems = role ? (NAV_BY_ROLE[role.toLowerCase()] || []) : []

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <SidebarNav title="Menú" items={navItems} />

      <div className="flex min-h-screen flex-1 flex-col">
        <main className="flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
