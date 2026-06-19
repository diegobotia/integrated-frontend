interface CustomAppointmentActionsProps {
  onScheduleAppointment: () => void
  onScheduleTherapy: () => void
  onScheduleMedicalBoard: () => void
}

export function CustomAppointmentActions({
  onScheduleAppointment,
  onScheduleTherapy,
  onScheduleMedicalBoard,
}: CustomAppointmentActionsProps) {
  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">
        Agendar Cita Personalizada
      </h1>

      <div className="mt-6 space-y-6">
        <article className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-600">
            Agenda terapias registrando informacion detallada necesaria para el
            tratamiento y las sesiones.
          </p>
          <button
            type="button"
            onClick={onScheduleTherapy}
            className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Agendar Terapias
          </button>
        </article>

        <article className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-600">
            Programa citas medicas de manera manual para las distintas
            especialidades.
          </p>
          <button
            type="button"
            onClick={onScheduleAppointment}
            className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Agendar Cita
          </button>
        </article>

        <article className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-600">
            Programa juntas medicas con el paciente y otros especialistas.
          </p>
          <button
            type="button"
            onClick={onScheduleMedicalBoard}
            className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Agendar Junta Medica
          </button>
        </article>
      </div>
    </section>
  )
}
