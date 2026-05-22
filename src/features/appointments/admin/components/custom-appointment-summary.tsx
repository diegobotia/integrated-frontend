import { useState } from 'react'
import type {
  CustomAppointmentAvailabilitySelection,
  CustomAppointmentContext,
} from '@/features/appointments/types/custom-appointment'

interface CustomAppointmentSummaryProps {
  context: CustomAppointmentContext
  selection: CustomAppointmentAvailabilitySelection
  onBack: () => void
  onFinish: () => void
}

export function CustomAppointmentSummary({
  context,
  selection,
  onBack,
  onFinish,
}: CustomAppointmentSummaryProps) {
  const [showSuccessAlert, setShowSuccessAlert] = useState(false)

  const formattedDate = new Intl.DateTimeFormat('es-CO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${selection.date}T00:00:00`))

  return (
    <section className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="sticky top-0 z-10 -mx-6 -mt-6 mb-6 border-b border-slate-200 bg-white px-6 py-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Regresar a disponibilidad
        </button>
      </div>

      <h1 className="text-2xl font-semibold text-slate-900">
        Cita confirmada
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Se registró correctamente la cita con la información seleccionada.
      </p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Resumen de la cita
        </h2>
        <dl className="mt-4 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-900">Paciente</dt>
            <dd>{context.patientFullName}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Especialidad</dt>
            <dd>{context.specialty}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Sede</dt>
            <dd>{context.venue}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Doctor</dt>
            <dd>{selection.doctorName}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Fecha</dt>
            <dd className="capitalize">{formattedDate}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Hora</dt>
            <dd>{selection.time}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 border-t border-slate-200 pt-6">
        {showSuccessAlert ? (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Cita agendada exitosamente. Ya puedes salir al menu principal.
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setShowSuccessAlert(true)}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Agendar nueva cita
        </button>

        <button
          type="button"
          onClick={onFinish}
          disabled={!showSuccessAlert}
          className="ml-3 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
        >
          Salir
        </button>
      </div>
    </section>
  )
}
