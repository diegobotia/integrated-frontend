import { useRouter } from 'next/navigation'
import { APPOINTMENT_STATUS_LABELS } from '@/features/appointments/constants/appointments'
import { appPaths } from '@/features/appointments/routes/paths'
import type { AgendaDay } from '@/features/appointments/types/domain'

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

interface UpcomingAppointmentsPanelProps {
  appointments: AgendaAppointment[]
  selectedDate: string
}

function getUpcomingAppointmentLabel(appointment: AgendaAppointment): string {
  if (Array.isArray(appointment.patient)) {
    return `Grupo de (${appointment.patient.length} pacientes)`
  }

  return appointment.patient.fullName
}

export function UpcomingAppointmentsPanel({
  appointments,
  selectedDate,
}: UpcomingAppointmentsPanelProps) {
  const router = useRouter()
  const selectedDateLabel = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
    'es-CO',
    {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    },
  )

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
      <h3 className="text-lg font-semibold text-slate-900">Próximamente</h3>
      <p className="mt-1 text-xs text-slate-400">{selectedDateLabel}</p>

      <div className="mt-4 space-y-3">
        {!appointments.length ? (
          <p className="rounded-lg bg-slate-100 px-3 py-4 text-center text-xs text-slate-500">
            No hay citas próximas para el día seleccionado.
          </p>
        ) : null}
        {appointments.map((appointment) => (
          <button
            key={appointment.id}
            type="button"
            onClick={() =>
              router.push(
                `${appPaths.doctor.agendaDay}?date=${appointment.date}&appointmentId=${appointment.id}`,
              )
            }
            className="w-full rounded-xl bg-slate-100 px-3 py-3 text-left text-sm transition hover:bg-slate-200"
          >
            <p className="font-semibold text-slate-900">
              {appointment.appointmentType}
            </p>
            <p className="text-xs text-slate-500">
              {appointment.startTime} - {appointment.endTime}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                {getUpcomingAppointmentLabel(appointment)}
              </span>
              <span className="text-xs font-semibold text-brand-700">
                {APPOINTMENT_STATUS_LABELS[appointment.status]}
              </span>
            </div>
          </button>
        ))}
      </div>
    </aside>
  )
}
