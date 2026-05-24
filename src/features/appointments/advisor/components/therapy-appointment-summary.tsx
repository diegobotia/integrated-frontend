import { useMemo, useState } from 'react'
import { getAdvisorAppointmentService } from '@/features/appointments/services/factories/advisor-appointment-service.factory'
import {
  mapDateToWeekDay,
  mapVenueLabelToSedeId,
} from '@/features/appointments/services/mappers/advisor-appointment.mappers'
import type {
  TherapyAppointmentAvailabilityContext,
  TherapyAppointmentFormContext,
} from '@/features/appointments/types/therapy-appointment'

interface TherapyAppointmentSummaryProps {
  formContext: TherapyAppointmentFormContext
  availabilityContext: TherapyAppointmentAvailabilityContext
  onBack: () => void
  onFinish: () => void
}

export function TherapyAppointmentSummary({
  formContext,
  availabilityContext,
  onBack,
  onFinish,
}: TherapyAppointmentSummaryProps) {
  const advisorAppointmentService = useMemo(() => getAdvisorAppointmentService(), [])

  const [resultMessage, setResultMessage] = useState('')
  const [createdAppointmentIds, setCreatedAppointmentIds] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleConfirm = async () => {
    setErrorMessage('')
    setResultMessage('')
    setCreatedAppointmentIds([])
    if (!formContext.patientId) {
      setErrorMessage('Debes seleccionar un paciente válido antes de confirmar.')
      return
    }

    const sedeId = mapVenueLabelToSedeId(formContext.venue)
    if (sedeId == null) {
      setErrorMessage('No se pudo resolver la sede seleccionada para crear terapias.')
      return
    }

    const appointmentType =
      formContext.therapyType === 'Terapia Ocupacional'
        ? 'TERAPIA_OCUPACIONAL'
        : 'TERAPIA_FISICA'

    try {
      setIsSubmitting(true)
      const successfulIds: string[] = []
      const failedSessions: number[] = []

      for (const session of availabilityContext.sessions) {
        try {
          const schedule = await advisorAppointmentService.getDoctorScheduleByDay({
            doctorId: availabilityContext.professionalId,
            sedeId,
            dayOfWeek: mapDateToWeekDay(session.date),
          })

          const created = await advisorAppointmentService.createManualAppointment({
            patientId: formContext.patientId,
            doctorId: availabilityContext.professionalId,
            sedeId,
            scheduleId: schedule.id,
            appointmentDate: session.date,
            appointmentTime: session.time,
            appointmentType,
            reason: `Agendamiento de ${formContext.therapyType}`,
          })
          successfulIds.push(created.id)
        } catch {
          failedSessions.push(session.sessionNumber)
        }
      }

      setCreatedAppointmentIds(successfulIds)
      if (failedSessions.length === 0) {
        setResultMessage(
          `Terapias agendadas correctamente (${successfulIds.length} sesiones).`,
        )
      } else if (successfulIds.length > 0) {
        setResultMessage(
          `Se agendaron ${successfulIds.length} sesiones. Fallaron las sesiones: ${failedSessions.join(', ')}.`,
        )
      } else {
        setErrorMessage(
          'No fue posible agendar las sesiones seleccionadas. Intenta con otros horarios.',
        )
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No fue posible confirmar el agendamiento.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="sticky top-0 z-10 -mx-6 -mt-6 mb-6 border-b border-slate-200 bg-white px-6 py-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Regresar
        </button>
      </div>

      <h1 className="text-2xl font-semibold text-slate-900">
        Confirmacion de Terapias
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Revisa la información antes de confirmar el agendamiento.
      </p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="text-lg font-semibold text-slate-900">Resumen</h2>
        <dl className="mt-4 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-900">Paciente</dt>
            <dd>{formContext.patientData.fullName}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Tipo de terapia</dt>
            <dd>{formContext.therapyType}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Sede</dt>
            <dd>{formContext.venue}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Profesional</dt>
            <dd>{availabilityContext.professionalName}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Total terapias</dt>
            <dd>{availabilityContext.requestedSessions}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-900">Documento</dt>
            <dd>
              {formContext.searchData.documentType} -{' '}
              {formContext.searchData.documentNumber}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 p-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Sesiones programadas
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {availabilityContext.sessions.map((session) => (
            <li
              key={`${session.sessionNumber}-${session.date}-${session.time}`}
              className="rounded-lg bg-slate-50 px-3 py-2"
            >
              Sesion {session.sessionNumber}: {session.date} - {session.time}
            </li>
          ))}
        </ul>
      </div>

      {errorMessage ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {errorMessage}
        </p>
      ) : null}

      {resultMessage ? (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {resultMessage}
          {createdAppointmentIds.length > 0 ? (
            <span className="mt-1 block text-xs text-emerald-700">
              IDs: {createdAppointmentIds.join(', ')}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="mt-8 border-t border-slate-200 pt-6">
        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={isSubmitting || Boolean(resultMessage)}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          {isSubmitting ? 'Confirmando...' : 'Confirmar agendamiento'}
        </button>
        <button
          type="button"
          onClick={onFinish}
          disabled={!resultMessage}
          className="ml-3 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
        >
          Finalizar
        </button>
      </div>
    </section>
  )
}
