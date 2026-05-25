import { StatusBadge } from '@/features/appointments/components/ui/status-badge'
import type { AgendaDay } from '@/features/appointments/types/domain'

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

interface AppointmentsTableProps {
  appointments: AgendaAppointment[]
  onViewDetails: (appointment: AgendaAppointment) => void
}

function getAppointmentLabel(appointment: AgendaAppointment): string {
  if (Array.isArray(appointment.patient)) {
    return `Grupo de (${appointment.patient.length} pacientes)`
  }

  return appointment.patient.fullName
}

function toMeridiem(time: string): 'A.M' | 'P.M' {
  const hour = Number(time.split(':')[0])
  return hour >= 12 ? 'P.M' : 'A.M'
}

function TimeCell({ startTime }: { startTime: string }) {
  return (
    <div className="inline-flex min-w-16 flex-col rounded-lg border border-slate-200 px-3 py-1 text-center">
      <span className="text-lg font-bold text-slate-900">{startTime}</span>
      <span className="text-xs text-slate-500">{toMeridiem(startTime)}</span>
    </div>
  )
}

export function AppointmentsTable({
  appointments,
  onViewDetails,
}: AppointmentsTableProps) {
  if (!appointments.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        No se encontraron citas para el filtro actual.
      </div>
    )
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white lg:block">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-100">
            <tr className="text-left text-xs uppercase tracking-wide text-slate-600">
              <th className="px-6 py-3">Hora</th>
              <th className="px-6 py-3">Nombre</th>
              <th className="px-6 py-3">Tipo</th>
              <th className="px-6 py-3">Estado</th>
              <th className="px-6 py-3 text-right">Detalles</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {appointments.map((appointment) => (
              <tr key={appointment.id} className="bg-white">
                <td className="px-6 py-3">
                  <TimeCell startTime={appointment.startTime} />
                </td>
                <td className="px-6 py-3 font-medium text-slate-900">
                  {getAppointmentLabel(appointment)}
                </td>
                <td className="px-6 py-3 text-slate-600">
                  {appointment.appointmentType}
                </td>
                <td className="px-6 py-3">
                  <StatusBadge status={appointment.status} />
                </td>
                <td className="px-6 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onViewDetails(appointment)}
                    className="rounded-xl border border-brand-200 px-4 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-50"
                  >
                    Detalles
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 lg:hidden">
        {appointments.map((appointment) => (
          <article
            key={appointment.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <TimeCell startTime={appointment.startTime} />
              <StatusBadge status={appointment.status} />
            </div>
            <p className="mt-3 text-base font-semibold text-slate-900">
              {getAppointmentLabel(appointment)}
            </p>
            <p className="text-sm text-slate-600">{appointment.appointmentType}</p>
            <button
              type="button"
              onClick={() => onViewDetails(appointment)}
              className="mt-4 w-full rounded-xl border border-brand-200 px-3 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-50"
            >
              Detalles
            </button>
          </article>
        ))}
      </div>
    </>
  )
}
